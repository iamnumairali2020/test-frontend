import { Suspense } from "react"

import { AppShell } from "@/components/app-shell"
import { FileLineageView } from "@/components/file-lineage-view"
import { getFileRecord, mockFiles } from "@/lib/file-lineage"

export async function generateStaticParams() {
  return mockFiles.map((file) => ({ id: file.id }))
}

export default function FileLineagePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <AppShell title="Files">
      <div className="mx-auto w-full max-w-5xl">
        <Suspense
          fallback={
            <p className="text-sm text-zinc-500">Loading lineage...</p>
          }
        >
          <FileLineageContent params={params} />
        </Suspense>
      </div>
    </AppShell>
  )
}

async function FileLineageContent({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const file = getFileRecord(id)

  return <FileLineageView filename={file.name} />
}
