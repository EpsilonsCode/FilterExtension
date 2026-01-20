import { useCallback, useEffect, useState } from "react";
import {
  Background,
  Connection,
  Controls,
  Edge,
  OnNodesChange,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  applyNodeChanges,
  useEdgesState,
  useNodesState,
  useReactFlow,
  getOutgoers,
  ReactFlowJsonObject,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import { Sidebar } from "./Sidebar";
import { DnDProvider } from "./useDnD";
import { ModelNode } from "./ModelNode";
import { NodeInstance, DefaultNodeInstance } from "@src/lib/model/nodes/NodeInstance";
import { FilterModelType, ModelNodeType, ReactFlowInstanceType } from "@src/lib/model/FilterModel";
import { UpdateUserScriptMessage } from "@src/lib/Message";
import * as Storage from "@src/lib/StorageHandler";
import browser from "webextension-polyfill";
import Filter from "@src/lib/model/Filter";

import { mapToFullJS } from "@src/lib/model/nodes/NodeCompiler";
import { MATCHES, WORLD_ID } from "@src/lib/Constants";
import { CLOSE, GET_FILTER_WEBSITES, SET_FILTER_DATA } from "@src/lib/model/nodes/NodeList";

function BackButton() {
  const goBack = () => {
    window.history.back();
  };
  return (
    <button
      onClick={goBack}
      className="absolute top-4 left-4 z-10 px-3 py-1 rounded-md bg-gray-200 hover:bg-gray-300 text-sm shadow"
    >
      ⬅ Back
    </button>
  );
}

export function getNodeInstancesFromReactFlow(
  rfInstance: ReactFlowJsonObject<ModelNodeType, Edge>
): Map<string, NodeInstance> {
  const nodeInstances: Map<string, NodeInstance> = new Map();
  for (const node of rfInstance.nodes) {
    nodeInstances.set(node.id, structuredClone(node.data.nodeInstance));
  }
  for (const edge of rfInstance.edges) {
    if (edge.targetHandle) {
      const [before, after] = edge.targetHandle?.split(/-(?=[^-]*$)/);
      if (after === "false") {
        nodeInstances.get(edge.target)?.input_nodes.set(before, edge.source);
      } else if (after === "true") {
        if (!nodeInstances.get(edge.target)?.input_nodes_serial.get(before))
          nodeInstances.get(edge.target)?.input_nodes_serial.set(before, []);
        nodeInstances.get(edge.target)?.input_nodes_serial.get(before)?.push(edge.source);
      }
    }
  }
  return nodeInstances;
}

const nodeTypes = {
  modelNode: ModelNode,
};

function Flow() {
  const [nodes, setNodes] = useNodesState<ModelNodeType>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  const [rfInstance, setRfInstance] = useState<ReactFlowInstanceType | null>(null);
  const [filter, setFilter] = useState<Filter | undefined>(undefined);

  const { setViewport } = useReactFlow();

  const filterId = new URLSearchParams(window.location.search).get("filter");
  const modelType = new URLSearchParams(window.location.search).get("type");

  useEffect(() => {
    async function fetchFilter(id: string) {
      const result = await Storage.getFilterFromDatabase(id);
      setFilter(result);
      if (result) {
        const filterModel = getModel(result);
        if (filterModel?.reactFlowInstance) {
          const flow = filterModel.reactFlowInstance;
          const { x, y, zoom } = flow.viewport;
          setNodes(flow.nodes || []);
          setEdges(flow.edges || []);
          setViewport({ x, y, zoom });
        } else {
          const initialNodes = getInitialNodes();
          setNodes(initialNodes);
        }
      }
    }

    if (filterId) {
      fetchFilter(filterId);
    }
  }, [filterId]);

  useEffect(() => {
    if (!filter) return;
    if (!rfInstance) return;
    const updatedFilter = { ...filter };

    const model = getModel(updatedFilter);
    if (model && filterId) {
      model.reactFlowInstance = rfInstance.toObject();
      Storage.updateFilterInDatabase(updatedFilter);
      if (modelType === FilterModelType.ON_LOAD_WEBSITE) {
        const userScript: browser.UserScripts.RegisteredUserScript = {
          id: filterId,
          js: [
            {
              code: mapToFullJS(
                filterId,
                getNodeInstancesFromReactFlow(rfInstance.toObject()),
                FilterModelType.ON_LOAD_WEBSITE,
                filter.filterOptions.enabled
              ),
            },
          ],
          worldId: WORLD_ID,
          matches: [filter.filterOptions.matches],
        };
        browser.runtime.sendMessage({
          type: "updateUserScript",
          script: userScript,
        } as UpdateUserScriptMessage);
      }
    }
  }, [nodes, edges, rfInstance]);

  const isValidConnection = useCallback(
    (connection: { target: string; source: string }) => {
      if (!rfInstance) return false;

      const nodes = rfInstance.getNodes();
      const edges = rfInstance.getEdges();

      const target = nodes.find((node) => node.id === connection.target);
      if (!target) return false;

      const hasCycle = (
        node: {
          id: any;
          type?: "modelNode";
          data?: { nodeInstance: NodeInstance };
          position?: { x: number; y: number };
        },
        visited = new Set()
      ) => {
        if (visited.has(node.id)) return false;
        visited.add(node.id);

        const outgoers = getOutgoers(node, nodes, edges);
        for (const out of outgoers) {
          if (out.id === connection.source) return true;
          if (hasCycle(out as any, visited)) return true;
        }
        return false;
      };

      if (target.id === connection.source) return false; // self-loop
      return !hasCycle(target);
    },
    [rfInstance]
  );

  const onNodesChange: OnNodesChange<ModelNodeType> = useCallback(
    (changes) => {
      const filteredChanges = changes.filter((change) => {
        if (change.type === "remove") {
          const node = nodes.find((n) => n.data.nodeInstance.id === change.id);
          if (node?.data?.nodeInstance?.undeletable) {
            console.log(`Skipped deleting undeletable node: ${node.id}`);
            return false;
          }
        }
        return true;
      });

      setNodes((nds) => applyNodeChanges(filteredChanges, nds));
    },
    [nodes, setNodes]
  );

  const isTargetSingleConnection = (edges: Edge[], targetId: string, targetNodeId: string) => {
    return edges.filter((e) => e.target === targetNodeId && e.targetHandle === targetId).length === 0;
  };

  const onConnect = useCallback(
    (params: Connection) => {
      const { target, targetHandle } = params;
      if (!target || !targetHandle) return;

      const isMulti = targetHandle.endsWith("true");

      if (!isMulti) {
        if (!isTargetSingleConnection(edges, targetHandle, target)) {
          console.log("This handle allows only one connection!");
          return;
        }
      }

      setEdges((eds) => addEdge(params, eds));
    },
    [edges]
  );

  const onNodeDoubleClick = useCallback((event: { stopPropagation: () => void }, node: ModelNodeType) => {
    event.stopPropagation(); // optional — prevents triggering parent handlers

    const url = new URL(browser.runtime.getURL("src/pages/node_popup/index.html"));
    if (filterId) url.searchParams.set("filter", filterId);
    if (modelType) url.searchParams.set("type", modelType);
    if (node.id) url.searchParams.set("node", node.id);
    browser.tabs.update({
      url: url.toString(),
    });
  }, []);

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

  function getInitialNodes(): ModelNodeType[] {
    let initialNodes: ModelNodeType[] = [];

    switch (modelType) {
      case FilterModelType.ON_LOAD_WEBSITE:
        initialNodes = [];
        break;
      case FilterModelType.ON_TRAIN:
        initialNodes = [];
        break;
      case FilterModelType.ON_ADD_TO_FILTER:
        initialNodes = [];
        break;
      case FilterModelType.ON_IMAGE:
        initialNodes = [];
        break;
    }
    return initialNodes;
  }

  if (!filterId) {
    return <div>No filter ID provided</div>;
  }

  if (!filter) {
    return <div>Loading filter...</div>;
  }

  return (
    <div className="dndflow flex h-screen">
      <div className="flex-1 relative">
        <BackButton />
        <div className="reactflow-wrapper w-full h-full">
          <ReactFlow
            nodeTypes={nodeTypes}
            proOptions={{ hideAttribution: true }}
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setRfInstance}
            isValidConnection={isValidConnection}
            onNodeDoubleClick={onNodeDoubleClick}
            fitView
          >
            <Controls />
            <Background />
          </ReactFlow>
        </div>
      </div>

      <Sidebar />
    </div>
  );
}

export default function FlowProvider() {
  return (
    <ReactFlowProvider>
      <DnDProvider>
        <Flow />
      </DnDProvider>
    </ReactFlowProvider>
  );
}
