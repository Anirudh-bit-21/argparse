"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X, Copy, Download, Share2 } from "lucide-react"
import { useState } from "react"

interface FileDetailModalProps {
  file: {
    id: number
    name: string
    path: string
    category: string
    subcategory: string
    confidence: number
    status: string
    size?: number
    created_at?: string
  } | null
  onClose: () => void
  onFileSelect: (fileId: number) => void
}

export function FileDetailModal({ file, onClose, onFileSelect }: FileDetailModalProps) {
  const [copied, setCopied] = useState(false)

  if (!file) return null

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Unknown"
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="bg-slate-800 border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-slate-700 bg-slate-800">
          <h2 className="text-xl font-semibold text-white">File Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* File Name */}
          <div>
            <label className="text-sm text-slate-400 block mb-2">File Name</label>
            <div className="flex items-center gap-2">
              <p className="text-white font-medium flex-1 break-all">{file.name}</p>
              <Button size="sm" variant="outline" className="bg-transparent" onClick={() => copyToClipboard(file.name)}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* File Path */}
          <div>
            <label className="text-sm text-slate-400 block mb-2">File Path</label>
            <div className="flex items-center gap-2">
              <p className="text-slate-300 text-sm flex-1 break-all font-mono">{file.path}</p>
              <Button size="sm" variant="outline" className="bg-transparent" onClick={() => copyToClipboard(file.path)}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Classification */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400 block mb-2">Category</label>
              <p className="text-white font-medium">{file.category}</p>
            </div>
            <div>
              <label className="text-sm text-slate-400 block mb-2">Subcategory</label>
              <p className="text-white font-medium">{file.subcategory}</p>
            </div>
          </div>

          {/* Confidence & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-slate-400 block mb-2">Confidence</label>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-slate-700 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${file.confidence * 100}%` }} />
                </div>
                <span className="text-white font-medium text-sm">{Math.round(file.confidence * 100)}%</span>
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-400 block mb-2">Status</label>
              <span
                className={`px-3 py-1 rounded text-sm font-medium inline-block ${
                  file.status === "organized"
                    ? "bg-green-500/20 text-green-300"
                    : file.status === "archived"
                      ? "bg-blue-500/20 text-blue-300"
                      : "bg-yellow-500/20 text-yellow-300"
                }`}
              >
                {file.status}
              </span>
            </div>
          </div>

          {/* Additional Info */}
          {file.size && (
            <div>
              <label className="text-sm text-slate-400 block mb-2">File Size</label>
              <p className="text-white font-medium">{formatFileSize(file.size)}</p>
            </div>
          )}

          {file.created_at && (
            <div>
              <label className="text-sm text-slate-400 block mb-2">Created</label>
              <p className="text-white font-medium">{new Date(file.created_at).toLocaleDateString()}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-700">
            <Button className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700" onClick={() => onFileSelect(file.id)}>
              <Download className="w-4 h-4" />
              Download
            </Button>
            <Button variant="outline" className="flex-1 gap-2 bg-transparent">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
