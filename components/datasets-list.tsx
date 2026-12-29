"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type DatasetStatus = "Ready" | "Processing" | "Failed"
type DatasetStage = "Gold" | "Silver" | "Bronze"
type DatasetType = "CSV" | "PDF" | "ZIP" | "XLSX" | "JSON"

type Dataset = {
  id: string
  name: string
  fromRows: string
  toRows: string
  outputs: string
  status: DatasetStatus
  duration: string
  stage: DatasetStage
  type: DatasetType
  size: string
  date: string
}

const datasets: Dataset[] = [
  {
    id: "test-insights-csv",
    name: "test_insights.csv",
    fromRows: "1,999",
    toRows: "181 rows",
    outputs: "2 outputs",
    status: "Ready",
    duration: "43s",
    stage: "Gold",
    type: "CSV",
    size: "516KB",
    date: "Dec 24",
  },
  {
    id: "sales-events-csv",
    name: "sales_events.csv",
    fromRows: "8,420",
    toRows: "612 rows",
    outputs: "2 outputs",
    status: "Processing",
    duration: "18s",
    stage: "Silver",
    type: "CSV",
    size: "1.2MB",
    date: "Dec 24",
  },
  {
    id: "document-pdf",
    name: "document.pdf",
    fromRows: "1,999",
    toRows: "181 rows",
    outputs: "2 outputs",
    status: "Ready",
    duration: "43s",
    stage: "Gold",
    type: "PDF",
    size: "516KB",
    date: "Dec 23",
  },
  {
    id: "conclusion-xlsx",
    name: "conclusion.xlsx",
    fromRows: "2,140",
    toRows: "196 rows",
    outputs: "2 outputs",
    status: "Ready",
    duration: "39s",
    stage: "Gold",
    type: "XLSX",
    size: "344KB",
    date: "Dec 22",
  },
  {
    id: "intro-zip",
    name: "intro.zip",
    fromRows: "640",
    toRows: "0 rows",
    outputs: "0 outputs",
    status: "Failed",
    duration: "12s",
    stage: "Bronze",
    type: "ZIP",
    size: "246KB",
    date: "Dec 21",
  },
  {
    id: "package-json",
    name: "package.json",
    fromRows: "1,999",
    toRows: "181 rows",
    outputs: "2 outputs",
    status: "Ready",
    duration: "41s",
    stage: "Silver",
    type: "JSON",
    size: "1KB",
    date: "Dec 20",
  },
]

const statusDot: Record<DatasetStatus, string> = {
  Ready: "bg-emerald-500",
  Processing: "bg-amber-500",
  Failed: "bg-red-500",
}

const statusOptions = ["All", "Ready", "Processing", "Failed"] as const
const stageOptions = ["All", "Gold", "Silver", "Bronze"] as const
const typeOptions = ["All", "CSV", "PDF", "XLSX", "ZIP", "JSON"] as const

function FilterDropdown<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly T[]
  onChange: (value: T) => void
}) {
  const active = value !== "All"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          />
        }
      >
        {active ? `${label}: ${value}` : label}
        <ChevronDown className="size-3.5 h-3.5 w-3.5 text-zinc-400" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-36">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => onChange(next as T)}
        >
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option}
              value={option}
              closeOnClick
              className="text-[13px] text-zinc-600"
            >
              {option}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function DatasetsList() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<(typeof statusOptions)[number]>("All")
  const [stage, setStage] = useState<(typeof stageOptions)[number]>("All")
  const [type, setType] = useState<(typeof typeOptions)[number]>("All")
  const filtersActive = status !== "All" || stage !== "All" || type !== "All"

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()

    return datasets.filter((dataset) => {
      if (status !== "All" && dataset.status !== status) return false
      if (stage !== "All" && dataset.stage !== stage) return false
      if (type !== "All" && dataset.type !== type) return false
      if (needle && !dataset.name.toLowerCase().includes(needle)) return false
      return true
    })
  }, [query, stage, status, type])

  function resetFilters() {
    setStatus("All")
    setStage("All")
    setType("All")
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <h1 className="text-lg font-medium text-zinc-900">Datasets</h1>

      <div className="flex flex-wrap items-center gap-2">
        <FilterDropdown
          label="Status"
          value={status}
          options={statusOptions}
          onChange={setStatus}
        />
        <FilterDropdown
          label="Stage"
          value={stage}
          options={stageOptions}
          onChange={setStage}
        />
        <FilterDropdown
          label="Type"
          value={type}
          options={typeOptions}
          onChange={setType}
        />
        {filtersActive ? (
          <Button
            type="button"
            variant="ghost"
            className="h-8 px-2 text-xs text-zinc-500 hover:text-zinc-900"
            onClick={resetFilters}
          >
            Reset
          </Button>
        ) : null}
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search datasets..."
          className="ml-auto h-8 w-56 text-xs"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white divide-y divide-zinc-200">
        {visible.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-zinc-500">No datasets match these filters.</p>
        ) : (
          visible.map((dataset) => (
            <Link
              key={dataset.id}
              href={`/files/${dataset.id}`}
              className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-zinc-50"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <FileSpreadsheet className="size-4 h-4 w-4 shrink-0 text-zinc-400" />
                <span className="truncate text-[13px] font-medium text-zinc-900">
                  {dataset.name}
                </span>
                <span className="inline-flex min-w-0 items-center truncate text-[13px] text-zinc-500 max-sm:hidden">
                  {dataset.fromRows}
                  <ArrowRight className="mx-1 inline h-3 w-3 text-zinc-400" />
                  {dataset.toRows} · {dataset.outputs}
                </span>
              </div>

              <div className="flex w-28 shrink-0 items-center gap-1.5 text-[13px] text-zinc-700 max-sm:w-auto">
                <span
                  className={cn("h-2 w-2 rounded-full", statusDot[dataset.status])}
                />
                <span className="max-sm:hidden">{dataset.status}</span>
                <span className="text-zinc-500 max-sm:hidden">{dataset.duration}</span>
              </div>

              <div className="w-20 shrink-0 max-sm:hidden">
                <Badge
                  variant="outline"
                  className="border-zinc-200 text-[11px] font-normal text-zinc-600"
                >
                  {dataset.stage}
                </Badge>
              </div>

              <div className="w-24 shrink-0 font-mono text-xs text-zinc-500 max-sm:hidden">
                {dataset.type} · {dataset.size}
              </div>

              <div className="flex w-20 shrink-0 items-center justify-end gap-2 text-xs text-zinc-500 max-sm:w-auto">
                <span className="max-sm:hidden">{dataset.date}</span>
                <ChevronRight className="size-3.5 h-3.5 w-3.5 text-zinc-400" />
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
