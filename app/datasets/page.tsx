import { AppShell } from "@/components/app-shell"
import { DatasetsList } from "@/components/datasets-list"

export default function DatasetsPage() {
  return (
    <AppShell title="Datasets">
      <DatasetsList />
    </AppShell>
  )
}
