"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileIcon, Trash2, Archive, CheckCircle } from "lucide-react"
import { useState } from "react"

interface FileItem {
  id: number
  name: string
  path: string
  category: string
  subcategory: string
  confidence: number
  status: string
}

interface FileListProps {
  files: FileItem[]
  onDelete?: (id: number) => void
  onArchive?: (id: number) => void
  onStatusChange?: (id: number, status: string) => void
}

export function FileList({ files, onDelete, onArchive, onStatusChange }: FileListProps) {
  const [selectedFiles, setSelectedFiles] = useState<Set<number>>(new Set())

  const toggleFileSelection = (id: number) => {
    const newSelected = new Set(selectedFiles)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedFiles(newSelected)
  }

  const toggleAllSelection = () => {
    if (selectedFiles.size === files.length) {
      setSelectedFiles(new Set())
    } else {
      setSelectedFiles(new Set(files.map((f) => f.id)))
    }
  }

  if (files.length === 0) {
    return (
      <div className="text-center py-12">
        <FileIcon className="w-12 h-12 text-slate-400 mx-auto mb-4 opacity-50" />
        <p className="text-slate-400">No files found</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Selection Header */}
      {files.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-800 rounded-lg border border-slate-700">
          <input
            type="checkbox"
            checked={selectedFiles.size === files.length && files.length > 0}
            onChange={toggleAllSelection}
            className="w-4 h-4 rounded cursor-pointer"
          />
          <span className="text-sm text-slate-400">
            {selectedFiles.size > 0 ? `${selectedFiles.size} selected` : "Select all"}
          </span>
        </div>
      )}

      {/* File Items */}
      {files.map((file) => (
        <Card
          key={file.id}
          className="bg-slate-800 border-slate-700 p-4 hover:bg-slate-700 transition cursor-pointer"
          onClick={() => toggleFileSelection(file.id)}
        >
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={selectedFiles.has(file.id)}
              onChange={() => toggleFileSelection(file.id)}
              onClick={(e) => e.stopPropagation()}
              className="w-4 h-4 rounded cursor-pointer mt-1"
            />

            <div className="flex-1">
              <p className="text-white font-medium">{file.name}</p>
              <p className="text-slate-400 text-sm mt-1">{file.path}</p>
              <div className="flex gap-2 mt-3 flex-wrap">
                <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded">{file.category}</span>
                <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded">{file.subcategory}</span>
                <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded">
                  {Math.round(file.confidence * 100)}% match
                </span>
                <span
                  className={`px-2 py-1 text-xs rounded ${
                    file.status === "organized" ? "bg-green-500/20 text-green-300" : "bg-yellow-500/20 text-yellow-300"
                  }`}
                >
                  {file.status}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              {onStatusChange && file.status !== "organized" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1 bg-transparent hover:bg-green-500/20"
                  onClick={(e) => {
                    e.stopPropagation()
                    onStatusChange(file.id, "organized")
                  }}
                >
                  <CheckCircle className="w-4 h-4" />
                </Button>
              )}
              {onArchive && (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1 bg-transparent hover:bg-blue-500/20"
                  onClick={(e) => {
                    e.stopPropagation()
                    onArchive(file.id)
                  }}
                >
                  <Archive className="w-4 h-4" />
                </Button>
              )}
              {onDelete && (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1 bg-transparent hover:bg-red-500/20"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(file.id)
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
