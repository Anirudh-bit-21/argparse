"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FolderOpen, Loader, CheckCircle } from "lucide-react"
import { useState } from "react"

interface OrganizationPanelProps {
  fileCount: number
  onOrganize: (baseDir: string) => Promise<void>
}

export function OrganizationPanel({ fileCount, onOrganize }: OrganizationPanelProps) {
  const [isOrganizing, setIsOrganizing] = useState(false)
  const [baseDir, setBaseDir] = useState("/organized-files")
  const [result, setResult] = useState<{ organized: number; failed: number } | null>(null)

  const handleOrganize = async () => {
    setIsOrganizing(true)
    try {
      await onOrganize(baseDir)
      setResult({ organized: fileCount, failed: 0 })
    } catch (error) {
      console.error("Organization failed:", error)
      setResult({ organized: 0, failed: fileCount })
    } finally {
      setIsOrganizing(false)
    }
  }

  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <FolderOpen className="w-5 h-5" />
        Organize Files
      </h3>

      <div className="space-y-4">
        <div>
          <label className="text-sm text-slate-400 block mb-2">Base Directory</label>
          <input
            type="text"
            value={baseDir}
            onChange={(e) => setBaseDir(e.target.value)}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder:text-slate-500"
            placeholder="/path/to/organized-files"
          />
        </div>

        <div className="bg-slate-700/50 rounded p-3 border border-slate-600">
          <p className="text-sm text-slate-300">
            <span className="font-medium text-white">{fileCount}</span> files will be organized into categories and
            subcategories.
          </p>
        </div>

        {result && (
          <div
            className={`rounded p-3 border ${
              result.failed === 0 ? "bg-green-500/10 border-green-500/30" : "bg-yellow-500/10 border-yellow-500/30"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-sm font-medium text-green-300">Organization Complete</span>
            </div>
            <p className="text-sm text-slate-300">
              {result.organized} organized, {result.failed} failed
            </p>
          </div>
        )}

        <Button
          onClick={handleOrganize}
          disabled={isOrganizing || fileCount === 0}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 gap-2"
        >
          {isOrganizing ? <Loader className="w-4 h-4 animate-spin" /> : <FolderOpen className="w-4 h-4" />}
          {isOrganizing ? "Organizing..." : "Organize Files"}
        </Button>
      </div>
    </Card>
  )
}
