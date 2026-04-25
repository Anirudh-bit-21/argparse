"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader, CheckCircle, AlertCircle } from "lucide-react"
import { useState } from "react"

interface BulkActionsProps {
  selectedCount: number
  onClassify: () => Promise<void>
  onDelete: () => Promise<void>
  onArchive: () => Promise<void>
}

export function BulkActions({ selectedCount, onClassify, onDelete, onArchive }: BulkActionsProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [result, setResult] = useState<{ action: string; success: boolean; count: number } | null>(null)

  const handleAction = async (action: () => Promise<void>, actionName: string) => {
    setIsProcessing(true)
    try {
      await action()
      setResult({ action: actionName, success: true, count: selectedCount })
      setTimeout(() => setResult(null), 3000)
    } catch (error) {
      setResult({ action: actionName, success: false, count: 0 })
      setTimeout(() => setResult(null), 3000)
    } finally {
      setIsProcessing(false)
    }
  }

  if (selectedCount === 0) {
    return null
  }

  return (
    <Card className="bg-slate-800 border-slate-700 p-4 sticky bottom-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-white font-medium">{selectedCount} selected</span>
          {result && (
            <div className="flex items-center gap-2">
              {result.success ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-green-400">{result.action} successful</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-red-400">{result.action} failed</span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="bg-transparent"
            disabled={isProcessing}
            onClick={() => handleAction(onClassify, "Classify")}
          >
            {isProcessing ? <Loader className="w-4 h-4 animate-spin" /> : "Classify"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="bg-transparent"
            disabled={isProcessing}
            onClick={() => handleAction(onArchive, "Archive")}
          >
            Archive
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="bg-transparent hover:bg-red-500/20"
            disabled={isProcessing}
            onClick={() => handleAction(onDelete, "Delete")}
          >
            Delete
          </Button>
        </div>
      </div>
    </Card>
  )
}
