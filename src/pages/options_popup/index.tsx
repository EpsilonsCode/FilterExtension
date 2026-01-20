import { createRoot } from 'react-dom/client';
import OptionsPopup from '@pages/options_popup/OptionsPopup';
import * as tf from '@tensorflow/tfjs';
import '@pages/options_popup/index.css';

function init() {
  console.log(tf.version);
  const rootContainer = document.querySelector("#__root");
  if (!rootContainer) throw new Error("Can't find Options root element");
  const root = createRoot(rootContainer);
  root.render(<OptionsPopup  />);
}

init();
