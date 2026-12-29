import { AppShell } from "@/components/app-shell"
import { Pattern } from "@/components/examples/c-file-upload-6"

export default function AddDataPage() {
  return (
    <AppShell title="Add Data">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <Pattern />
      </div>
    </AppShell>
  )
}
