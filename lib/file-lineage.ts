export type MockFile = {
  id: string
  name: string
}

export const mockFiles: MockFile[] = [
  { id: "document-pdf", name: "document.pdf" },
  { id: "intro-zip", name: "intro.zip" },
  { id: "conclusion-xlsx", name: "conclusion.xlsx" },
  { id: "package-json", name: "package.json" },
  { id: "test-insights-csv", name: "test_insights.csv" },
  { id: "sales-events-csv", name: "sales_events.csv" },
]

export function fileIdFromName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function getFileRecord(id: string): MockFile {
  return (
    mockFiles.find((file) => file.id === id) ?? {
      id,
      name: id.replace(/-/g, "."),
    }
  )
}

export type LineageInspector = {
  stage: string
  sourceTarget: string
  description: string
  retention: string
  columns: string[]
}

export type DatasetNodeData = {
  kind: "dataset"
  typeLabel: string
  title: string
  subtitle: string
  rows: string
  cols: string
  icon: "table" | "sparkles" | "chart"
  inspector: LineageInspector
  dimmed?: boolean
  active?: boolean
}

export type TransformNodeData = {
  kind: "transform"
  title: string
  duration: string
  stage: string
  inspector: LineageInspector
  dimmed?: boolean
  active?: boolean
}

export type ZoneNodeData = {
  kind: "zone"
  label: string
}

export function buildLineageGraph(filename: string) {
  const nodes = [
    {
      id: "zone-your-data",
      type: "zone",
      position: { x: 0, y: 0 },
      data: { kind: "zone", label: "YOUR DATA" } satisfies ZoneNodeData,
      draggable: false,
      selectable: false,
      connectable: false,
      style: { width: 260, height: 420 },
    },
    {
      id: "zone-cleaned",
      type: "zone",
      position: { x: 430, y: 0 },
      data: { kind: "zone", label: "CLEANED DATA" } satisfies ZoneNodeData,
      draggable: false,
      selectable: false,
      connectable: false,
      style: { width: 260, height: 420 },
    },
    {
      id: "zone-final",
      type: "zone",
      position: { x: 900, y: 0 },
      data: { kind: "zone", label: "FINAL OUTPUTS" } satisfies ZoneNodeData,
      draggable: false,
      selectable: false,
      connectable: false,
      style: { width: 260, height: 420 },
    },
    {
      id: "source",
      type: "dataset",
      parentId: "zone-your-data",
      extent: "parent" as const,
      position: { x: 20, y: 150 },
      data: {
        kind: "dataset",
        typeLabel: "SOURCE TABLE",
        title: "Original table",
        subtitle: filename,
        rows: "1,999 rows",
        cols: "10 cols",
        icon: "table",
        inspector: {
          stage: "Bronze",
          sourceTarget: "Upload → Original table",
          description: "Landed the uploaded source file as the bronze table.",
          retention: "1,999 → 1,999, 100% retained",
          columns: ["event_ts", "user_id", "session_id", "amount"],
        },
      } satisfies DatasetNodeData,
    },
    {
      id: "clean",
      type: "transform",
      position: { x: 292, y: 186 },
      data: {
        kind: "transform",
        title: "Clean",
        duration: "29s",
        stage: "Bronze → Silver",
        inspector: {
          stage: "Clean",
          sourceTarget: "Bronze → Silver",
          description: "Standardized types, dropped null keys, and trimmed invalid rows.",
          retention: "1,999 → 1,999, 100% retained",
          columns: ["event_ts", "amount", "status"],
        },
      } satisfies TransformNodeData,
    },
    {
      id: "prepared",
      type: "dataset",
      parentId: "zone-cleaned",
      extent: "parent" as const,
      position: { x: 20, y: 150 },
      data: {
        kind: "dataset",
        typeLabel: "PREPARED DATASET",
        title: "Test Insights",
        subtitle: "silver.test_insights",
        rows: "1,999 rows",
        cols: "10 cols",
        icon: "sparkles",
        inspector: {
          stage: "Silver",
          sourceTarget: "Original table → Test Insights",
          description: "Wrote the cleaned records into the prepared silver dataset.",
          retention: "1,999 → 1,999, 100% retained",
          columns: ["event_ts", "user_id", "amount", "status"],
        },
      } satisfies DatasetNodeData,
    },
    {
      id: "aggregate-summary",
      type: "transform",
      position: { x: 712, y: 118 },
      data: {
        kind: "transform",
        title: "Aggregate",
        duration: "14s",
        stage: "Summary",
        inspector: {
          stage: "Aggregate",
          sourceTarget: "Silver → Summary",
          description: "Rolled prepared rows into the gold summary table.",
          retention: "1,999 → 181, 9% retained",
          columns: ["metric", "value", "period"],
        },
      } satisfies TransformNodeData,
    },
    {
      id: "aggregate-timeseries",
      type: "transform",
      position: { x: 712, y: 248 },
      data: {
        kind: "transform",
        title: "Aggregate",
        duration: "14s",
        stage: "Timeseries",
        inspector: {
          stage: "Aggregate",
          sourceTarget: "Silver → Timeseries",
          description: "Bucketed prepared rows into the gold timeseries table.",
          retention: "1,999 → 181, 9% retained",
          columns: ["bucket_ts", "metric", "value"],
        },
      } satisfies TransformNodeData,
    },
    {
      id: "summary",
      type: "dataset",
      parentId: "zone-final",
      extent: "parent" as const,
      position: { x: 20, y: 72 },
      data: {
        kind: "dataset",
        typeLabel: "FINAL OUTPUT",
        title: "Summary",
        subtitle: "gold.summary",
        rows: "181 rows",
        cols: "6 cols",
        icon: "chart",
        inspector: {
          stage: "Gold",
          sourceTarget: "Test Insights → Summary",
          description: "Published the summary output for downstream reporting.",
          retention: "1,999 → 181, 9% retained",
          columns: ["metric", "value", "period"],
        },
      } satisfies DatasetNodeData,
    },
    {
      id: "timeseries",
      type: "dataset",
      parentId: "zone-final",
      extent: "parent" as const,
      position: { x: 20, y: 230 },
      data: {
        kind: "dataset",
        typeLabel: "FINAL OUTPUT",
        title: "Timeseries",
        subtitle: "gold.timeseries",
        rows: "181 rows",
        cols: "5 cols",
        icon: "chart",
        inspector: {
          stage: "Gold",
          sourceTarget: "Test Insights → Timeseries",
          description: "Published the timeseries output for trend analysis.",
          retention: "1,999 → 181, 9% retained",
          columns: ["bucket_ts", "metric", "value"],
        },
      } satisfies DatasetNodeData,
    },
  ]

  const edges = [
    { id: "e-source-clean", source: "source", target: "clean" },
    { id: "e-clean-prepared", source: "clean", target: "prepared" },
    { id: "e-prepared-summary-agg", source: "prepared", target: "aggregate-summary" },
    { id: "e-prepared-series-agg", source: "prepared", target: "aggregate-timeseries" },
    { id: "e-summary-agg-summary", source: "aggregate-summary", target: "summary" },
    { id: "e-series-agg-series", source: "aggregate-timeseries", target: "timeseries" },
  ]

  return { nodes, edges }
}
