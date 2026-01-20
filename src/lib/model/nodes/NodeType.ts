export default class NodeType {
  name: string;
  builtin: boolean;
  undeletable: boolean;
  input_types: [string, boolean][];
  output_type: boolean;
  code: string;

  public constructor(
    name: string,
    bultin: boolean,
    undeletable: boolean,
    input_types: [string, boolean][],
    output_type: boolean,
    code: string
  ) {
    this.name = name;
    this.builtin = bultin;
    this.undeletable = undeletable;
    this.input_types = input_types;
    this.output_type = output_type;
    this.code = code;
  }
}
