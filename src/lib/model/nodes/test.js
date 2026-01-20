executor;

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

const nodeMap = new Map();

nodeMap.set("a1", new CustomNodeInstance("a1", "a1", [], true, "return 2;"));
nodeMap.set("a2", new CustomNodeInstance("a2", "a2", [], true, "return 5;"));
nodeMap.set("a3", new CustomNodeInstance("a3", "a3", [], true, "return 5;"));
nodeMap.set("a4", new CustomNodeInstance("a4", "a4", [], true, "return 5;"));
nodeMap.set(
  "b",
  new CustomNodeInstance(
    "b",
    "b",
    [
      ["x", false],
      ["y", false],
      ["z", true],
    ],
    false,
    "return x * y;"
  )
);

// Connect node inputs
nodeMap.get("b")?.input_nodes.set("x", "a1");
nodeMap.get("b")?.input_nodes.set("y", "a2");
nodeMap.get("b")?.input_nodes_serial.get("z")?.push("a3");
nodeMap.get("b")?.input_nodes_serial.get("z")?.push("a4");

const codeMap = new Map();
codeMap.set("a1", async () => {
  return 2;
});
codeMap.set("a2", async () => {
  return 5;
});
codeMap.set("a3", async () => {
  return 5;
});
codeMap.set("a4", async () => {
  return 5;
});
codeMap.set("b", async (x, y, z) => {
  return x * y;
});

class FlowExecutor {
  constructor(nodes, codeMap) {
    this.nodes = new Map(nodes.map((n) => [n.id, n]));
    this.outputCache = new Map();
    this.codeMap = codeMap;
  }

  /**
   * Executes a node recursively and caches the outputs.
   */
  async run(nodeId) {
    if (this.outputCache.has(nodeId)) return this.outputCache.get(nodeId);

    const node = this.nodes.get(nodeId);
    if (!node) throw new Error(`Node "${nodeId}" not found`);

    // Compute inputs first
    const inputValues = [];
    for (const id of node.input_nodes) {
      inputValues.push(await this.run(id));
    }

    // Retrieve precompiled function
    const func = this.codeMap.get(nodeId);
    if (typeof func !== "function") {
      throw new Error(`No function found in codeMap for node "${nodeId}"`);
    }

    // Execute function with computed inputs
    const result = await func(...inputValues);
    // Cache result
    this.outputCache.set(nodeId, result);
    return result;
  }

  /**
   * Returns all cached outputs
   */
  get outputs() {
    return this.outputCache;
  }
}

const executor = new FlowExecutor([...nodeMap.values()], codeMap);
executor.run("b").then((result) => {
  console.log(result);
});

fetch("https://example.com/")
  .then((response) => response.text())
  .then((html) => console.log(html))
  .catch((err) => console.error(err));

// browser.runtime.sendMessage({type: "closeTab"}).then((response) => {
//  console.log("Got response:", response);
// })
// .catch((err) => {
//  console.error("Error sending message:", err);
// });

console.log("a");

browser.runtime
  .sendMessage({ type: "getData", filterId: "0", dataId: "a" })
  .then((response) => {
    console.log("Got response:", response);
    return response;
  })
  .then((response) => browser.runtime.sendMessage({ type: "setData", filterId: "0", dataId: "a", data: response + 1 }))
  .catch((err) => {
    console.error("Error sending message:", err);
  });
