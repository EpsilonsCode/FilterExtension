import { createRoot } from "react-dom/client";
import "./style.css";
import Essa from "@src/lib/essa";
import React, { useEffect, useState } from "react";
const div = document.createElement("div");
div.id = "__root";
document.body.appendChild(div);

import * as tf from "@tensorflow/tfjs";
import { CloseTabMessage, SetWebsiteDataMessage } from "@src/lib/Message";

import { scrapeWebsite } from "@src/lib/DataScraper";

//console.log(tf.version);

const rootContainer = document.querySelector("#__root");
if (!rootContainer) throw new Error("Can't find Content root element");
const root = createRoot(rootContainer);

// ✅ Function Component using hooks correctly
const ContentScriptComponent = () => {
  const [essaResult, setEssaResult] = useState(10);

  useEffect(() => {
    const result = Essa();
    setEssaResult(result);
  }, []);

  return (
    <div className="absolute bottom-0 left-0 text-lg text-black bg-amber-400 z-50">
      content script {essaResult} <span className="your-class">loaded</span>
    </div>
  );
};

root.render(<ContentScriptComponent />);

try {
  let a = scrapeWebsite(window.location.href);
  browser.runtime.sendMessage({ type: "setWebsiteData", websiteData: a } as SetWebsiteDataMessage);
} catch (e) {
  console.error(e);
}

window.addEventListener("message", (event) => {
  console.log(event);
  if (event.data?.type === "closeTab") {
    browser.runtime.sendMessage({ type: "closeTab" } as CloseTabMessage);
  }
});
