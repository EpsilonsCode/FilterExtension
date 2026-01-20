import React, { useEffect, useRef, useState } from "react";
import logo from "@assets/img/logo.svg";
import "@pages/newtab/Newtab.css";
import Essa from "@src/lib/essa";
import "@assets/styles/tailwind.css";
import Prism from "prismjs";
import "prismjs/themes/prism.css";
import "prismjs/components/prism-javascript";
import Editor from "react-simple-code-editor";
import * as Storage from "@src/lib/StorageHandler";
import Filter from "@src/lib/model/Filter";
import { FilterModelType } from "@src/lib/model/FilterModel";

function BackButton() {
  const goBack = () => {
    window.history.back();
  };
  return <button onClick={goBack}>⬅ Back</button>;
}

interface Props {
  value: string;
  onChange: (val: string) => void;
  className?: string;
  builtin: boolean;
}

export const CodeEditor: React.FC<Props> = ({ value, onChange, className, builtin }) => {
  const highlightCode = (code: string) => Prism.highlight(code, Prism.languages.javascript, "javascript");

  return (
    <div
      className={`relative w-full border rounded p-2 font-mono text-sm
        ${builtin ? "bg-gray-100 opacity-70 editor-readonly" : ""}
        ${className || ""}
      `}
    >
      <Editor
        value={value}
        onValueChange={onChange}
        highlight={highlightCode}
        padding={10}
        className="w-full"
        readOnly={builtin}
        style={{
          fontFamily: "monospace",
          outline: "none",
        }}
      />
    </div>
  );
};

function StaticCode({
  code,
  language = "javascript",
  className,
}: {
  code: string;
  language?: string;
  className?: string;
}) {
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [code, language]);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-start",
        alignItems: "flex-start",
        backgroundColor: "white",
        width: "100%",
        margin: 0,
        padding: 0,
      }}
    >
      <pre
        style={{
          backgroundColor: "white",
          margin: 0,
          padding: 0,
        }}
        className={`language-${language} ${className || ""} font-mono text-sm rounded`}
      >
        <code
          style={{
            backgroundColor: "white",
            margin: 0,
            padding: 0,
          }}
          ref={codeRef}
          className={`language-${language} font-mono text-sm rounded`}
        >
          {code}
        </code>
      </pre>
    </div>
  );
}

export default function NodePopup() {
  const [code, setCode] = useState(``);
  const [builtin, setBuiltin] = useState(false);
  const [output, setOutput] = useState(false);
  const [name, setName] = useState("");

  const filterId = new URLSearchParams(window.location.search).get("filter");
  const modelType = new URLSearchParams(window.location.search).get("type");
  const nodeId = new URLSearchParams(window.location.search).get("node");

  if (!filterId || !modelType || !nodeId) return;

  function getModel(filter: Filter) {
    if (modelType) {
      switch (modelType) {
        case FilterModelType.ON_LOAD_WEBSITE:
          return filter.websiteModel;
        case FilterModelType.ON_TRAIN:
          return filter.trainModel;
        case FilterModelType.ON_ADD_TO_FILTER:
          return filter.addModel;
        case FilterModelType.ON_IMAGE:
          return filter.imageModel;
      }
    }
  }

  useEffect(() => {
    Storage.getFilterFromDatabase(filterId)
      .then((filter) => {
        if (!filter) throw new Error("Filter not found");
        const node = getModel(filter)?.reactFlowInstance?.nodes.find((n) => n.id === nodeId);
        if (!node) throw new Error("Node not found");

        setBuiltin(node.data.nodeInstance.builtin);
        setOutput(node.data.nodeInstance.output_type);
        setName(node.data.nodeInstance.name);

        if (node.data?.nodeInstance?.code) {
          setCode(node.data.nodeInstance.code);
        }
      })
      .catch((err) => console.error(err));
  }, [filterId, modelType, nodeId]);

  const [args, setArguments] = useState("function run() {");
  useEffect(() => {
    Storage.getFilterFromDatabase(filterId)
      .then((filter) => {
        if (!filter) throw new Error("Filter not found");
        return filter;
      })
      .then((filter) => {
        const node = getModel(filter)?.reactFlowInstance?.nodes.find((node) => node.id === nodeId);
        if (!node) throw new Error("Node not found");
        node.data.nodeInstance.code = code;
        Storage.updateFilterInDatabase(filter);
      })
      .catch((error) => console.log(error));
  }, [code]);

  const handleOutputChange = (checked: boolean) => {
    setOutput(checked);

    Storage.getFilterFromDatabase(filterId)
      .then((filter) => {
        if (!filter) throw new Error("Filter not found");
        const node = getModel(filter)?.reactFlowInstance?.nodes.find((n) => n.id === nodeId);
        if (!node) throw new Error("Node not found");

        node.data.nodeInstance.output_type = checked; // update node
        Storage.updateFilterInDatabase(filter); // save to DB
      })
      .catch((err) => console.error(err));
  };

  const handleNameChange = (input: string) => {
    setName(input);

    Storage.getFilterFromDatabase(filterId)
      .then((filter) => {
        if (!filter) throw new Error("Filter not found");
        const node = getModel(filter)?.reactFlowInstance?.nodes.find((n) => n.id === nodeId);
        if (!node) throw new Error("Node not found");

        node.data.nodeInstance.name = input; // update node
        Storage.updateFilterInDatabase(filter); // save to DB
      })
      .catch((err) => console.error(err));
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg border border-gray-200 space-y-4 font-sans">
      <BackButton />
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-semibold">Node Editor</h2>
      </div>
      <label
        className={`flex items-center gap-2 p-2 rounded border ${builtin ? "bg-gray-100 opacity-70 cursor-not-allowed" : "bg-gray-50 border-gray-300"}`}
      >
        <input
          type="text"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          readOnly={builtin}
          // className="h-5 w-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-400"
        />
        <span className="text- font-medium">Name</span>
      </label>

      {/* Output Type Checkbox */}
      <label
        className={`flex items-center gap-2 p-2 rounded border ${builtin ? "bg-gray-100 opacity-70 cursor-not-allowed" : "bg-gray-50 border-gray-300"}`}
      >
        <input
          type="checkbox"
          checked={output}
          onChange={(e) => handleOutputChange(e.target.checked)}
          disabled={builtin}
          className="h-5 w-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-400"
        />
        <span className="text- font-medium">Output node</span>
      </label>

      {/* Dynamic Fields */}
      <DynamicFields setArguments2={setArguments} builtin={builtin} />

      {/* Code Editor */}
      <div className={`flex flex-col gap-1`}>
        <StaticCode code={args} language="javascript" />
        <CodeEditor value={code} onChange={setCode} builtin={builtin} />
        <StaticCode code={`}`} language="javascript" />
      </div>
    </div>
  );
}

