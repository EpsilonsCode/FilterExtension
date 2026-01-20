import React from "react";
import { createRoot } from "react-dom/client";
import "@pages/node_popup/index.css";
import "@assets/styles/tailwind.css";
import NodePopup from "./NodePopup";

function init() {
  const rootContainer = document.querySelector("#__root");
  if (!rootContainer) throw new Error("Can't find Newtab root element");
  const root = createRoot(rootContainer);
  root.render(<NodePopup />);
}

init();
