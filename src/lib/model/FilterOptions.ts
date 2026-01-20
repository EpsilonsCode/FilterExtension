import { Serializable, rehydrate, dehydrate } from "@src/lib/Serializable";
import Filter from "@src/lib/model/Filter";

export default class FilterOptions implements Serializable<FilterOptions> {
  color: string = "";
  enabled: boolean = true;
  onlineLearning: boolean = false;
  checkLinks: boolean = false;
  disablesSites: boolean = true;
  blacklist: boolean = true;
  matches: string = "http://_invalid_/*";

  dehydrate(): unknown {
    throw new Error("Method not implemented.");
  }
  toJSON(): string {
    throw new Error("Method not implemented.");
  }

  static rehydrate(data: unknown): Filter {
    throw new Error("Method not implemented.");
  }
  static rehydrateJson(json: string): Filter {
    throw new Error("Method not implemented.");
  }
  // static fromJSON(json: string): Filter {
  //     return new Filter("0", "1");
  // }

  // static toJSON(filter: Filter): string {
  //     return JSON.stringify({ id: filter.id, name: filter.name, filterOptions: undefined});
  // }
}