function DynamicFields({ setArguments2, builtin }: { setArguments2: (args: string) => void; builtin: boolean }) {
  const [fields, setFields] = useState<[string, boolean][]>([["", false]]);

  const filterId = new URLSearchParams(window.location.search).get("filter");
  const modelType = new URLSearchParams(window.location.search).get("type");
  const nodeId = new URLSearchParams(window.location.search).get("node");
  if (!filterId || !modelType || !nodeId) return;

  function getModel(filter: Filter) {
    if (modelType) {
      switch (modelType) {
        case FilterModelType.ON_LOAD_WEBSITE:
          return filter.websiteModel;
        case FilterModelType.ON_TRAIN:
          return filter.trainModel;
        case FilterModelType.ON_ADD_TO_FILTER:
          return filter.addModel;
        case FilterModelType.ON_IMAGE:
          return filter.imageModel;
      }
    }
  }

  useEffect(() => {
    if (!filterId || !modelType || !nodeId) return;
    Storage.getFilterFromDatabase(filterId)
      .then((filter) => {
        if (!filter) throw new Error("Filter not found");
        return filter;
      })
      .then((filter) => {
        const node = getModel(filter)?.reactFlowInstance?.nodes.find((node) => node.id === nodeId);
        if (!node) throw new Error("Node not found");
        const output = structuredClone(node.data.nodeInstance.input_types);
        output.push(["", false]);
        setFields(output);
        const args = [...output]
          .filter((field) => field[0] !== "")
          .map((val) => val[0])
          .join(", ");
        console.log(args);
        setArguments2(`function run(${args}) {`);
      })
      .catch((error) => console.log(error));
  }, []);

  const handleChange = (index: number, text: string, checked: boolean) => {
    let newFields = [...fields];
    newFields[index] = [text, checked];
    newFields = newFields.filter(([text, checked], i) => text !== "");
    newFields.push(["", false]);
    setFields(newFields);
    const args = [...newFields]
      .filter((field) => field[0] !== "")
      .map((val) => val[0])
      .join(", ");
    setArguments2(`function run(${args}) {`);

    Storage.getFilterFromDatabase(filterId)
      .then((filter) => {
        if (!filter) throw new Error("Filter not found");
        return filter;
      })
      .then((filter) => {
        const node = getModel(filter)?.reactFlowInstance?.nodes.find((node) => node.id === nodeId);
        if (!node) throw new Error("Node not found");
        node.data.nodeInstance.input_types = structuredClone(newFields.filter(([text, checked], i) => text !== ""));
        Storage.updateFilterInDatabase(filter);
      })
      .catch((error) => console.log(error));
  };
  fields.map(([text, checked], index) => {
    console.log(text, checked);
  });
  return (
    <div className="w-full border rounded p-3 bg-gray-50 overflow-x-auto">
      <div className="flex gap-2 flex-wrap">
        {fields.map(([text, checked], index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => handleChange(index, e.target.value, checked)}
              readOnly={builtin}
              className={`border px-2 py-1 rounded w-32 focus:outline-none focus:ring-2 ${builtin ? "bg-gray-100 opacity-70 cursor-not-allowed" : "border-gray-400 focus:ring-blue-400"}`}
            />
            {index !== fields.length - 1 && (
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => handleChange(index, text, e.target.checked)}
                disabled={builtin}
                className={`${builtin ? "opacity-70 cursor-not-allowed" : "h-4 w-4 text-blue-600 rounded"}`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
