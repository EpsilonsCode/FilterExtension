import React, { useEffect, useState } from "react";
import logo from "@assets/img/logo.svg";
import Filter from "@src/lib/model/Filter";
import * as Storage from "@src/lib/StorageHandler";
import { WebsiteData } from "@src/lib/DataScraper";
import {
  DebugMessage,
  GetPopupWebsiteDataMessage,
  GetWebsiteDataMessage,
  RegisterUserScriptMessage,
} from "@src/lib/Message";
import { mapToFullJS } from "@src/lib/model/nodes/NodeCompiler";
import { getNodeInstancesFromReactFlow } from "../filter_model_popup/dnd/Flow";
import { FilterModelType } from "@src/lib/model/FilterModel";
import { MATCHES, MATCHES_TRAIN, WORLD_ID } from "@src/lib/Constants";
import browser, { runtime, UserScripts } from "webextension-polyfill";

export default function Popup() {
  const [filters, setFilters] = useState<Filter[]>([]);
  const [activeTabId, setActiveTabId] = useState<number | undefined>(undefined);
  const [activeTabURL, setActiveTabURL] = useState<string | undefined>(undefined);
  useEffect(() => {
    async function fetchActiveTab() {
      try {
        const tabs = await browser.tabs.query({ active: true, currentWindow: true });
        if (tabs.length > 0) {
          setActiveTabId(tabs[0].id);
          setActiveTabURL(tabs[0].url);
        }
      } catch (err) {
        console.error("Failed to get active tab:", err);
      }
    }

    fetchActiveTab();

    // Optional: listen for tab changes and keep it updated
    browser.tabs.onActivated.addListener(({ tabId }) => {
      setActiveTabId(tabId);
    });
  }, []);

  useEffect(() => {
    Storage.getAllFiltersFromDatabase().then((f) => setFilters(f));
  }, []);

  function normalizeUrl(url: string) {
    return url.replace(/\/$/, ""); // remove trailing slash
  }

  function hasURL(websiteData: WebsiteData[]): boolean {
    if (!activeTabURL) return false;
    const current = normalizeUrl(activeTabURL);
    return websiteData.some((wd) => normalizeUrl(wd.url) === current);
  }

  function onClick(filter: Filter, url: string) {
    if (!hasURL(filter.websites)) {
      browser.runtime
        .sendMessage({
          type: "getPopupWebsiteData",
          tabId: activeTabId,
        } as GetPopupWebsiteDataMessage)
        .then((reply) => {
          //if (reply instanceof WebsiteData || true) {
          filter.websites.push(reply as WebsiteData);
          Storage.updateFilterInDatabase(filter).then(() => {
            Storage.getAllFiltersFromDatabase().then((f) => setFilters(f));
          });
          if (filter.filterOptions.onlineLearning) {
            const instance = filter?.addModel.reactFlowInstance;
            if (!instance) return;
            const userScript: browser.UserScripts.RegisteredUserScript = {
              id: filter.id + "train",
              js: [
                {
                  code: mapToFullJS(
                    filter.id,
                    getNodeInstancesFromReactFlow(instance),
                    FilterModelType.ON_TRAIN,
                    filter.filterOptions.enabled
                  ),
                },
              ],
              worldId: WORLD_ID,
              matches: [MATCHES],
            };
            browser.runtime.sendMessage({
              type: "registerUserScript",
              script: userScript,
            } as RegisterUserScriptMessage);
            browser.windows.create({
              url: MATCHES_TRAIN,
              type: "popup",
              width: 800,
              height: 800,
            });
          }

          //}
        });
    } else {
      const newArr = structuredClone(filter.websites).filter((item) => item.url !== activeTabURL);
      filter.websites = newArr;
      Storage.updateFilterInDatabase(filter).then(() => {
        Storage.getAllFiltersFromDatabase().then((f) => setFilters(f));
      });
    }
  }

  return (
    <div className="absolute top-0 left-0 right-0 bottom-0 h-full p-4 bg-gray-50 overflow-y-auto">
      {filters.map((filter) => (
        <div
          key={filter.id}
          className="flex items-center justify-between gap-2 mb-2 p-2 rounded-md shadow-sm bg-white hover:shadow-md transition-shadow duration-200"
        >
          <div className="font-medium text-lg" style={{ color: filter.filterOptions.color }}>
            {filter.name}:
          </div>
          <button
            className="text-sm text-blue-500 underline hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200 rounded px-2 py-1 transition-colors duration-150"
            onClick={() => onClick(filter, activeTabURL!)}
          >
            {hasURL(filter.websites) ? "Remove website from filter" : "Add website to filter"}
          </button>
        </div>
      ))}
    </div>
  );
}
