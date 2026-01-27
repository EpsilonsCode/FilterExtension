import Filter from "@src/lib/model/Filter";
import FilterOptions from "@src/lib/model/FilterOptions";
import browser from "webextension-polyfill";
import { WebsiteData } from "./DataScraper";

// All internal extension messages are of type Message
export interface Message {
  type: string;
}

export interface ErrorMessage extends Message {
  type: "error";
  error: Error;
}

export interface GetFiltersMessage extends Message {
  type: "getFilters";
}

export interface GetFiltersResponseMessage extends Message {
  type: "sendFilters";
  filters: Filter[];
}

export interface NewFilterMessage extends Message {
  type: "newFilter";
  filter: FilterOptions;
}

export interface NewFilterResponseMessage extends Message {
  type: "newFilter";
  id: string;
  filter: FilterOptions;
}

export interface UpdateFilterOptionsMessage extends Message {
  type: "updateFilterData";
  id: string;
  filter: FilterOptions;
}

export interface DeleteFilterMessage extends Message {
  type: "deleteFilter";
  id: string;
}

export interface AddWebsiteDataToFilterMessage extends Message {
  type: "addWebsiteDataToFilter";
  id: string;
  url: string;
}

export interface RunFilterMessage extends Message {
  type: "runFiler";
  url: string;
}

export interface RunFilterResponseMessage extends Message {
  type: "runFilterResponse";
  shutdown: boolean;
  percentage: number;
  color: string;
}

export interface RunFilterLinkResponseMessage extends Message {
  type: "runFilterResponse";
  shutdown: boolean;
  percentage: number;
  color: string;
}

export interface RegisterFiltersMessage extends Message {
  type: "registerFilters";
}

export interface CloseTabMessage extends Message {
  type: "closeTab";
}

export interface RegisterUserScriptMessage extends Message {
  type: "registerUserScript";
  script: browser.UserScripts.RegisteredUserScript;
}

export interface UnegisterUserScriptMessage extends Message {
  type: "unregisterUserScript";
  scriptId: string;
}

export interface UpdateUserScriptMessage extends Message {
  type: "updateUserScript";
  script: browser.UserScripts.RegisteredUserScript;
}

export interface GetDataMessage extends Message {
  type: "getData";
  filterId: string;
  dataId: string;
}

export interface SetDataMessage extends Message {
  type: "setData";
  filterId: string;
  dataId: string;
  data: any;
}

export interface SetWebsiteDataMessage extends Message {
  type: "setWebsiteData";
  websiteData: WebsiteData;
}

export interface GetWebsiteDataMessage extends Message {
  type: "getWebsiteData";
}

export interface GetFilterWebsitesMessage extends Message {
  type: "getFilterWebsites";
  filterId: string;
}

export interface GetPopupWebsiteDataMessage extends Message {
  type: "getPopupWebsiteData";
  tabId: number;
}

export interface FinishTrainingMessage extends Message {
  type: "finishTraining";
  filterId: string;
}

export interface DebugMessage extends Message {
  type: "debug";
  message: any;
}

export type AllMessage =
  | FinishTrainingMessage
  | GetFilterWebsitesMessage
  | DebugMessage
  | GetPopupWebsiteDataMessage
  | GetWebsiteDataMessage
  | SetWebsiteDataMessage
  | SetDataMessage
  | GetDataMessage
  | RegisterUserScriptMessage
  | UnegisterUserScriptMessage
  | UpdateUserScriptMessage
  | CloseTabMessage
  | RegisterFiltersMessage
  | AddWebsiteDataToFilterMessage
  | RunFilterMessage
  | RunFilterResponseMessage
  | ErrorMessage
  | GetFiltersMessage
  | GetFiltersResponseMessage
  | NewFilterMessage
  | NewFilterResponseMessage
  | UpdateFilterOptionsMessage
  | DeleteFilterMessage;
