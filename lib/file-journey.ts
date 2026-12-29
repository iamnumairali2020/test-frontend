export type JourneyStageKind = "clean" | "profile" | "classify" | "generic"

export type JourneyStage = {
  id: string
  title: string
  description: string
  time: string
  seconds: number
  rows: string
  columns: string
  share: string
  barClassName: string
  widthClassName: string
  outcome: string
  kind: JourneyStageKind
  operations?: string[]
  quality?: { label: string; score: string; widthClassName: string }[]
  classifications?: { column: string; role: string }[]
}

export const journeySummary = [
  { value: "10", label: "rows read" },
  { value: "1", label: "tables built" },
  { value: "2m 25s", label: "start to finish" },
  { value: "9 of 9", label: "steps complete" },
]

export const journeyTimestamp = "Dec 24, 7:41 PM"

export const journeyStages: JourneyStage[] = [
  {
    id: "upload",
    title: "Upload",
    description: "Received the source file and stored it for processing.",
    time: "8s",
    seconds: 8,
    rows: "10",
    columns: "10",
    share: "6%",
    barClassName: "bg-blue-500",
    widthClassName: "w-[6%]",
    outcome: "The uploaded file was accepted and queued as the bronze source.",
    kind: "generic",
  },
  {
    id: "ingest",
    title: "Ingest",
    description: "Parsed the file into a typed source table.",
    time: "12s",
    seconds: 12,
    rows: "10",
    columns: "10",
    share: "8%",
    barClassName: "bg-sky-500",
    widthClassName: "w-[8%]",
    outcome: "All source rows were read into the original table.",
    kind: "generic",
  },
  {
    id: "clean",
    title: "Clean",
    description: "Standardized types, trimmed blanks, and dropped invalid keys.",
    time: "29s",
    seconds: 29,
    rows: "10",
    columns: "10",
    share: "20%",
    barClassName: "bg-teal-500",
    widthClassName: "w-[20%]",
    outcome: "Every source row was retained after cleaning.",
    kind: "clean",
    operations: [
      "Trimmed whitespace on text columns",
      "Cast event_ts to timestamp",
      "Normalized amount to decimal",
      "Dropped rows with a null user_id",
    ],
  },
  {
    id: "profile",
    title: "Profile",
    description: "Measured completeness, validity, and uniqueness.",
    time: "18s",
    seconds: 18,
    rows: "10",
    columns: "10",
    share: "12%",
    barClassName: "bg-emerald-500",
    widthClassName: "w-[12%]",
    outcome: "The cleaned table passed the quality checks for silver.",
    kind: "profile",
    quality: [
      { label: "Completeness", score: "98%", widthClassName: "w-[98%]" },
      { label: "Validity", score: "94%", widthClassName: "w-[94%]" },
      { label: "Uniqueness", score: "99%", widthClassName: "w-[99%]" },
      { label: "Consistency", score: "91%", widthClassName: "w-[91%]" },
    ],
  },
  {
    id: "classify",
    title: "Classify",
    description: "Labeled columns by role for downstream transforms.",
    time: "16s",
    seconds: 16,
    rows: "10",
    columns: "10",
    share: "11%",
    barClassName: "bg-amber-500",
    widthClassName: "w-[11%]",
    outcome: "Each column was assigned a stable classification.",
    kind: "classify",
    classifications: [
      { column: "event_ts", role: "Timestamp" },
      { column: "user_id", role: "Identifier" },
      { column: "session_id", role: "Identifier" },
      { column: "amount", role: "Metric" },
      { column: "status", role: "Dimension" },
    ],
  },
  {
    id: "validate",
    title: "Validate",
    description: "Checked required fields and accepted value ranges.",
    time: "14s",
    seconds: 14,
    rows: "10",
    columns: "10",
    share: "10%",
    barClassName: "bg-orange-500",
    widthClassName: "w-[10%]",
    outcome: "No blocking validation errors were found.",
    kind: "generic",
  },
  {
    id: "transform",
    title: "Transform",
    description: "Prepared the silver dataset for aggregation.",
    time: "22s",
    seconds: 22,
    rows: "10",
    columns: "10",
    share: "15%",
    barClassName: "bg-violet-500",
    widthClassName: "w-[15%]",
    outcome: "The prepared dataset is ready for gold outputs.",
    kind: "generic",
  },
  {
    id: "aggregate",
    title: "Aggregate",
    description: "Rolled prepared rows into summary and timeseries grains.",
    time: "16s",
    seconds: 16,
    rows: "10",
    columns: "6",
    share: "11%",
    barClassName: "bg-indigo-500",
    widthClassName: "w-[11%]",
    outcome: "Aggregates were computed for both gold outputs.",
    kind: "generic",
  },
  {
    id: "build-tables",
    title: "Build tables",
    description: "Wrote the final gold table for this run.",
    time: "10s",
    seconds: 10,
    rows: "10",
    columns: "6",
    share: "7%",
    barClassName: "bg-zinc-400",
    widthClassName: "w-[7%]",
    outcome: "One gold table was published from this journey.",
    kind: "generic",
  },
]
