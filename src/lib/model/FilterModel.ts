import { Serializable, rehydrate, dehydrate } from "@src/lib/Serializable";
import Filter from "@src/lib/model/Filter";
import { WebsiteData } from "@src/lib/DataScraper";
import * as Storage from "@src/lib/StorageHandler";
import { CustomNodeInstance, DefaultNodeInstance, NodeInstance } from "./nodes/NodeInstance";
import NodeType from "./nodes/NodeType";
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

  private static Script = {
    TRAIN: "TRAIN",
    ONLINE_LEARNING: "ONLINE_LEARNING",
    EXECUTE: "EXECUTE",
    IMAGE: "IMAGE",
  };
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

//     // private static executeScript(filterModel: FilterModel, ts: any, script: string)
//     // {
//     //     let s: string = "";

//     //     if(script === FilterModel.Script.TRAIN)
//     //         s = filterModel.trainScript;
//     //     if(script === FilterModel.Script.ONLINE_LEARING)
//     //         s = filterModel.onlineLearningScript;
//     //     if(script === FilterModel.Script.EXECUTE)
//     //         s = filterModel.executeScript;
//     //     let trainFunction: Function;
//     //     if(filterModel.webLock)
//     //     {
//     //         trainFunction = new Function("fetch", "XMLHttpRequest", "WebSocket",
//     //             "model", "ts", s);
//     //             return trainFunction(
//     //                   () => { throw new Error("Network access is disabled"); }, // Block `fetch()`
//     //             function () { throw new Error("Network access is disabled"); }, // Block `XMLHttpRequest`
//     //             function () { throw new Error("Network access is disabled"); }, // Block `WebSocket`
//     //             filterModel, ts);

//     //     }
//     //     else
//     //     {
//     //         trainFunction = new Function("model", "ts", s);
//     //         return trainFunction(filterModel, ts);
//     //     }
//     // }

//     private static executeScript(filter: Filter, tf: any, website: WebsiteData | undefined, script: string) {
//         let s: string = "";

//         if (script === FilterModel.Script.TRAIN)
//             s = filter.filterOptions.model.trainScript;
//         if (script === FilterModel.Script.ONLINE_LEARING)
//             s = filter.filterOptions.model.onlineLearningScript;
//         if (script === FilterModel.Script.EXECUTE)
//             s = filter.filterOptions.model.executeScript;
//         console.log(s);
//         let trainFunction: Function;
//         let input = {
//             model: filter.filterOptions.model,
//             website: website,
//         };
//         let output: any;

//         // if (filterModel.webLock) {
//         //     const sandboxPrelude = this.getPrelude();
//         //     s = sandboxPrelude + s;
//         // }

//         trainFunction = new Function("input", "tf", 'return (async () => {' + s + '})();');
//         try {
//             output = trainFunction(input, tf);
//         } catch (err) {
//             console.error("Sandbox error caught:", err);
//             // You can log, suppress, or handle the error however you like here
//         }

//         filter.filterOptions.model = input.model;
//         Storage.updateFilterInDatabase(filter);
//         let isBlacklisted: boolean = false;
//         if (filter.filterOptions.model.blacklist) {
//             filter.filterOptions.model.websites.forEach(web => {
//                 console.log("111: " + cleanUrl(web.url) + " 222: " + cleanUrl(website!.url))
//                 if (cleanUrl(web.url) === cleanUrl(website!.url)) {
//                     isBlacklisted = true;
//                 }
//             })
//         }
//         if (isBlacklisted) {
//             return 1.0;
//         }
//         return output;
//     }

//     private static getPrelude() {
//         const sandboxPrelude = `
//         (() => {
//           // Block fetch
//           window.fetch = () => {
//             throw new Error("Network access via fetch is disabled.");
//           };

//           // Block XMLHttpRequest
//           window.XMLHttpRequest = function () {
//             throw new Error("Network access via XMLHttpRequest is disabled.");
//           };

//           // Block WebSocket
//           window.WebSocket = function () {
//             throw new Error("WebSocket is disabled.");
//           };

//           // Block sendBeacon
//           if (navigator.sendBeacon) {
//             navigator.sendBeacon = () => {
//               throw new Error("navigator.sendBeacon is disabled.");
//             };
//           }

