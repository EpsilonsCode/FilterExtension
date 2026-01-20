import { createRoot } from 'react-dom/client';
import '@pages/filter_model_popup/index.css';
import '@assets/styles/tailwind.css';
import FilterModelPopup from './FilterModelPopup';

function init() {
  const rootContainer = document.querySelector("#__root");
  if (!rootContainer) throw new Error("Can't find Newtab root element");
  const root = createRoot(rootContainer);
  root.render(<FilterModelPopup />);
}

init();
