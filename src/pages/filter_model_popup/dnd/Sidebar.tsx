import { useReactFlow, XYPosition } from "@xyflow/react";
import { useCallback, useState } from "react";
import { OnDropAction, useDnD, useDnDPosition } from "./useDnD";
import { NodeInstance, CustomNodeInstance, DefaultNodeInstance } from "@src/lib/model/nodes/NodeInstance";
import {
  ARRAY_NODE_TYPES,
  BROWSER_NODE_TYPES,
  FILTER_NODE_TYPES,
  RANDOM_NODE_TYPES,
  STATISTICS_NODE_TYPES,
  STRING_NODE_TYPES,
} from "@src/lib/model/nodes/NodeList";

// This is a simple ID generator for the nodes.
// You can customize this to use your own ID generation logic.

export function Sidebar() {
  const { onDragStart, isDragging } = useDnD();
  // The type of the node that is being dragged.
  const [type, setType] = useState<string | null>(null);

  const { setNodes, getNodes } = useReactFlow();

  function generateRandomId(): string {
    const randomId = () => `dndnode_${Math.random().toString(36).substr(2, 9)}`;

    let id = randomId();
    while (new Set(getNodes().map((n) => n.id)).has(id)) {
      id = randomId();
    }
    return id;
  }

  const createAddNewNode = useCallback(
    (nodeInstance: NodeInstance): OnDropAction => {
      return ({ position }: { position: XYPosition }) => {
        // Here, we create a new node and add it to the flow.
        // You can customize the behavior of what happens when a node is dropped on the flow here.
        position = {
          x: position.x - 90,
          y: position.y - 45,
        };
        getNodes();
        const ID = generateRandomId();
        nodeInstance.id = ID;
        const newNode = {
          id: ID,
          type: "modelNode",
          position,
          data: { nodeInstance: nodeInstance },
        };

        setNodes((nds) => nds.concat(newNode));
        setType(null);
      };
    },
    [setNodes, setType]
  );

  function SidebarDiv({ instance }: { instance: NodeInstance }) {
    return (
      <div
        className="dndnode"
        onPointerDown={(event) => {
          onDragStart(event, createAddNewNode(instance));
        }}
      >
        {instance.name}
      </div>
    );
  }

  return (
    <>
      {/* The ghost node will be rendered at pointer position when dragging. */}
      {isDragging && <DragGhost type={type} />}
      <aside className="w-64 h-screen bg-gray-50 border-l border-gray-200 p-2 flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-2">
          <div className="description mb-2 text-gray-600 text-sm">Drag to create new nodes.</div>
          <SidebarDiv instance={new CustomNodeInstance("", "Custom node", [["input", false]], true, "")} />
          <div className="description mb-2 text-gray-600 text-sm">Browser node types:</div>
          {Array.from(BROWSER_NODE_TYPES).map((nodeType) => (
            <SidebarDiv key={nodeType.name} instance={new DefaultNodeInstance("", nodeType)} />
          ))}
          <div className="description mb-2 text-gray-600 text-sm">Filter node types:</div>
          {Array.from(FILTER_NODE_TYPES).map((nodeType) => (
            <SidebarDiv key={nodeType.name} instance={new DefaultNodeInstance("", nodeType)} />
          ))}
          <div className="description mb-2 text-gray-600 text-sm">Array node types:</div>
          {Array.from(ARRAY_NODE_TYPES).map((nodeType) => (
            <SidebarDiv key={nodeType.name} instance={new DefaultNodeInstance("", nodeType)} />
          ))}
          <div className="description mb-2 text-gray-600 text-sm">Statistics node types:</div>
          {Array.from(STATISTICS_NODE_TYPES).map((nodeType) => (
            <SidebarDiv key={nodeType.name} instance={new DefaultNodeInstance("", nodeType)} />
          ))}
          <div className="description mb-2 text-gray-600 text-sm">Random node types:</div>
          {Array.from(RANDOM_NODE_TYPES).map((nodeType) => (
            <SidebarDiv key={nodeType.name} instance={new DefaultNodeInstance("", nodeType)} />
          ))}
          <div className="description mb-2 text-gray-600 text-sm">String node types:</div>
          {Array.from(STRING_NODE_TYPES).map((nodeType) => (
            <SidebarDiv key={nodeType.name} instance={new DefaultNodeInstance("", nodeType)} />
          ))}
        </div>
      </aside>
    </>
  );
}

interface DragGhostProps {
  type: string | null;
}

// The DragGhost component is used to display a ghost node when dragging a node into the flow.
export function DragGhost({ type }: DragGhostProps) {
  const { position } = useDnDPosition();

  if (!position) return null;

  return (
    <div
      className={`dndnode ghostnode ${type}`}
      style={{
        transform: `translate(${position.x}px, ${position.y}px) translate(-50%, -50%)`,
      }}
    >
      {type && `${type.charAt(0).toUpperCase() + type.slice(1)} Node`}
    </div>
  );
}
