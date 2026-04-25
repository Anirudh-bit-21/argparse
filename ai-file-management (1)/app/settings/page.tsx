"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { ClassificationRules } from "@/components/classification-rules"
import { OrganizationPanel } from "@/components/organization-panel"

interface Rule {
  id: string
  category: string
  subcategory: string
  keywords: string[]
}

export default function SettingsPage() {
  const [rules, setRules] = useState<Rule[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [fileCount, setFileCount] = useState(0)

  useEffect(() => {
    loadRules()
    loadFileCount()
  }, [])

  const loadRules = async () => {
    try {
      // Load rules from API or use defaults
      setRules([
        {
          id: "1",
          category: "Finance",
          subcategory: "Invoices",
          keywords: ["invoice", "bill", "amount"],
        },
        {
          id: "2",
          category: "Academics",
          subcategory: "Marksheets",
          keywords: ["marksheet", "grade", "score"],
        },
      ])
    } catch (error) {
      console.error("Failed to load rules:", error)
    }
  }

  const loadFileCount = async () => {
    try {
      const res = await fetch("/api/stats")
      const data = await res.json()
      setFileCount(data.total)
    } catch (error) {
      console.error("Failed to load file count:", error)
    }
  }

  const handleAddRule = async (rule: Omit<Rule, "id">) => {
    try {
      const newRule: Rule = {
        ...rule,
        id: `rule_${Date.now()}`,
      }
      setRules([...rules, newRule])
    } catch (error) {
      console.error("Failed to add rule:", error)
    }
  }

  const handleDeleteRule = async (id: string) => {
    try {
      setRules(rules.filter((r) => r.id !== id))
    } catch (error) {
      console.error("Failed to delete rule:", error)
    }
  }

  const handleOrganize = async (baseDir: string) => {
    setIsLoading(true)
    try {
      const res = await fetch("/api/organize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileIds: Array.from({ length: fileCount }, (_, i) => i + 1),
          baseDir,
        }),
      })
      const data = await res.json()
      console.log("Organization result:", data)
    } catch (error) {
      console.error("Organization failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <Link href="/" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* Classification Rules */}
          <ClassificationRules rules={rules} onAddRule={handleAddRule} onDeleteRule={handleDeleteRule} />

          {/* Organization Panel */}
          <OrganizationPanel fileCount={fileCount} onOrganize={handleOrganize} />

          {/* System Info */}
          <Card className="bg-slate-800 border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">System Information</h3>
            <div className="space-y-3 text-slate-300 text-sm">
              <div className="flex justify-between">
                <span>Total Files:</span>
                <span className="font-medium text-white">{fileCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Classification Rules:</span>
                <span className="font-medium text-white">{rules.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Database Status:</span>
                <span className="font-medium text-green-400">Connected</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </main>
  )
}
