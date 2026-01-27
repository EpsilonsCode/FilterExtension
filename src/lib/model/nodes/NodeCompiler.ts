import { DefaultNodeInstance, NodeInstance } from "./NodeInstance";
import { FilterModelType } from "../FilterModel";
// compiles filter into js code
const classDefinitions = `

class NodeType {
  name;
  builtin;
  input_types;
  output_type;
  code;

  constructor(name, bultin = false) {
    this.name = name;
    this.builtin = bultin;
    this.input_types = [];
    this.output_type = false;
    this.code = "";
  }
}



class NodeInstance {
  id;
  name;
  input_types;
  input_nodes = new Map();
  input_nodes_serial = new Map();
  output_type;
  code;

  constructor(id, name, input_types, output_type = true, code) {
    if (new.target === NodeInstance) {
      throw new TypeError("Cannot construct NodeInstance instances directly");
    }
    this.id = id;
    this.name = name;
    this.input_types = input_types;
    this.output_type = output_type;
    this.code = code;
    input_types.forEach(([key, isSerial]) => {
      if (isSerial) {
        this.input_nodes_serial.set(key, []);
      }
    });
  }
}

class DefaultNodeInstance extends NodeInstance {
  constructor(id, node_type) {
    super(id, node_type.name, node_type.input_types, node_type.output_type, node_type.code);
  }
}

class CustomNodeInstance extends NodeInstance {
  constructor(id, name, input_types, output_type, code) {
    super(id, name, input_types, output_type, code);
  }
}

const tf = window.tf;
`;

function generateCodeMapJS(nodes: NodeInstance[]): string {
  let codeLines: string[] = [];
  codeLines.push(`const codeMap = new Map();`);

  nodes.forEach((node) => {
    // Escape backticks and backslashes in the code
    const safeCode = node.code.replace(/\\/g, "\\\\").replace(/`/g, "\\`");

    codeLines.push(
      `codeMap.set('${node.id}', async (${node.input_types.map((input, i) => input[0]).join(", ")}) => { ${safeCode} });`
    );
  });

  return codeLines.join("\n");
}

type NodeMap = Map<string, NodeInstance>;

/**
 * Generates the full code string for a given filter (map of NodeInstances)
 */
export function mapToFullJS(filterId: string, nodeMap: NodeMap, modelType: FilterModelType, enabled: boolean): string {
  if (!enabled) return "";
  const executor = `

class FlowExecutor {
    constructor(nodes, codeMap) {
        this.nodes = new Map(nodes.map(n => [n.id, n]));
        this.outputCache = new Map();
        this.codeMap = codeMap;
    }


    async run(nodeId) {
        if (this.outputCache.has(nodeId)) return this.outputCache.get(nodeId);

        const node = this.nodes.get(nodeId);
        if (!node) throw new Error(\`Node "\${nodeId}" not found\`);

        const inputValues = new Map();
        for (const input of node.input_nodes) {
            inputValues.set(input[0], await this.run(input[1]));
        }
        
        for (const input of node.input_nodes_serial) {
            inputValues.set(input[0], []);
            for(const serial of input[1]) {
                inputValues.get(input[0]).push(await this.run(serial));
            }
        }
      


        const func = this.codeMap.get(nodeId);
        if (typeof func !== "function") {
            throw new Error(\`No function found in codeMap for node  "\${nodeId}"\`);
        }
        
        const inputs = [];
        
        for(const input of node.input_types) {
            inputs.push(inputValues.get(input[0]))
        }

        // Execute function with computed inputs
        const result = await func(...inputs);

        this.outputCache.set(nodeId, result);
        return result;
    }


    get outputs() {
        return this.outputCache;
    }
}

async function runAllNonOutputNodesThenRoot(nodeMap, codeMap) {
  const executor = new FlowExecutor([...nodeMap.values()], codeMap);


  const nonOutputNodes = [];
  let rootId = null;

  for (const [id, node] of nodeMap.entries()) {
    if (node.id === "root") {
      rootId = id;
      continue;
    }
    if (node.output_type === false) {
      nonOutputNodes.push(id);
    }
  }


  for (const id of nonOutputNodes) {

    await executor.run(id).then(result => {
     
    });
  }
  if("${modelType}" === "ON_TRAIN") {
    browser.runtime.sendMessage({type: "finishTraining", filterId: "${filterId}"});
  }

  if (rootId === null) {
    throw new Error(\`No root node found\`);
  }

  const finalResult = await executor.run(rootId);


  return finalResult;
}

runAllNonOutputNodesThenRoot(nodeMap, codeMap);





`;

  let mapCode = `const filterId = "${filterId}";\n\n const nodeMap = new Map();\n\n`;

  nodeMap.forEach((node, key) => {
    const className = node instanceof DefaultNodeInstance ? "DefaultNodeInstance" : "CustomNodeInstance";

    const idStr = JSON.stringify(node.id);
    const nameStr = JSON.stringify(node.name);
    const inputTypesStr = JSON.stringify(node.input_types);
    const outputTypeStr = JSON.stringify(node.output_type);
    const codeStr = JSON.stringify(node.code);

    // DefaultNodeInstance expects a node_type object
    if (className === "DefaultNodeInstance") {
      const nodeTypeObj = `{ name: ${nameStr}, input_types: ${inputTypesStr}, output_type: ${outputTypeStr}, code: ${codeStr} }`;
      mapCode += `nodeMap.set(${JSON.stringify(key)}, new DefaultNodeInstance(${idStr}, ${nodeTypeObj}));\n`;
    } else {
      mapCode += `nodeMap.set(${JSON.stringify(key)}, new CustomNodeInstance(${idStr}, ${nameStr}, ${inputTypesStr}, ${outputTypeStr}, ${codeStr}));\n`;
    }
  });

  // generate input node connection lines
  mapCode += `\n// Connect node inputs\n`;
  nodeMap.forEach((node, key) => {
    node.input_nodes.forEach((inputNode, arg) => {
      mapCode += `nodeMap.get("${node.id}")?.input_nodes.set("${arg}", "${inputNode}");\n`;
    });
    node.input_nodes_serial.forEach((serialNodes, arg) => {
      serialNodes.forEach((serialNode) => {
        mapCode += `nodeMap.get("${node.id}")?.input_nodes_serial.get("${arg}")?.push("${serialNode}");\n`;
      });
    });
  });
  // Combine everything into one string
  const output =
    "{" + classDefinitions + "\n" + mapCode + "\n" + generateCodeMapJS([...nodeMap.values()]) + "\n" + executor + "}";
  return output;
}
