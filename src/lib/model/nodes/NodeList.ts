import NodeType from "./NodeType";

export const CLOSE = new NodeType(
  "Close tab",
  true,
  false,
  [["condition", false]],
  false,
  'if(condition)\n return browser.runtime.sendMessage({type: "closeTab"});'
);
export const SET_FILTER_DATA = new NodeType(
  "Set filter data",
  true,
  false,
  [
    ["key", false],
    ["value", false],
  ],
  false,
  'if(key)\n return browser.runtime.sendMessage({type: "setData", filterId: filterId, dataId: key, data: value});'
);
const GET_FILTER_DATA = new NodeType(
  "Get filter data",
  true,
  false,
  [["key", false]],
  true,
  'if(key)\n return browser.runtime.sendMessage({type: "getData", filterId: filterId, dataId: key});'
);
export const GET_FILTER_WEBSITES = new NodeType(
  "Get filter websites",
  true,
  false,
  [],
  true,
  'return browser.runtime.sendMessage({type: "getFilterWebsites", filterId: filterId});'
);

export const WEBSITE_URL = new NodeType("Website URL", true, false, [], true, "return window.location.href");

export const CENSOR_WORD = new NodeType(
  "Censor word",
  true,
  false,
  [["word", false]],
  true,
  `
  function censorWord() {
  if (!word || typeof word !== "string") return;

  var safeWord = word.replace(/[.*+?^$/{}()|[\]\\]/g, '\\$&');

  var regex = new RegExp(safeWord, "gi");

  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      var text = node.textContent;
      if (regex.test(text)) {
        var censoredText = text.replace(regex, function (match) {
          return "*".repeat(match.length);
        });
        node.textContent = censoredText;
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      var tag = node.tagName.toLowerCase();
      if (tag !== "script" && tag !== "style" && tag !== "noscript") {
        Array.from(node.childNodes).forEach(walk);
      }
    }
  }

  walk(document.body);
}
  return censorWord;
  `
);

export const BLUR_IMAGES = new NodeType(
  "Blur images",
  true,
  false,
  [],
  true,
  `
function blurImages() {
  document.querySelectorAll("img").forEach(img => {
    img.style.filter = "blur(12px)";
    img.style.transition = "filter 0.2s ease";
  });
}

  return blurImages;
  `
);

export const MUTATION_OBSERVER = new NodeType(
  "Mutation observer",
  true,
  false,
  [["func", false]],
  false,
  `

const observer = new MutationObserver(() => {
  func();
});

// Start observing
observer.observe(document.body, {
  childList: true,
  subtree: true
});
  `
);

export const RUN_FUNCTION = new NodeType("Run function", true, false, [["func", false]], true, `return func();`);

export const RUN_FUNCTION_END = new NodeType(
  "Run function end node",
  true,
  false,
  [["func", false]],
  false,
  `return func();`
);

const SORT_ASCENDING = new NodeType(
  "Sort ascending",
  true,
  false,
  [["array", true]],
  true,
  "return ...array.sort((a, b) => a - b);"
);

const SORT_ASCENDING_NODES = new NodeType(
  "Sort ascending nodes",
  true,
  false,
  [["array", true]],
  true,
  "return ...array.sort((a, b) => a - b);"
);

const SORT_DESCENDING = new NodeType(
  "Sort descending",
  true,
  false,
  [["array", false]],
  true,
  "return ...array.sort((a, b) => b - a);"
);

const SORT_DESCENDING_NODES = new NodeType(
  "Sort descending nodes",
  true,
  false,
  [["array", true]],
  true,
  "return ...array.sort((a, b) => b - a);"
);

const FIRST_N = new NodeType(
  "First n elements",
  true,
  false,
  [
    ["array", false],
    ["n", false],
  ],
  true,
  "retur ...array.slice(0, n);"
);

const FIRST_N_NODES = new NodeType(
  "First n elements nodes",
  true,
  false,
  [
    ["array", true],
    ["n", false],
  ],
  true,
  "retur ...array.slice(0, n);"
);

