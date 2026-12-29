"use client"

import { useMemo, useState } from "react"
import {
  Background,
  BackgroundVariant,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react"
import {
  ChartNoAxesColumn,
  CheckCircle2,
  Sparkles,
  Table2,
  X,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  buildLineageGraph,
  type DatasetNodeData,
  type TransformNodeData,
  type ZoneNodeData,
} from "@/lib/file-lineage"
import { cn } from "@/lib/utils"

import "@xyflow/react/dist/style.css"

type LineageNode = Node<DatasetNodeData | TransformNodeData | ZoneNodeData>

function DatasetNode({ data }: NodeProps<Node<DatasetNodeData>>) {
  const Icon =
    data.icon === "sparkles"
      ? Sparkles
      : data.icon === "chart"
        ? ChartNoAxesColumn
        : Table2

  return (
    <div
      className={cn(
        "w-[220px] rounded-lg border border-zinc-200 bg-white p-3.5 shadow-xs transition-opacity",
        data.active && "border-zinc-900 ring-1 ring-zinc-900",
        data.dimmed && "opacity-40"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!size-1.5 !border-zinc-300 !bg-white"
      />
      <div className="flex items-center gap-1.5">
        <Icon className="size-3.5 h-3.5 w-3.5 text-zinc-500" />
        <span className="text-[11px] font-medium tracking-wider text-zinc-500">
          {data.typeLabel}
        </span>
      </div>
      <p className="mt-1.5 text-sm font-medium text-zinc-900">{data.title}</p>
      <p className="truncate text-[13px] text-zinc-500">{data.subtitle}</p>
      <div className="mt-2 flex items-center justify-between text-[13px] text-zinc-500">
        <span>{data.rows}</span>
        <span>{data.cols}</span>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!size-1.5 !border-zinc-300 !bg-white"
      />
    </div>
  )
}

function TransformNode({ data }: NodeProps<Node<TransformNodeData>>) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-2 shadow-xs transition-opacity",
        data.active && "border-zinc-900 ring-1 ring-zinc-900",
        data.dimmed && "opacity-40"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!size-1.5 !border-zinc-300 !bg-white"
      />
      <CheckCircle2 className="size-3.5 h-3.5 w-3.5 text-emerald-600" />
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-zinc-900">
          {data.title}
          <span className="ml-1 font-normal text-zinc-500">{data.duration}</span>
        </p>
        <p className="text-[11px] text-zinc-500">{data.stage}</p>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!size-1.5 !border-zinc-300 !bg-white"
      />
    </div>
  )
}

function ZoneNode({ data }: NodeProps<Node<ZoneNodeData>>) {
  return (
    <div className="h-full w-full rounded-xl border border-zinc-200/80 bg-zinc-50 p-3">
      <p className="text-[11px] font-medium tracking-wider text-zinc-500">
        {data.label}
      </p>
    </div>
  )
}

const nodeTypes = {
  dataset: DatasetNode,
  transform: TransformNode,
  zone: ZoneNode,
}

export function FileLineageGraph({ filename }: { filename: string }) {
  const graph = useMemo(() => buildLineageGraph(filename), [filename])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const connectedIds = useMemo(() => {
    if (!selectedId) return new Set<string>()

    const ids = new Set<string>([selectedId])
    for (const edge of graph.edges) {
      if (edge.source === selectedId || edge.target === selectedId) {
        ids.add(edge.source)
        ids.add(edge.target)
      }
    }
    return ids
  }, [graph.edges, selectedId])

  const nodes = useMemo<LineageNode[]>(
    () =>
      graph.nodes.map((node) => {
        if (node.data.kind === "zone") return node

        return {
          ...node,
          data: {
            ...node.data,
            active: selectedId === node.id,
            dimmed: Boolean(selectedId) && !connectedIds.has(node.id),
          },
        }
      }),
    [connectedIds, graph.nodes, selectedId]
  )

  const edges = useMemo<Edge[]>(
    () =>
      graph.edges.map((edge) => {
        const connected =
          Boolean(selectedId) &&
          (edge.source === selectedId || edge.target === selectedId)

        return {
          ...edge,
          type: "smoothstep",
          className: connected ? "lineage-edge-active" : "lineage-edge",
        }
      }),
    [graph.edges, selectedId]
  )

  const selectedNode = nodes.find((node) => node.id === selectedId)
  const inspector =
    selectedNode && selectedNode.data.kind !== "zone"
      ? selectedNode.data.inspector
      : null

  return (
    <div className="relative h-[480px] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/40">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.16 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        panOnDrag
        onNodeClick={(_, node) => {
          if (node.data.kind === "zone") return
          setSelectedId(node.id)
        }}
        className="lineage-flow bg-transparent"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={16}
          size={1}
          color="var(--color-zinc-300)"
          className="bg-transparent"
        />
      </ReactFlow>

      {inspector ? (
        <Card className="absolute right-3 bottom-3 z-10 w-[280px] gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-none ring-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-zinc-900">{inspector.stage}</p>
              <Badge
                variant="outline"
                className="mt-1 border-zinc-200 bg-zinc-100 text-zinc-600"
              >
                {inspector.sourceTarget}
              </Badge>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Clear selection"
              className="text-zinc-500 hover:text-zinc-900"
              onClick={() => setSelectedId(null)}
            >
              <X className="size-3.5 h-3.5 w-3.5" />
            </Button>
          </div>
          <p className="text-[13px] text-zinc-500">{inspector.description}</p>
          <p className="text-[13px] text-zinc-600">{inspector.retention}</p>
          <div className="flex flex-wrap gap-1.5">
            {inspector.columns.map((column) => (
              <Badge
                key={column}
                variant="secondary"
                className="bg-zinc-100 text-zinc-600"
              >
                {column}
              </Badge>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  )
}
