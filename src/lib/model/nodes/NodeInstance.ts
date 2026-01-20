import NodeType from "./NodeType";

export abstract class NodeInstance {
  id: string;
  name: string;
  builtin: boolean;
  undeletable: boolean;
  input_types: [string, boolean][];
  input_nodes: Map<string, string> = new Map();
  input_nodes_serial: Map<string, string[]> = new Map();
  output_type: boolean;
  code: string;

  constructor(
    id: string,
    name: string,
    builtin: boolean,
    undeletable: boolean,
    input_types: [string, boolean][],
    output_type: boolean = true,
    code: string
  ) {
    this.id = id;
    this.name = name;
    this.builtin = builtin;
    this.undeletable = undeletable;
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

export class DefaultNodeInstance extends NodeInstance {
  public constructor(id: string, node_type: NodeType) {
    super(
      id,
      node_type.name,
      node_type.builtin,
      node_type.undeletable,
      node_type.input_types,
      node_type.output_type,
      node_type.code
    );
  }
}

export class CustomNodeInstance extends NodeInstance {
  public constructor(id: string, name: string, input_types: [string, boolean][], output_type: boolean, code: string) {
    super(id, name, false, false, input_types, output_type, code);
  }
}