const RANDOM_SAMPLE = new NodeType(
  "Random sample",
  true,
  false,
  [
    ["array", false],
    ["percent", false],
  ],
  true,
  `
function randomSample(arr, percent) {
  const copy = [...arr];
  const n = Math.floor(copy.length * percent / 100);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.slice(0, n);
}
return randomSample(array, percent);
`
);

const RANDOM_SAMPLE_NODES = new NodeType(
  "Random sample nodes",
  true,
  false,
  [
    ["array", true],
    ["percent", false],
  ],
  true,
  `
function randomSample(arr, percent) {
  const copy = [...arr];
  const n = Math.floor(copy.length * percent / 100);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.slice(0, n);
}
return randomSample(array, percent);
`
);

const DEDUPLICATE = new NodeType(
  "Deduplicate",
  true,
  false,
  [["array", false]],
  true,
  `
return Array.from(new Set(array));
`
);

const DEDUPLICATE_NODES = new NodeType(
  "Deduplicate nodes",
  true,
  false,
  [["array", true]],
  true,
  `
return Array.from(new Set(array));
`
);

const MAX = new NodeType(
  "Max",
  true,
  false,
  [["array", false]],
  true,
  `
return Math.max(...array);
`
);

const MAX_NODES = new NodeType(
  "Max nodes",
  true,
  false,
  [["array", true]],
  true,
  `
return Math.max(...array);
`
);

const MIN = new NodeType(
  "Min",
  true,
  false,
  [["array", false]],
  true,
  `
return Math.min(...array);
`
);

const MIN_NODES = new NodeType(
  "Min nodes",
  true,
  false,
  [["array", true]],
  true,
  `
return Math.min(...array);
`
);

const RANDOM_SPLIT = new NodeType(
  "Random split",
  true,
  false,
  [
    ["array", false],
    ["percent", false],
  ],
  true,
  `
function split(arr, percent) {
  const copy = [...arr];
  const n = Math.floor(copy.length * percent / 100);

  // shuffle
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return {
    train: copy.slice(0, n),
    test: copy.slice(n)
  };
}

return split(array, percent);
`
);

const RANDOM_SPLIT_NODES = new NodeType(
  "Random split nodes",
  true,
  false,
  [
    ["array", true],
    ["percent", false],
  ],
  true,
  `
function split(arr, percent) {
  const copy = [...arr];
  const n = Math.floor(copy.length * percent / 100);

  // shuffle
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return {
    train: copy.slice(0, n),
    test: copy.slice(n)
  };
}

return split(array, percent);
`
);

const SUM = new NodeType(
  "Sum",
  true,
  false,
  [["array", false]],
  true,
  `
return array.reduce((a, b) => a + b, 0);
`
);

const SUM_NODES = new NodeType(
  "Sum nodes",
  true,
  false,
  [["array", true]],
  true,
  `
return array.reduce((a, b) => a + b, 0);
`
);

const PRODUCT = new NodeType(
  "Product",
  true,
  false,
  [["array", false]],
  true,
  `
return array.reduce((a, b) => a * b, 1);
`
);

const PRODUCT_NODES = new NodeType(
  "Product nodes",
  true,
  false,
  [["array", true]],
  true,
  `
return array.reduce((a, b) => a * b, 1);
`
);

// ---------------- Array Operations ----------------

const FLATTEN_ARRAY = new NodeType(
  "Flatten array",
  true,
  false,
  [["array", false]],
  true,
  `
return array.flat(Infinity);
`
);

const FLATTEN_ARRAY_NODES = new NodeType(
  "Flatten array nodes",
  true,
  false,
  [["array", true]],
  true,
  `
return array.flat(Infinity);
`
);

const FILTER_BY_CONDITION = new NodeType(
  "Filter by condition",
  true,
  false,
  [
    ["array", false],
    ["predicate", false],
  ],
  true,
  `
return array.filter(predicate);
`
);

const FILTER_BY_CONDITION_NODES = new NodeType(
  "Filter by condition nodes",
  true,
  false,
  [
    ["array", true],
    ["predicate", false],
  ],
  true,
  `
return array.filter(predicate);
`
);

