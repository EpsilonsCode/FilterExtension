export class NodeInstance {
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
    input_types.filter((arg) => arg[1]).map((arg) => this.input_nodes_serial.set(arg[0], []));
  }
}

export class DefaultNodeInstance extends NodeInstance {
  constructor(id, node_type) {
    super(id, node_type.name, node_type.input_types, node_type.output_type, node_type.code);
  }
}

export class CustomNodeInstance extends NodeInstance {
  constructor(id, name, input_types, output_type, code) {
    super(id, name, input_types, output_type, code);
  }
}

const nodeMap = new Map();
nodeMap.set("a1", new CustomNodeInstance("a1", "a1", [], true, "return 2;"));
nodeMap.set("a2", new CustomNodeInstance("a2", "a2", [], true, "return 5;"));
nodeMap.set(
  "b",
  new CustomNodeInstance(
    "b",
    "b",
    [
      ["a1", false],
      ["a2", false],
    ],
    false,
    "return a1 * a2;"
  )
);
nodeMap.get("b")?.input_nodes.set("a1", "a1");
nodeMap.get("b")?.input_nodes.set("a2", "a2");
const codeMap = new Map();
codeMap.set("a1", async () => {
  return 2;
});
codeMap.set("a2", async () => {
  return 5;
});
codeMap.set("b", async (a1, a2) => {
  return a1 * a2;
});
