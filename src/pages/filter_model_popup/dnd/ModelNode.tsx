// based on this example from ReactFlow documentation: https://reactflow.dev/examples/interaction/drag-and-drop

import { NodeInstance } from "@src/lib/model/nodes/NodeInstance";
import { Handle, NodeProps, Position } from "@xyflow/react";
import "@assets/styles/tailwind.css";

export function ModelNode({ data }: NodeProps) {
  const nodeInstance = data.nodeInstance as NodeInstance;

  return (
    <div
      className={
        "model-node p-2 rounded-lg shadow-md border border-gray-200 w-40 h-20" +
        (nodeInstance.builtin ? "bg-blue-500" : "bg-white")
      }
      style={{
        background: nodeInstance.builtin ? "#00BFFF" : "white",
      }}
    >
      <div className="font-semibold mb-2 text-center">{nodeInstance.name}</div>

      {/* Left handles for each input type */}
      {nodeInstance.input_types.map((type, index) => (
        <Handle
          key={`${type[0]}-${type[1]}`}
          type="target"
          position={Position.Left}
          id={`${type[0]}-${type[1]}`}
          style={{
            top: `${(index + 1) * (100 / (nodeInstance.input_types.length + 1))}%`,
            background: type[1] ? "green" : "white",
          }}
        />
      ))}

      {/* Right handle only if output_type is not empty */}
      {nodeInstance.output_type && (
        <Handle type="source" position={Position.Right} id="output" style={{ top: "50%" }} />
      )}
    </div>
  );
}
