"use client"

import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { FileJourney } from "@/components/file-journey"
import { FileLineageGraph } from "@/components/file-lineage-graph"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const summaryCards = [
  {
    label: "Original records",
    value: "1,999",
    hint: "From uploaded source",
  },
  {
    label: "Processing time",
    value: "43s",
    hint: "Start to finish",
  },
  {
    label: "Final output",
    value: "181 rows",
    hint: "Summary and Timeseries",
  },
]

export function FileLineageView({ filename }: { filename: string }) {
  return (
    <Tabs defaultValue="lineage" className="gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/datasets"
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900"
          >
            <ChevronLeft className="size-3.5 h-3.5 w-3.5" />
            Datasets
          </Link>
          <h1 className="text-lg font-medium text-zinc-900">{filename}</h1>
          <p className="inline-flex items-center text-sm text-zinc-500">
            Bronze
            <ChevronRight className="mx-1 inline h-3 w-3 text-zinc-400" />
            Silver
            <ChevronRight className="mx-1 inline h-3 w-3 text-zinc-400" />
            Gold transformation lineage
          </p>
        </div>
        <TabsList>
          <TabsTrigger value="lineage">Lineage</TabsTrigger>
          <TabsTrigger value="journey">Journey</TabsTrigger>
          <TabsTrigger value="outputs">Output Tables</TabsTrigger>
          <TabsTrigger value="chat">Chat</TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="lineage" className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {summaryCards.map((card) => (
            <Card
              key={card.label}
              className="gap-1 rounded-lg border border-zinc-200 bg-white p-4 shadow-none ring-0"
            >
              <p className="text-[13px] text-zinc-500">{card.label}</p>
              <p className="text-lg font-medium text-zinc-900">{card.value}</p>
              <p className="text-[13px] text-zinc-500">{card.hint}</p>
            </Card>
          ))}
        </div>
        <FileLineageGraph filename={filename} />
      </TabsContent>

      <TabsContent value="journey">
        <FileJourney />
      </TabsContent>

      <TabsContent value="outputs">
        <div className="rounded-lg border border-zinc-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="h-9 text-[13px] font-medium text-zinc-500">
                  Table
                </TableHead>
                <TableHead className="h-9 text-[13px] font-medium text-zinc-500">
                  Schema
                </TableHead>
                <TableHead className="h-9 text-[13px] font-medium text-zinc-500">
                  Rows
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="py-2.5 text-sm font-medium text-zinc-900">
                  Summary
                </TableCell>
                <TableCell className="py-2.5 text-[13px] text-zinc-500">
                  gold.summary
                </TableCell>
                <TableCell className="py-2.5 text-[13px] text-zinc-500">
                  181
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="py-2.5 text-sm font-medium text-zinc-900">
                  Timeseries
                </TableCell>
                <TableCell className="py-2.5 text-[13px] text-zinc-500">
                  gold.timeseries
                </TableCell>
                <TableCell className="py-2.5 text-[13px] text-zinc-500">
                  181
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      <TabsContent value="chat">
        <Card className="rounded-lg border border-zinc-200 bg-white p-4 shadow-none ring-0">
          <p className="text-sm text-zinc-500">
            Ask a question about this file after the lineage is ready.
          </p>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
