import { useEffect, useState } from "react";
import "@pages/options_popup/OptionsPopup.css";
import "@assets/styles/tailwind.css";
import { NonFunctionPropertyNames, setVariableProperty } from "@src/lib/Util";
import Filter from "@src/lib/model/Filter";
import FilterOptions from "@src/lib/model/FilterOptions";
import * as Storage from "@src/lib/StorageHandler";
import browser from "webextension-polyfill";
import "@xyflow/react/dist/style.css";
import { FilterModelType } from "@src/lib/model/FilterModel";
import { mapToFullJS } from "@src/lib/model/nodes/NodeCompiler";
import { getNodeInstancesFromReactFlow } from "../filter_model_popup/dnd/Flow";
import { MATCHES, MATCHES_TRAIN, WORLD_ID } from "@src/lib/Constants";
import { RegisterUserScriptMessage } from "@src/lib/Message";

function BackButton() {
  const goBack = () => {
    window.history.back();
  };
  return (
    <button onClick={goBack} className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 transition text-sm">
      ⬅ Back
    </button>
  );
}

export default function OptionsPopup() {
  const [filter, setFilter] = useState<Filter | undefined>(undefined); // adjust type accordingly
  const filterId = new URLSearchParams(window.location.search).get("filter");
  const [showDataPanel, setShowDataPanel] = useState(false);
  const toggleDataPanel = () => setShowDataPanel((v) => !v);

  useEffect(() => {
    async function fetchFilter(id: string) {
      const result = await Storage.getFilterFromDatabase(id);
      setFilter(result);
    }

    if (filterId) {
      fetchFilter(filterId);
    }
  }, [filterId]);

  if (!filterId) {
    return <div>No filter ID provided</div>;
  }

  if (!filter) {
    return <div>Loading filter...</div>;
  }

  function updateFilter() {
    if (!filter) return;
    // write to DB
    Storage.updateFilterInDatabase(filter);

    // force react to re-render by creating a shallow copy
    setFilter({ ...filter });
  }

  function TrainButton() {
    function onClick() {
      if (filterId) {
        const instance = filter?.trainModel.reactFlowInstance;
        if (!instance) return;
        const userScript: browser.UserScripts.RegisteredUserScript = {
          id: filterId + "train",
          js: [
            {
              code: mapToFullJS(
                filterId,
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
    }
    return (
      <button
        onClick={onClick}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
      >
        Train
      </button>
    );
  }

  function FlowButton({ modelType }: { modelType: FilterModelType }) {
    function handleClickButton() {
      if (!filter) return;
      browser.tabs.update({
        url: browser.runtime.getURL(
          "src/pages/filter_model_popup/index.html?filter=" + filter.id + "&type=" + modelType
        ),
      });
    }

    function getButtonName(): string {
      switch (modelType) {
        case FilterModelType.ON_LOAD_WEBSITE:
          return "Edit website model";
        case FilterModelType.ON_TRAIN:
          return "Edit training model";
        case FilterModelType.ON_ADD_TO_FILTER:
          return "Edit online learning model";
        case FilterModelType.ON_IMAGE:
          return "Edit image model";
      }
    }

    return (
      <button
        onClick={handleClickButton}
        className="w-full px-4 py-2 bg-white border rounded-lg shadow-sm hover:bg-gray-100 transition flex justify-between items-center"
      >
        <span>{getButtonName()}</span>
        <span className="text-gray-400">→</span>
      </button>
    );
  }

  return (
    <div className="w-full h-full p-6 bg-gray-50 text-gray-900 space-y-6">
      <div className="flex items-center gap-3">
        {/* <BackButton /> */}
        <h1 className="text-2xl font-semibold">Options</h1>
      </div>

      <div className="space-y-3">
        <FlowButton modelType={FilterModelType.ON_LOAD_WEBSITE} />
        <FlowButton modelType={FilterModelType.ON_TRAIN} />
        <FlowButton modelType={FilterModelType.ON_ADD_TO_FILTER} />
        {/* <FlowButton modelType={FilterModelType.ON_IMAGE} /> */}
      </div>

      <TrainButton />
      <button
        onClick={toggleDataPanel}
        className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700 transition"
      >
        Manage Data
      </button>

      <div className="space-y-6">
        <FilterOption filter={filter} name="Enabled" id="enabled" inputType={InputType.Checkbox} />
        <FilterOption filter={filter} name="Color" id="color" inputType={InputType.Color} />
        <FilterOption filter={filter} name="Online Learning" id="onlineLearning" inputType={InputType.Checkbox} />
        {/* <FilterOption filter={filter} name="Check Links" id="checkLinks" inputType={InputType.Checkbox} /> */}
        {/* <FilterOption filter={filter} name="Disables Sites" id="disablesSites" inputType={InputType.Checkbox} /> */}
        {/* <FilterOption filter={filter} name="Black List" id="blacklist" inputType={InputType.Checkbox} /> */}
        <FilterOption filter={filter} name="Matches" id="matches" inputType={InputType.Text} />
      </div>
      {showDataPanel && <DataPanel filter={filter} close={toggleDataPanel} updateFilter={updateFilter} />}
    </div>
  );
}
enum InputType {
  Checkbox = "checkbox",
  Color = "color",
  Number = "number",
  Text = "text",
}

function FilterOption({
  filter,
  name,
  id,
  inputType,
  min,
  max,
  step,
}: {
  filter: Filter;
  name: string;
  id: NonFunctionPropertyNames<FilterOptions>;
  inputType: InputType;
  min?: number;
  max?: number;
  step?: number;
}) {
  type FilterOptionValue = Exclude<FilterOptions[keyof FilterOptions], Function>;
  const [inputValue, setInputValue] = useState<FilterOptionValue>(filter.filterOptions[id]);

  function onChanged(changeEvent: React.ChangeEvent<HTMLInputElement>) {
    const { checked, value } = changeEvent.target;

    const messages: Record<InputType, () => void> = {
      [InputType.Checkbox]: () => {
        console.log(checked);
        setInputValue(checked);
      },
      [InputType.Color]: () => {
        console.log(value);
        setInputValue(value);
      },
      [InputType.Number]: () => {
        const num = value === "" ? "" : Number(value);
        //setInputValue(num);
        console.log(num);
      },
      [InputType.Text]: () => {
        console.log(value);
        setInputValue(value);
      },
    };

    (
      messages[inputType] ??
      (() => {
        console.log("Unkown value");
      })
    )();
  }

  useEffect(() => {
    setVariableProperty(filter.filterOptions, id, inputValue);
    Storage.updateFilterInDatabase(filter);
  }, [inputValue]);

  return (
    <div className="p-4 bg-white border rounded-lg shadow-sm">
      <h2 className="text-lg font-medium mb-2">{name}</h2>

      <div className="flex items-center gap-3">
        <label htmlFor={id} className="text-sm text-gray-700 w-32">
          {name}
        </label>

        <input
          type={inputType}
          id={id}
          name={id}
          onChange={(e) => onChanged(e)}
          min={min}
          max={max}
          step={step}
          defaultValue={typeof inputValue === "boolean" ? undefined : inputValue}
          checked={inputType === "checkbox" ? Boolean(inputValue) : undefined}
          className={inputType === "checkbox" ? "h-5 w-5" : "border rounded px-2 py-1 shadow-sm"}
        />
      </div>
    </div>
  );
}

function DataPanel({ filter, close, updateFilter }: { filter: Filter; close: () => void; updateFilter: () => void }) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const dataEntries = Array.from(filter.data.entries());

  /* ------------------------- Import JSON File ------------------------- */
  async function importFromFile(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const obj = JSON.parse(text);

      if (typeof obj !== "object" || obj === null) {
        alert("File must contain a JSON object (key/value pairs).");
        return;
      }

      for (const [k, v] of Object.entries(obj)) {
        filter.data.set(k, v);
      }

      updateFilter();
      alert("Import successful!");
    } catch (e) {
      alert("Could not parse JSON: " + (e as any).message);
    }
  }

  /* ----------------------------- Export All --------------------------- */
  function exportAll() {
    const json = JSON.stringify(Object.fromEntries(filter.data), null, 2);
    download(json, `${filter.name}-data.json`);
  }

  /* ---------------------------- Export Single ------------------------- */
  function exportOne(key: string, value: any) {
    const json = JSON.stringify({ [key]: value }, null, 2);
    download(json, `${filter.name}-${key}.json`);
  }

  function download(content: string, filename: string) {
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
  }

  /* ------------------------------ Delete ------------------------------ */
  function deleteKey(k: string) {
    filter.data.delete(k);
    updateFilter();
  }

  /* ------------------------------ Viewer ------------------------------ */
  function toggleExpand(key: string) {
    setExpandedKey(expandedKey === key ? null : key);
  }

  return (
    <div className="fixed top-0 right-0 w-[420px] h-full bg-white shadow-2xl border-l z-50 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b flex justify-between items-center bg-gray-50">
        <h2 className="text-xl font-semibold">Manage Data</h2>
        <button className="text-gray-500 hover:text-gray-700 text-lg" onClick={close}>
          ✕
        </button>
      </div>

      <div className="flex-grow overflow-y-auto p-4 space-y-6">
        {/* Import Button */}
        <div className="space-y-2">
          <label className="font-medium">Import entries from file</label>
          <input type="file" accept=".json,.txt" onChange={importFromFile} className="w-full" />
        </div>

        {/* Export All */}
        <button
          onClick={exportAll}
          className="w-full px-3 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600"
        >
          Export All Entries
        </button>

        {/* Entries */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Entries</h3>

          {dataEntries.length === 0 && <p className="text-gray-500 text-sm">No data entries.</p>}

          <div className="space-y-3">
            {dataEntries.map(([key, value]) => (
              <div key={key} className="p-3 bg-gray-100 border rounded-lg shadow-sm">
                {/* Header Row */}
                <div className="flex justify-between items-center">
                  <button onClick={() => toggleExpand(key)} className="font-medium text-left">
                    {key}
                    <span className="ml-2 text-gray-400">{expandedKey === key ? "▲" : "▼"}</span>
                  </button>

                  <div className="flex gap-2">
                    <button
                      onClick={() => exportOne(key, value)}
                      className="px-2 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                    >
                      Export
                    </button>
                    <button
                      onClick={() => deleteKey(key)}
                      className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {expandedKey === key && (
                  <pre className="mt-2 p-2 bg-white border rounded text-xs overflow-x-auto">
                    {JSON.stringify(value, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
