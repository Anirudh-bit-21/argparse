"use client"

import { Card } from "@/components/ui/card"
import { Clock, Trash2, FileText, FolderOpen } from "lucide-react"
import { useState, useEffect } from "react"

interface AuditEntry {
  id: number
  action: string
  source_path: string | null
  destination_path: string | null
  created_at: string
}

export function AuditLog() {
  const [logs, setLogs] = useState<AuditEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    try {
      // Mock audit logs for demo
      setLogs([
        {
          id: 1,
          action: "FILE_ADDED",
          source_path: "/documents/invoice.pdf",
          destination_path: null,
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: 2,
          action: "FILE_ORGANIZED",
          source_path: "/documents/invoice.pdf",
          destination_path: "/organized/Finance/Invoices/2024-01-15/invoice.pdf",
          created_at: new Date(Date.now() - 1800000).toISOString(),
        },
        {
          id: 3,
          action: "FILE_DELETED",
          source_path: "/documents/temp.txt",
          destination_path: null,
          created_at: new Date(Date.now() - 900000).toISOString(),
        },
      ])
    } catch (error) {
      console.error("Failed to load audit logs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case "FILE_ADDED":
        return <FileText className="w-4 h-4 text-blue-400" />
      case "FILE_ORGANIZED":
        return <FolderOpen className="w-4 h-4 text-green-400" />
      case "FILE_DELETED":
        return <Trash2 className="w-4 h-4 text-red-400" />
      default:
        return <Clock className="w-4 h-4 text-slate-400" />
    }
  }

  const getActionLabel = (action: string) => {
    return action.replace(/_/g, " ").toLowerCase()
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return "just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
    return date.toLocaleDateString()
  }

  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5" />
        Audit Log
      </h3>

      {isLoading ? (
        <div className="text-center py-8 text-slate-400">Loading audit logs...</div>
      ) : logs.length === 0 ? (
        <div className="text-center py-8 text-slate-400">No audit logs yet</div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {logs.map((log) => (
            <div key={log.id} className="flex items-start gap-3 p-3 bg-slate-700/50 rounded border border-slate-600">
              <div className="mt-1">{getActionIcon(log.action)}</div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm capitalize">{getActionLabel(log.action)}</p>
                {log.source_path && <p className="text-slate-400 text-xs truncate">{log.source_path}</p>}
                {log.destination_path && <p className="text-slate-400 text-xs truncate">→ {log.destination_path}</p>}
              </div>
              <span className="text-slate-500 text-xs whitespace-nowrap">{formatTime(log.created_at)}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
