import { WebsiteData } from "@src/lib/DataScraper";
import * as Storage from "@src/lib/StorageHandler";
import { Serializable, rehydrate, dehydrate } from "@src/lib/Serializable";
import FilterOptions from "@src/lib/model/FilterOptions";
import FilterModel, {
  AddFilterModel,
  FilterModelType,
  ImageFilterModel,
  TrainFilterModel,
  WebsiteFilterModel,
} from "@src/lib/model/FilterModel";

export default class Filter {
  id: string;
  name: string;
  filterOptions: FilterOptions;
  websiteModel: WebsiteFilterModel;
  trainModel: TrainFilterModel;
  addModel: AddFilterModel;
  imageModel: ImageFilterModel;
  data: Map<string, any>;
  websites: WebsiteData[];
  public constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
    this.filterOptions = new FilterOptions();
    this.websiteModel = new WebsiteFilterModel();
    this.trainModel = new TrainFilterModel();
    this.addModel = new AddFilterModel();
    this.imageModel = new ImageFilterModel();
    this.websites = [];
    this.data = new Map();
  }

  static rehydrate(data: unknown): Filter {
    throw new Error("Method not implemented.");
  }
  static rehydrateJson(json: string): Filter {
    throw new Error("Method not implemented.");
  }

  public static getUserScriptsToRegister(filter: Filter) {
    // const scriptsToRegister = [];
    // for (const filerModel of filter.models) {
    //   if (filerModel.modelType === FilterModelType.ON_IMAGE) {
    //   }
    // }
  }
}
