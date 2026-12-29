"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  journeyStages,
  journeySummary,
  journeyTimestamp,
  type JourneyStage,
} from "@/lib/file-journey"
import { cn } from "@/lib/utils"

function CompleteStatus() {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Complete
    </span>
  )
}

function StageDetails({ stage }: { stage: JourneyStage }) {
  if (stage.kind === "clean" && stage.operations) {
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-900">Operations</p>
        <ul className="space-y-1.5">
          {stage.operations.map((operation) => (
            <li
              key={operation}
              className="rounded-md border border-zinc-200 px-3 py-2 text-[13px] text-zinc-600"
            >
              {operation}
            </li>
          ))}
        </ul>
      </div>
    )
  }

  if (stage.kind === "profile" && stage.quality) {
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium text-zinc-900">Quality dimensions</p>
        {stage.quality.map((item) => (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs text-zinc-600">
              <span>{item.label}</span>
              <span className="tabular-nums text-zinc-500">{item.score}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100">
              <div className={cn("h-full rounded-full bg-zinc-900", item.widthClassName)} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (stage.kind === "classify" && stage.classifications) {
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium text-zinc-900">Column classification</p>
        <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200">
          {stage.classifications.map((item) => (
            <div
              key={item.column}
              className="flex items-center justify-between px-3 py-2 text-[13px]"
            >
              <span className="font-medium text-zinc-900">{item.column}</span>
              <span className="text-zinc-500">{item.role}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <p className="text-[13px] text-zinc-500">
      This stage finished without extra review items.
    </p>
  )
}

export function FileJourney() {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [hoveredStageId, setHoveredStageId] = useState<string | null>(null)
  const activeStage = journeyStages[activeIndex]

  function openStage(index: number) {
    setActiveIndex(index)
    setOpen(true)
  }

  function cycleStage(direction: -1 | 1) {
    setActiveIndex((current) => {
      const next = current + direction
      if (next < 0) return journeyStages.length - 1
      if (next >= journeyStages.length) return 0
      return next
    })
  }

  return (
    <div>
      <div className="grid grid-cols-4 divide-x divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
        {journeySummary.map((item) => (
          <div key={item.label} className="px-4 py-3">
            <p className="text-lg font-medium text-zinc-900 tabular-nums">
              {item.value}
            </p>
            <p className="text-xs text-zinc-500">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-zinc-900">
              What happened to your file
            </h2>
            <p className="text-xs text-zinc-500">{journeyTimestamp}</p>
          </div>

          <div className="relative space-y-3">
            <div className="absolute top-3 bottom-3 left-3 w-px bg-zinc-200" />
            {journeyStages.map((stage, index) => (
              <div key={stage.id} className="relative flex items-start gap-3">
                <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-white text-xs font-medium text-zinc-700">
                  {index + 1}
                </div>
                <Card
                  className="flex-1 cursor-pointer gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-none ring-0 transition-colors hover:border-zinc-300"
                  onClick={() => openStage(index)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-900">
                        {stage.title}
                      </p>
                      <p className="text-[13px] text-zinc-500">
                        {stage.description}
                      </p>
                    </div>
                    <CompleteStatus />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                    <span>Time {stage.time}</span>
                    <span>Rows {stage.rows}</span>
                    <span>Columns {stage.columns}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-auto w-fit px-0 text-xs text-zinc-600 hover:bg-transparent hover:text-zinc-900"
                    onClick={(event) => {
                      event.stopPropagation()
                      openStage(index)
                    }}
                  >
                    Stage details
                  </Button>
                </Card>
              </div>
            ))}
          </div>
        </div>

        <Card className="sticky top-0 h-fit gap-3 rounded-lg border border-zinc-200 bg-white p-4 shadow-none ring-0 lg:col-span-1">
          <p className="text-sm font-medium text-zinc-900">Where the time went</p>
          <div className="flex h-2 gap-px overflow-hidden rounded-full">
            {journeyStages.map((stage) => (
              <div
                key={stage.id}
                className={cn(
                  "h-full transition-opacity",
                  stage.barClassName,
                  stage.widthClassName,
                  hoveredStageId && hoveredStageId !== stage.id && "opacity-30"
                )}
              />
            ))}
          </div>
          <div className="space-y-2">
            {journeyStages.map((stage) => (
              <div
                key={stage.id}
                className="flex items-center justify-between gap-3 text-xs"
                onMouseEnter={() => setHoveredStageId(stage.id)}
                onMouseLeave={() => setHoveredStageId(null)}
              >
                <span className="inline-flex items-center gap-2 text-zinc-700">
                  <span
                    className={cn("h-2 w-2 shrink-0 rounded-full", stage.barClassName)}
                  />
                  {stage.title}
                </span>
                <span className="tabular-nums text-zinc-500">
                  {stage.time} · {stage.share}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="gap-0 overflow-y-auto border-l border-zinc-200 shadow-none data-[side=right]:w-full data-[side=right]:sm:max-w-md"
        >
          <SheetHeader className="gap-3 border-b border-zinc-200">
            <div className="flex items-center justify-between gap-3 pr-12">
              <p className="text-[11px] tracking-wider text-zinc-500 uppercase">
                Stage {activeIndex + 1} of 9
              </p>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Previous stage"
                  className="text-zinc-500 hover:text-zinc-900"
                  onClick={() => cycleStage(-1)}
                >
                  <ChevronLeft className="size-3.5 h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Next stage"
                  className="text-zinc-500 hover:text-zinc-900"
                  onClick={() => cycleStage(1)}
                >
                  <ChevronRight className="size-3.5 h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <SheetTitle className="text-lg font-medium text-zinc-900">
              {activeStage.title}
            </SheetTitle>
            <SheetDescription className="sr-only">
              {activeStage.description}
            </SheetDescription>
            <CompleteStatus />
          </SheetHeader>

          <div className="space-y-4 p-4">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-xs text-zinc-500">Outcome</p>
              <p className="mt-1 text-sm text-zinc-900">{activeStage.outcome}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-zinc-500">Duration</p>
                <p className="text-sm font-medium text-zinc-900 tabular-nums">
                  {activeStage.time}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Share of run</p>
                <p className="text-sm font-medium text-zinc-900 tabular-nums">
                  {activeStage.share}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Rows/Columns</p>
                <p className="text-sm font-medium text-zinc-900 tabular-nums">
                  {activeStage.rows}/{activeStage.columns}
                </p>
              </div>
            </div>

            <StageDetails stage={activeStage} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