const MAP_TRANSFORM = new NodeType(
  "Map / Transform",
  true,
  false,
  [
    ["array", false],
    ["transform", false],
  ],
  true,
  `
return array.map(transform);
`
);

const MAP_TRANSFORM_NODES = new NodeType(
  "Map / Transform nodes",
  true,
  false,
  [
    ["array", true],
    ["transform", false],
  ],
  true,
  `
return array.map(transform);
`
);

const FIND_ELEMENT = new NodeType(
  "Find element",
  true,
  false,
  [
    ["array", false],
    ["predicate", false],
  ],
  true,
  `
return array.find(predicate);
`
);

const FIND_ELEMENT_NODES = new NodeType(
  "Find element nodes",
  true,
  false,
  [
    ["array", true],
    ["predicate", false],
  ],
  true,
  `
return array.find(predicate);
`
);

const ELEMENT_EXISTS = new NodeType(
  "Elements exists",
  true,
  false,
  [
    ["array", false],
    ["predicate", false],
  ],
  true,
  `
return array.some(predicate);
`
);

const ELEMENT_EXISTS_NODES = new NodeType(
  "Elements exists nodes",
  true,
  false,
  [
    ["array", true],
    ["predicate", false],
  ],
  true,
  `
return array.some(predicate);
`
);

const INDEX_OF_ELEMENT = new NodeType(
  "Index of element",
  true,
  false,
  [
    ["array", false],
    ["predicate", false],
  ],
  true,
  `
return array.findIndex(predicate);
`
);

const INDEX_OF_ELEMENT_NODES = new NodeType(
  "Index of element nodes",
  true,
  false,
  [
    ["array", true],
    ["predicate", false],
  ],
  true,
  `
return array.findIndex(predicate);
`
);

// ---------------- Math / Statistics ----------------

const MEAN = new NodeType(
  "Mean / Average",
  true,
  false,
  [["array", false]],
  true,
  `
return array.reduce((a, b) => a + b, 0) / array.length;
`
);

const MEAN_NODES = new NodeType(
  "Mean / Average nodes",
  true,
  false,
  [["array", true]],
  true,
  `
return array.reduce((a, b) => a + b, 0) / array.length;
`
);

const MEDIAN = new NodeType(
  "Median",
  true,
  false,
  [["array", false]],
  true,
  `
const sorted = [...array].sort((a, b) => a - b);
const mid = Math.floor(sorted.length / 2);
return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
`
);

const MEDIAN_NODES = new NodeType(
  "Median nodes",
  true,
  false,
  [["array", true]],
  true,
  `
const sorted = [...array].sort((a, b) => a - b);
const mid = Math.floor(sorted.length / 2);
return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
`
);

const STANDARD_DEVIATION = new NodeType(
  "Standard deviation",
  true,
  false,
  [["array", false]],
  true,
  `
const mean = array.reduce((a, b) => a + b, 0) / array.length;
const variance = array.reduce((sum, val) => sum + (val - mean) ** 2, 0) / array.length;
return Math.sqrt(variance);
`
);

const STANDARD_DEVIATION_NODES = new NodeType(
  "Standard deviation nodes",
  true,
  false,
  [["array", true]],
  true,
  `
const mean = array.reduce((a, b) => a + b, 0) / array.length;
const variance = array.reduce((sum, val) => sum + (val - mean) ** 2, 0) / array.length;
return Math.sqrt(variance);
`
);

const VARIANCE = new NodeType(
  "Variance",
  true,
  false,
  [["array", false]],
  true,
  `
const mean = array.reduce((a, b) => a + b, 0) / array.length;
return array.reduce((sum, val) => sum + (val - mean) ** 2, 0) / array.length;
`
);

const VARIANCE_NODES = new NodeType(
  "Variance nodes",
  true,
  false,
  [["array", true]],
  true,
  `
const mean = array.reduce((a, b) => a + b, 0) / array.length;
return array.reduce((sum, val) => sum + (val - mean) ** 2, 0) / array.length;
`
);

const MODE = new NodeType(
  "Mode",
  true,
  false,
  [["array", false]],
  true,
  `
const counts = {};
array.forEach(val => counts[val] = (counts[val] || 0) + 1);
let maxCount = 0, mode = null;
for (const key in counts) {
  if (counts[key] > maxCount) {
    maxCount = counts[key];
    mode = isNaN(key) ? key : Number(key);
  }
}
return mode;
`
);

