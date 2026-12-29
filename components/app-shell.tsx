"use client"

import { useState, type ReactNode } from "react"
import { Check, ChevronsUpDown, Plus } from "lucide-react"

import { AppSidebar } from "@/components/app-sidebar"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const ALL_PROJECTS = "All Projects"

const projects = ["Website", "API", "Dashboard", "Docs"]

type AppShellProps = {
  title: string
  action?: ReactNode
  children?: ReactNode
  contentClassName?: string
}

function ProjectSwitcher() {
  const [open, setOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState(ALL_PROJECTS)

  function selectProject(project: string) {
    setSelectedProject(project)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            className="flex h-8 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-zinc-900 hover:bg-zinc-100"
          />
        }
      >
        {selectedProject}
        <ChevronsUpDown className="size-3.5 w-3.5 h-3.5 text-zinc-400" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[220px] border border-zinc-200 p-0 shadow-sm"
      >
        <Command>
          <CommandInput placeholder="Find project..." />
          <CommandList>
            <CommandEmpty className="text-zinc-500">No project found.</CommandEmpty>
            <CommandGroup>
              {[ALL_PROJECTS, ...projects].map((project) => {
                const selected = selectedProject === project

                return (
                  <CommandItem
                    key={project}
                    value={project}
                    data-checked={selected}
                    onSelect={() => selectProject(project)}
                    className={cn(
                      "text-zinc-500 [&>svg:last-child]:hidden",
                      selected && "font-medium text-zinc-900"
                    )}
                  >
                    <span>{project}</span>
                    {selected ? (
                      <Check className="ml-auto size-3.5 w-3.5 h-3.5 text-zinc-900" />
                    ) : null}
                  </CommandItem>
                )
              })}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup>
              <CommandItem
                value="Create project"
                onSelect={() => setOpen(false)}
                className="text-zinc-500 [&>svg:last-child]:hidden"
              >
                <Plus className="size-3.5 w-3.5 h-3.5 text-zinc-500" />
                Create project
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export function AppShell({
  title,
  action,
  children,
  contentClassName,
}: AppShellProps) {
  return (
    <TooltipProvider>
      <SidebarProvider className="h-svh overflow-hidden">
        <AppSidebar />
        <SidebarInset className="overflow-hidden">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger />
            <h1 className="sr-only">{title}</h1>
            <ProjectSwitcher />
            <div className="ml-auto">
              {action ?? (
                <Button
                  size="sm"
                  className="h-8 text-[13px] bg-zinc-900 text-white hover:bg-zinc-800"
                >
                  New
                </Button>
              )}
            </div>
          </header>
          <div className={cn("flex-1 overflow-y-auto p-6", contentClassName)}>
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
