import { NodeInstance } from "./nodes/NodeInstance";
import { ReactFlowInstance, Edge, ReactFlowJsonObject } from "@xyflow/react";

export enum FilterModelType {
  ON_LOAD_WEBSITE = "ON_LOAD",
  ON_TRAIN = "ON_TRAIN",
  ON_ADD_TO_FILTER = "ON_ADD_TO_FILTER",
  ON_IMAGE = "ON_IMAGE",
}

export type ModelNodeType = {
  id: string;
  type: "modelNode";
  data: { nodeInstance: NodeInstance };
  position: { x: number; y: number };
};

export type ReactFlowInstanceType = ReactFlowInstance<ModelNodeType, Edge>;

export default abstract class FilterModel {
  modelType: FilterModelType;
  reactFlowInstance: ReactFlowJsonObject<ModelNodeType, Edge> | null;

  public constructor(modelType: FilterModelType) {
    this.modelType = modelType;
    this.reactFlowInstance = null;
  }
}

export class WebsiteFilterModel extends FilterModel {
  public constructor() {
    super(FilterModelType.ON_LOAD_WEBSITE);
  }
}

export class TrainFilterModel extends FilterModel {
  public constructor() {
    super(FilterModelType.ON_TRAIN);
  }
}

export class AddFilterModel extends FilterModel {
  public constructor() {
    super(FilterModelType.ON_ADD_TO_FILTER);
  }
}

export class ImageFilterModel extends FilterModel {
  public constructor() {
    super(FilterModelType.ON_IMAGE);
  }
}