const MODE_NODES = new NodeType(
  "Mode nodes",
  true,
  false,
  [["array", true]],
  true,
  `
const counts = {};
array.forEach(val => counts[val] = (counts[val] || 0) + 1);
let maxCount = 0, mode = null;
for (const key in counts) {
  if (counts[key] > maxCount) {
    maxCount = counts[key];
    mode = isNaN(key) ? key : Number(key);
  }
}
return mode;
`
);

const MINMAX_NORMALIZE = new NodeType(
  "MinMax normalization",
  true,
  false,
  [["array", false]],
  true,
  `
const min = Math.min(...array);
const max = Math.max(...array);
return array.map(val => (val - min) / (max - min));
`
);

const MINMAX_NORMALIZE_NODES = new NodeType(
  "MinMax normalization nodes",
  true,
  false,
  [["array", true]],
  true,
  `
const min = Math.min(...array);
const max = Math.max(...array);
return array.map(val => (val - min) / (max - min));
`
);

// ---------------- Random / Sampling ----------------

const RANDOM_SHUFFLE = new NodeType(
  "Random shuffle",
  true,
  false,
  [["array", false]],
  true,
  `
const copy = [...array];
for (let i = copy.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [copy[i], copy[j]] = [copy[j], copy[i]];
}
return copy;
`
);

const RANDOM_SHUFFLE_NODES = new NodeType(
  "Random shuffle nodes",
  true,
  false,
  [["array", true]],
  true,
  `
const copy = [...array];
for (let i = copy.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [copy[i], copy[j]] = [copy[j], copy[i]];
}
return copy;
`
);

const RANDOM_PICK = new NodeType(
  "Random pick",
  true,
  false,
  [["array", false]],
  true,
  `
return array[Math.floor(Math.random() * array.length)];
`
);

const RANDOM_PICK_NODES = new NodeType(
  "Random pick nodes",
  true,
  false,
  [["array", true]],
  true,
  `
return array[Math.floor(Math.random() * array.length)];
`
);

// ---------------- String Operations ----------------

const TRIM_CLEAN = new NodeType(
  "Trim / Clean",
  true,
  false,
  [["string", false]],
  true,
  `
return string.trim();
`
);

const REGEX_REPLACE = new NodeType(
  "Regex match / replace",
  true,
  false,
  [
    ["string", false],
    ["pattern", false],
    ["replacement", false],
  ],
  true,
  `
const regex = new RegExp(pattern, 'g');
return string.replace(regex, replacement);
`
);

const TO_LOWERCASE = new NodeType(
  "To lowercase",
  true,
  false,
  [["string", false]],
  true,
  `
return string.toLowerCase();
`
);

const TO_UPPERCASE = new NodeType(
  "To uppercase",
  true,
  false,
  [["string", false]],
  true,
  `
return string.toUpperCase();
`
);

// // Assumes "model" is a function stored somewhere or passed in
// const PREDICT = new NodeType(
//   "Predict",
//   true,
//   false,
//   [["model", false], ["input", false]],
//   true,
//   `
// if (typeof model !== "function")
//   throw new Error("model is not a function");

// return model(input);
// `
// );

// // Simple evaluation: predictions vs labels → accuracy
// const EVALUATE = new NodeType(
//   "Evaluate",
//   true,
//   false,
//   [["predictions", true], ["labels", true]],
//   true,
//   `
// if (predictions.length !== labels.length)
//   throw new Error("predictions and labels must be same length");

// let correct = 0;
// for (let i = 0; i < predictions.length; i++) {
//   if (predictions[i] === labels[i]) correct++;
// }

// return {
//   accuracy: correct / predictions.length
// };
// `
// );

// const PRODUCT = new NodeType("websiteData", true, false, [], true, "");
// const PRODUCT = new NodeType("websiteData", true, false, [], true, "");
// const PRODUCT = new NodeType("websiteData", true, false, [], true, "");
// const PRODUCT = new NodeType("websiteData", true, false, [], true, "");
// const PRODUCT = new NodeType("websiteData", true, false, [], true, "");

