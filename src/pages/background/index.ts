console.log("background script loaded");

import { AllMessage, ErrorMessage, Message } from "@src/lib/Message";
import browser from "webextension-polyfill";
import * as Storage from "@src/lib/StorageHandler";

browser.runtime.onMessage.addListener((message: unknown, sender: browser.Runtime.MessageSender) => {
  return handleMessage(message as AllMessage, sender); // return the Promise
});

// browser.runtime.onUserScriptMessage.addListener((message: unknown, sender: browser.Runtime.MessageSender) => {
//   let msg = message as AllMessage;
//   console.log("user script message");
//   if (msg.type === "closeTab" && sender.tab?.id) {
//     browser.tabs.remove(sender.tab.id);
//   }
// });

async function handleMessage(
  message: AllMessage,
  sender: browser.Runtime.MessageSender
): Promise<Message | undefined | any> {
  let responseMessage: Message | undefined | any;
  try {
    switch (message.type) {
      case "closeTab":
        console.log("mam");
        if (sender.tab?.id) {
          browser.tabs.remove(sender.tab.id);
        }
        break;
      case "registerUserScript":
        try {
          console.log("Registered user script with id: " + message.script.id);
          browser.userScripts.register([message.script]);
        } catch (error) {
          console.log(error);
        }
        break;
      case "unregisterUserScript":
        console.log("Unregistered user script with id: " + message.scriptId);
        browser.userScripts.unregister({ ids: [message.scriptId] } as browser.UserScripts.UserScriptFilter);
        break;
      case "updateUserScript":
        console.log("Updated user script with id: " + message.script.id);
        browser.userScripts.update([message.script]);
        console.log(await browser.userScripts.getScripts());
        break;
      case "setWebsiteData":
        if (sender.tab?.id) {
          browser.storage.local.set({ [sender.tab?.id?.toString()]: message.websiteData });
        }
        break;
      case "getPopupWebsiteData":
        const tabId = message.tabId;
        const websiteData = await browser.storage.local.get(tabId?.toString()).then((data) => {
          if (tabId.toString()) {
            let a = data[tabId.toString()];
            console.log(a);
            responseMessage = a;
            return a;
          }
        });
        return websiteData;
      case "debug":
        console.log("MESSAGE:");
        console.log(message.message);
        break;
    }
  } catch (error) {
    responseMessage = { type: "error", error: error } as ErrorMessage;
  }
  return responseMessage;
}

function handleUserScriptMessage(
  msg: any,
  sender: browser.Runtime.MessageSender,
  sendResponse: (response: unknown) => void
): true {
  const message = msg as AllMessage;
  switch (message.type) {
    case "closeTab":
      console.log("close");
      if (sender.tab?.id) {
        browser.tabs.remove(sender.tab.id);
      }
      break;
    case "getData":
      Storage.getFilterFromDatabase(message.filterId)
        .then((filter) => filter?.data.get(message.dataId))
        .then((data) => sendResponse(data))
        .catch((error) => console.error("Error getting data:", error));
      break;
    case "setData":
      Storage.getFilterFromDatabase(message.filterId)
        .then((filter) => {
          if (!filter) throw new Error("Filter not found");
          filter.data.set(message.dataId, message.data);
          return filter;
        })
        .then((filter) => Storage.updateFilterInDatabase(filter))
        .catch((error) => console.error("Error setting data:", error));
      break;
    case "getWebsiteData":
      browser.storage.local.get(sender.tab?.id?.toString()).then((data) => {
        if (sender.tab?.id?.toString()) {
          let websiteData = data[sender.tab?.id?.toString()];
          sendResponse(websiteData);
        }
      });
      break;
    case "getFilterWebsites":
      Storage.getFilterFromDatabase(message.filterId)
        .then((filter) => filter?.websites)
        .then((websites) => sendResponse(websites))
        .catch((error) => console.error("Error getting websites:", error));
      break;
    case "finishTraining":
      console.log("Finish training with id: " + message.filterId + "train");
      browser.userScripts.unregister({ ids: [message.filterId + "train"] } as browser.UserScripts.UserScriptFilter);
      if (sender.tab?.id) {
        browser.tabs.remove(sender.tab.id);
      }
      break;
    case "debug":
      console.log("MESSAGE:");
      console.log(message.message);
      break;
  }
  return true;
}

function configureUserScripts() {
  browser.userScripts.configureWorld({
    worldId: "myScriptId",
    messaging: true,
  });

  browser.runtime.onUserScriptMessage.addListener(handleUserScriptMessage);
  console.log("User scripts configured");
}

if (browser.userScripts) {
  configureUserScripts();
}

browser.permissions.onAdded.addListener(async (permissions) => {
  configureUserScripts();

  browser.userScripts.register([
    {
      id: "sandbox",
      worldId: "myScriptId",
      js: [{ file: "src/pages/sandbox/sandbox.bundle.js" }],
      matches: ["<all_urls>"],
      runAt: "document_start",
    },
  ]);
});

browser.tabs.onRemoved.addListener((tabId, removeInfo) => {
  // console.log(`Tab ${tabId} was closed.`);
  // console.log(`It belonged to window ${removeInfo.windowId}.`);
  browser.storage.local.remove(tabId.toString());
});
