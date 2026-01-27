import { createRoot } from "react-dom/client";
import "./style.css";

const div = document.createElement("div");
div.id = "__root";
document.body.appendChild(div);

import { CloseTabMessage, SetWebsiteDataMessage } from "@src/lib/Message";

import { scrapeWebsite } from "@src/lib/DataScraper";

const rootContainer = document.querySelector("#__root");
if (!rootContainer) throw new Error("Can't find Content root element");
const root = createRoot(rootContainer);

try {
  let url = scrapeWebsite(window.location.href);
  browser.runtime.sendMessage({ type: "setWebsiteData", websiteData: url } as SetWebsiteDataMessage);
} catch (e) {
  console.error(e);
}

window.addEventListener("message", (event) => {
  if (event.data?.type === "closeTab") {
    browser.runtime.sendMessage({ type: "closeTab" } as CloseTabMessage);
  }
});