// const DEFAULT_NODE_TYPES = new Set([
//   // Existing nodes
//   CLOSE,
//   SET_FILTER_DATA,
//   GET_FILTER_DATA,
//   GET_FILTER_WEBSITES,
//   SORT_ASCENDING,
//   SORT_DESCENDING,
//   FIRST_N,
//   RANDOM_SAMPLE,
//   DEDUPLICATE,
//   MAX,
//   MIN,
//   RANDOM_SPLIT,
//   SUM,
//   PRODUCT,

//   // New Array / Data nodes
//   FLATTEN_ARRAY,
//   FILTER_BY_CONDITION,
//   MAP_TRANSFORM,
//   FIND_ELEMENT,
//   INDEX_OF_ELEMENT,

//   // New Math / Statistics nodes
//   MEAN,
//   MEDIAN,
//   STANDARD_DEVIATION,
//   VARIANCE,
//   MODE,
//   MINMAX_NORMALIZE,

//   // New Random / Sampling nodes
//   RANDOM_SHUFFLE,
//   RANDOM_PICK,

//   // New String / Text nodes
//   TRIM_CLEAN,
//   REGEX_REPLACE,
//   TO_LOWERCASE,
//   TO_UPPERCASE,
// ]);

// ---------------- Browser / Tab Operations ----------------
export const BROWSER_NODE_TYPES = new Set([
  CLOSE,
  WEBSITE_URL,
  CENSOR_WORD,
  BLUR_IMAGES,
  MUTATION_OBSERVER,
  RUN_FUNCTION,
  RUN_FUNCTION_END,
]);

// ---------------- Filter Data Operations ----------------
export const FILTER_NODE_TYPES = new Set([SET_FILTER_DATA, GET_FILTER_DATA, GET_FILTER_WEBSITES]);

// ---------------- Array Operations ----------------
export const ARRAY_NODE_TYPES = new Set([
  SORT_ASCENDING,
  SORT_ASCENDING_NODES,
  SORT_DESCENDING,
  SORT_DESCENDING_NODES,
  FIRST_N,
  FIRST_N_NODES,
  RANDOM_SAMPLE,
  RANDOM_SAMPLE_NODES,
  DEDUPLICATE,
  DEDUPLICATE_NODES,
  MAX,
  MAX_NODES,
  MIN,
  MIN_NODES,
  FLATTEN_ARRAY,
  FLATTEN_ARRAY_NODES,
  FILTER_BY_CONDITION,
  FILTER_BY_CONDITION_NODES,
  MAP_TRANSFORM,
  MAP_TRANSFORM_NODES,
  FIND_ELEMENT,
  FIND_ELEMENT_NODES,
  ELEMENT_EXISTS,
  ELEMENT_EXISTS_NODES,
  INDEX_OF_ELEMENT,
  INDEX_OF_ELEMENT_NODES,
]);

// ---------------- Math / Statistics ----------------
export const STATISTICS_NODE_TYPES = new Set([
  MEAN,
  MEAN_NODES,
  MEDIAN,
  MEDIAN_NODES,
  STANDARD_DEVIATION,
  STANDARD_DEVIATION_NODES,
  VARIANCE,
  VARIANCE_NODES,
  MODE,
  MODE_NODES,
  MINMAX_NORMALIZE,
  MINMAX_NORMALIZE_NODES,
  SUM,
  SUM_NODES,
  PRODUCT,
  PRODUCT_NODES,
]);

// ---------------- Random / Sampling ----------------
export const RANDOM_NODE_TYPES = new Set([
  RANDOM_SHUFFLE,
  RANDOM_SHUFFLE_NODES,
  RANDOM_PICK,
  RANDOM_PICK_NODES,
  RANDOM_SPLIT,
  RANDOM_SPLIT_NODES,
]);

// ---------------- String Operations ----------------
export const STRING_NODE_TYPES = new Set([TRIM_CLEAN, REGEX_REPLACE, TO_LOWERCASE, TO_UPPERCASE]);
