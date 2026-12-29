"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  formatBytes,
  useFileUpload,
  type FileMetadata,
  type FileWithPreview,
} from "@/hooks/use-file-upload"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ImageIcon, VideoIcon, HeadphonesIcon, FileTextIcon, FileSpreadsheetIcon, FileArchiveIcon, UploadIcon, CloudUploadIcon, Trash2Icon, DownloadIcon, RefreshCwIcon, CircleAlertIcon } from "lucide-react"
import { fileIdFromName } from "@/lib/file-lineage"

interface FileUploadItem extends FileWithPreview {
  progress: number
  status: "queued" | "uploading" | "completed" | "error"
  error?: string
}

interface TableUploadProps {
  maxFiles?: number
  maxSize?: number
  accept?: string
  multiple?: boolean
  className?: string
  onFilesChange?: (files: FileWithPreview[]) => void
  simulateUpload?: boolean
}

export function Pattern({
  maxFiles = 10,
  maxSize = 50 * 1024 * 1024, // 50MB
  accept = "*",
  multiple = true,
  className,
  onFilesChange,
  simulateUpload = true,
}: TableUploadProps) {
  // Create default files using FileMetadata type
  const defaultFiles: FileMetadata[] = [
    {
      id: "document-pdf",
      name: "document.pdf",
      size: 529254,
      type: "application/pdf",
      url: "/media/files/document.pdf",
    },
    {
      id: "intro-zip",
      name: "intro.zip",
      size: 252846,
      type: "application/zip",
      url: "/media/files/intro.zip",
    },
    {
      id: "conclusion-xlsx",
      name: "conclusion.xlsx",
      size: 353126,
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      url: "/media/files/conclusion.xlsx",
    },
    {
      id: "package-json",
      name: "package.json",
      size: 697,
      type: "application/json",
      url: "/media/files/package.json",
    },
  ]

  // Convert default files to FileUploadItem format
  const defaultUploadFiles: FileUploadItem[] = defaultFiles.map((file) => ({
    id: file.id,
    file: {
      name: file.name,
      size: file.size,
      type: file.type,
    } as File,
    preview: file.url,
    progress: 100,
    status: "completed" as const,
  }))

  const router = useRouter()
  const [uploadFiles, setUploadFiles] =
    useState<FileUploadItem[]>(defaultUploadFiles)

  const [
    { isDragging, errors },
    {
      removeFile,
      clearFiles,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      getInputProps,
    },
  ] = useFileUpload({
    maxFiles,
    maxSize,
    accept,
    multiple,
    initialFiles: defaultFiles,
    onFilesChange: (newFiles) => {
      // Convert to upload items when files change, preserving existing status
      const newUploadFiles = newFiles.map((file) => {
        // Check if this file already exists in uploadFiles
        const existingFile = uploadFiles.find(
          (existing) => existing.id === file.id
        )

        if (existingFile) {
          // Preserve existing file status and progress
          return {
            ...existingFile,
            ...file, // Update any changed properties from the file
          }
        } else {
          // New file - queue for processing
          return {
            ...file,
            progress: 0,
            status: "queued" as const,
          }
        }
      })
      setUploadFiles(newUploadFiles)
      onFilesChange?.(newFiles)
    },
  })

  // Simulate upload progress
  useEffect(() => {
    if (!simulateUpload) return

    const interval = setInterval(() => {
      setUploadFiles((prev) =>
        prev.map((file) => {
          if (file.status !== "uploading") return file

          const increment = Math.random() * 15 + 5 // 5-20% increment
          const newProgress = Math.min(file.progress + increment, 100)

          if (newProgress >= 100) {
            // Randomly decide if upload succeeds or fails
            const shouldFail = Math.random() < 0.1 // 10% chance to fail
            return {
              ...file,
              progress: 100,
              status: shouldFail ? ("error" as const) : ("completed" as const),
              error: shouldFail
                ? "Upload failed. Please try again."
                : undefined,
            }
          }

          return { ...file, progress: newProgress }
        })
      )
    }, 500)

    return () => clearInterval(interval)
  }, [simulateUpload])

  const removeUploadFile = (fileId: string) => {
    setUploadFiles((prev) => prev.filter((file) => file.id !== fileId))
    removeFile(fileId)
  }

  const retryUpload = (fileId: string) => {
    setUploadFiles((prev) =>
      prev.map((file) =>
        file.id === fileId
          ? {
              ...file,
              progress: 0,
              status: "queued" as const,
              error: undefined,
            }
          : file
      )
    )
  }

  const processQueuedFiles = () => {
    setUploadFiles((prev) =>
      prev.map((file) =>
        file.status === "queued"
          ? {
              ...file,
              progress: 0,
              status: "uploading" as const,
              error: undefined,
            }
          : file
      )
    )
  }

  const getStatusDisplay = (fileItem: FileUploadItem) => {
    if (fileItem.status === "error") {
      return { label: "Error", dotClassName: "bg-zinc-900" }
    }
    if (fileItem.status === "completed") {
      return { label: "Done", dotClassName: "bg-zinc-900" }
    }
    if (fileItem.status === "uploading") {
      return { label: "Processing", dotClassName: "bg-zinc-500" }
    }
    return { label: "Queued", dotClassName: "bg-zinc-300" }
  }

  const getFileIcon = (file: File | FileMetadata) => {
    const type = file instanceof File ? file.type : file.type
    if (type.startsWith("image/"))
      return (
        <ImageIcon className="size-4 w-4 h-4 text-zinc-500" />
      )
    if (type.startsWith("video/"))
      return (
        <VideoIcon className="size-4 w-4 h-4 text-zinc-500" />
      )
    if (type.startsWith("audio/"))
      return (
        <HeadphonesIcon className="size-4 w-4 h-4 text-zinc-500" />
      )
    if (type.includes("pdf"))
      return (
        <FileTextIcon className="size-4 w-4 h-4 text-zinc-500" />
      )
    if (type.includes("excel") || type.includes("sheet"))
      return (
        <FileSpreadsheetIcon className="size-4 w-4 h-4 text-zinc-500" />
      )
    if (type.includes("word") || type.includes("doc"))
      return (
        <FileTextIcon className="size-4 w-4 h-4 text-zinc-500" />
      )
    if (type.includes("zip") || type.includes("rar"))
      return (
        <FileArchiveIcon className="size-4 w-4 h-4 text-zinc-500" />
      )
    return (
      <FileTextIcon className="size-4 w-4 h-4 text-zinc-500" />
    )
  }

  const getFileTypeLabel = (file: File | FileMetadata) => {
    const type = file instanceof File ? file.type : file.type
    if (type.startsWith("image/")) return "Image"
    if (type.startsWith("video/")) return "Video"
    if (type.startsWith("audio/")) return "Audio"
    if (type.includes("pdf")) return "PDF"
    if (type.includes("excel") || type.includes("sheet")) return "Excel"
    if (type.includes("word") || type.includes("doc")) return "Word"
    if (type.includes("zip") || type.includes("rar")) return "Archive"
    if (type.includes("json")) return "JSON"
    if (type.includes("text")) return "Text"
    return "File"
  }

  const hasQueuedFiles = uploadFiles.some((file) => file.status === "queued")

  return (
    <div className={cn("w-full space-y-6", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-lg font-medium text-zinc-900">Files</h1>
          <p className="text-sm text-zinc-500">
            Upload files in bulk to queue them for processing.
          </p>
        </div>
        <Button
          onClick={processQueuedFiles}
          disabled={!hasQueuedFiles}
          className="h-8 bg-zinc-900 text-[13px] text-white hover:bg-zinc-800"
        >
          Process files
        </Button>
      </div>

      {/* Upload Area */}
      <div
        className={cn(
          "relative rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 px-6 py-10 text-center transition-colors hover:bg-zinc-50",
          isDragging && "border-zinc-400 bg-zinc-50"
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input {...getInputProps()} className="sr-only" />

        <div className="flex flex-col items-center gap-3">
          <div
            className={cn(
              "flex size-8 items-center justify-center rounded-full bg-zinc-50 transition-colors",
              isDragging ? "bg-zinc-100" : "bg-zinc-50"
            )}
          >
            <UploadIcon className="size-4 w-4 h-4 text-zinc-500" />
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium text-zinc-900">
              Drop files here or{" "}
              <Button
                type="button"
                variant="link"
                onClick={openFileDialog}
                className="h-auto p-0 text-sm font-medium text-zinc-900"
              >
                browse files
              </Button>
            </p>
            <p className="text-[13px] text-zinc-500">
              Maximum file size: {formatBytes(maxSize)} • Maximum files:{" "}
              {maxFiles}
            </p>
          </div>
        </div>
      </div>

      {/* Files Table */}
      {uploadFiles.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium text-zinc-900">
              Files ({uploadFiles.length})
            </h3>
            <div className="flex gap-2">
              <Button onClick={openFileDialog} variant="outline" size="sm" className="h-8 text-[13px]">
                <CloudUploadIcon className="size-3.5 w-3.5 h-3.5 text-zinc-500" />
                Add files
              </Button>
              <Button onClick={clearFiles} variant="outline" size="sm" className="h-8 text-[13px]">
                <Trash2Icon className="size-3.5 w-3.5 h-3.5 text-zinc-500" />
                Remove all
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200">
            <Table>
              <TableHeader>
                <TableRow className="text-[13px]">
                  <TableHead className="h-9 ps-4 text-[13px] font-medium text-zinc-500">Name</TableHead>
                  <TableHead className="h-9 text-[13px] font-medium text-zinc-500">Type</TableHead>
                  <TableHead className="h-9 text-[13px] font-medium text-zinc-500">Size</TableHead>
                  <TableHead className="h-9 text-[13px] font-medium text-zinc-500">Status</TableHead>
                  <TableHead className="h-9 w-[100px] ps-4 text-[13px] font-medium text-zinc-500">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {uploadFiles.map((fileItem) => {
                  const status = getStatusDisplay(fileItem)

                  return (
                  <TableRow
                    key={fileItem.id}
                    className="cursor-pointer"
                    onClick={() =>
                      router.push(`/files/${fileIdFromName(fileItem.file.name)}`)
                    }
                  >
                    <TableCell className="py-2.5 ps-1.5">
                      <div className="flex items-center gap-1">
                        <div
                          className={cn(
                            "relative flex size-8 shrink-0 items-center justify-center text-zinc-500"
                          )}
                        >
                          {fileItem.status === "uploading" ? (
                            <div className="relative">
                              {/* Circular progress background */}
                              <svg
                                className="size-8 -rotate-90"
                                viewBox="0 0 32 32"
                              >
                                <circle
                                  cx="16"
                                  cy="16"
                                  r="14"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  className="text-zinc-200"
                                />
                                {/* Progress circle */}
                                <circle
                                  cx="16"
                                  cy="16"
                                  r="14"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeDasharray={`${2 * Math.PI * 14}`}
                                  strokeDashoffset={`${2 * Math.PI * 14 * (1 - fileItem.progress / 100)}`}
                                  className="text-zinc-900 transition-all duration-300"
                                  strokeLinecap="round"
                                />
                              </svg>
                              {/* File icon in center */}
                              <div className="absolute inset-0 flex items-center justify-center">
                                {getFileIcon(fileItem.file)}
                              </div>
                            </div>
                          ) : (
                            <div className="flex size-8 items-center justify-center">
                              {getFileIcon(fileItem.file)}
                            </div>
                          )}
                        </div>
                        <p className="truncate text-sm font-medium text-zinc-900">
                          {fileItem.file.name}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5">
                      <Badge variant="outline" className="text-zinc-500">
                        {getFileTypeLabel(fileItem.file)}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-2.5 text-[13px] text-zinc-500">
                      {formatBytes(fileItem.file.size)}
                    </TableCell>
                    <TableCell className="py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={cn("size-1.5 shrink-0 rounded-full", status.dotClassName)}
                        />
                        <span className="text-[13px] text-zinc-500">{status.label}</span>
                      </div>
                    </TableCell>
                    <TableCell
                      className="py-2.5"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="flex items-center gap-1">
                        {fileItem.preview && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-8 text-zinc-500 hover:text-zinc-900"
                          >
                            <DownloadIcon className="size-3.5 w-3.5 h-3.5" />
                          </Button>
                        )}
                        {fileItem.status === "error" ? (
                          <Button
                            onClick={() => retryUpload(fileItem.id)}
                            variant="ghost"
                            size="icon"
                            className="size-8 text-zinc-500 hover:text-zinc-900"
                          >
                            <RefreshCwIcon className="size-3.5 w-3.5 h-3.5" />
                          </Button>
                        ) : (
                          <Button
                            onClick={() => removeUploadFile(fileItem.id)}
                            variant="ghost"
                            size="icon"
                            className="size-8 text-zinc-500 hover:text-zinc-900"
                          >
                            <Trash2Icon className="size-3.5 w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Error Messages */}
      {errors.length > 0 && (
        <Alert className="border-zinc-200">
          <CircleAlertIcon className="size-4 w-4 h-4 text-zinc-500" />
          <AlertTitle className="text-sm font-medium text-zinc-900">File upload error(s)</AlertTitle>
          <AlertDescription className="text-[13px] text-zinc-500">
            {errors.map((error, index) => (
              <p key={index} className="last:mb-0">
                {error}
              </p>
            ))}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