//           // Block dynamic script injection
//           const originalCreateElement = document.createElement.bind(document);
//           document.createElement = function (tagName) {
//             if (tagName.toLowerCase() === 'script') {
//               throw new Error("Creating <script> elements is disabled.");
//             }
//             return originalCreateElement(tagName);
//           };

//           // Block setting 'src' on tags that initiate network requests
//           const blockedTags = ['IMG', 'IFRAME', 'SCRIPT'];
//           const originalSetAttribute = Element.prototype.setAttribute;
//           Element.prototype.setAttribute = function (name, value) {
//             if (blockedTags.includes(this.tagName) && name.toLowerCase() === 'src') {
//               throw new Error(\`Setting src on <\${this.tagName.toLowerCase()}> is disabled.\`);
//             }
//             return originalSetAttribute.call(this, name, value);
//           };

//           // Block dynamic import (note: limited support in some environments)
//           window.import = () => {
//             throw new Error("Dynamic import is disabled.");
//           };

//           // Block WebRTC
//           window.RTCPeerConnection = function () {
//             throw new Error("WebRTC is disabled.");
//           };

//           // Block Service Worker fetch (if in a SW context)
//           if (typeof self !== 'undefined' && self !== window) {
//             self.fetch = () => { throw new Error("Service Worker fetch is disabled."); };
//           }
//         })();
//         `;
//         return sandboxPrelude;
//     }

//     public static trainFilterModel(filter: Filter, tf: any) {
//         return this.executeScript(filter, tf, undefined, FilterModel.Script.TRAIN);
//     }

//     public static onlineLearningFilterModel(filter: Filter, tf: any, website: WebsiteData) {
//         return this.executeScript(filter, tf, website, FilterModel.Script.ONLINE_LEARING);
//     }

//     public static executeFilterModel(filter: Filter, tf: any, website: WebsiteData) {
//         return this.executeScript(filter, tf, website, FilterModel.Script.EXECUTE);
//     }

//     // public static onlineLearningFilterModel(filterModel: FilterModel, ts: any, website: WebsiteData)
//     // {
//     //     let s: string = filterModel.onlineLearningScript;
//     //     let trainFunction: Function;
//     //     let input = {
//     //         threshold: filterModel.threshold,
//     //         websites: filterModel.websites,
//     //         data: filterModel.data,
//     //         website: website,
//     //     };
//     //     if(filterModel.webLock)
//     //     {
//     //         trainFunction = new Function("fetch", "XMLHttpRequest", "WebSocket",
//     //             "input", "ts", s);
//     //             return trainFunction(
//     //                   () => { throw new Error("Network access is disabled"); }, // Block `fetch()`
//     //             function () { throw new Error("Network access is disabled"); }, // Block `XMLHttpRequest`
//     //             function () { throw new Error("Network access is disabled"); }, // Block `WebSocket`
//     //             input, ts);

//     //     }
//     //     else
//     //     {
//     //         trainFunction = new Function("input", "ts", s);
//     //         return trainFunction(input, ts);
//     //     }
//     // }

//     // public static executeFilterModel(filterModel: FilterModel, ts: any, website: WebsiteData)
//     // {
//     //     let s: string = filterModel.onlineLearningScript;
//     //     let trainFunction: Function;
//     //     let input = {
//     //         threshold: filterModel.threshold,
//     //         websites: filterModel.websites,
//     //         data: filterModel.data,
//     //         website: website,
//     //     };
//     //     if(filterModel.webLock)
//     //     {
//     //         trainFunction = new Function("fetch", "XMLHttpRequest", "WebSocket",
//     //             "input", "ts", s);
//     //             return trainFunction(
//     //                   () => { throw new Error("Network access is disabled"); }, // Block `fetch()`
//     //             function () { throw new Error("Network access is disabled"); }, // Block `XMLHttpRequest`
//     //             function () { throw new Error("Network access is disabled"); }, // Block `WebSocket`
//     //             input, ts);

//     //     }
//     //     else
//     //     {
//     //         trainFunction = new Function("input", "ts", s);
//     //         return trainFunction(input, ts);
//     //     }
//     // }
// }
// function cleanUrl(url: string): string {
//     try {
//         const parsed = new URL(url);
//         parsed.search = '';  // removes query params
//         parsed.hash = '';    // removes fragment
//         return parsed.toString();
//     } catch {
//         return url; // return as-is if invalid
//     }
// }
