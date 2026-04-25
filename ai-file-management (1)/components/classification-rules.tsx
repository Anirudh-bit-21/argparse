"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Trash2, Edit2 } from "lucide-react"
import { useState } from "react"

interface Rule {
  id: string
  category: string
  subcategory: string
  keywords: string[]
}

interface ClassificationRulesProps {
  rules: Rule[]
  onAddRule: (rule: Omit<Rule, "id">) => Promise<void>
  onDeleteRule: (id: string) => Promise<void>
}

export function ClassificationRules({ rules, onAddRule, onDeleteRule }: ClassificationRulesProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [newRule, setNewRule] = useState({
    category: "",
    subcategory: "",
    keywords: "",
  })

  const handleAddRule = async () => {
    if (!newRule.category || !newRule.subcategory || !newRule.keywords) {
      return
    }

    try {
      await onAddRule({
        category: newRule.category,
        subcategory: newRule.subcategory,
        keywords: newRule.keywords.split(",").map((k) => k.trim()),
      })

      setNewRule({ category: "", subcategory: "", keywords: "" })
      setIsAdding(false)
    } catch (error) {
      console.error("Failed to add rule:", error)
    }
  }

  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Classification Rules</h3>

      <div className="space-y-4">
        {/* Existing Rules */}
        {rules.length > 0 && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between p-3 bg-slate-700 rounded border border-slate-600"
              >
                <div className="flex-1">
                  <p className="text-white font-medium">
                    {rule.category} / {rule.subcategory}
                  </p>
                  <p className="text-slate-400 text-sm">{rule.keywords.join(", ")}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="bg-transparent">
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="bg-transparent hover:bg-red-500/20"
                    onClick={() => onDeleteRule(rule.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add New Rule */}
        {isAdding ? (
          <div className="space-y-3 p-4 bg-slate-700 rounded border border-slate-600">
            <Input
              placeholder="Category (e.g., Finance)"
              value={newRule.category}
              onChange={(e) => setNewRule({ ...newRule, category: e.target.value })}
              className="bg-slate-800 border-slate-600 text-white"
            />
            <Input
              placeholder="Subcategory (e.g., Invoices)"
              value={newRule.subcategory}
              onChange={(e) => setNewRule({ ...newRule, subcategory: e.target.value })}
              className="bg-slate-800 border-slate-600 text-white"
            />
            <Input
              placeholder="Keywords (comma-separated)"
              value={newRule.keywords}
              onChange={(e) => setNewRule({ ...newRule, keywords: e.target.value })}
              className="bg-slate-800 border-slate-600 text-white"
            />
            <div className="flex gap-2">
              <Button onClick={handleAddRule} className="flex-1 bg-blue-600 hover:bg-blue-700">
                Add Rule
              </Button>
              <Button
                variant="outline"
                className="flex-1 bg-transparent"
                onClick={() => {
                  setIsAdding(false)
                  setNewRule({ category: "", subcategory: "", keywords: "" })
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button onClick={() => setIsAdding(true)} className="w-full gap-2 bg-slate-700 hover:bg-slate-600">
            <Plus className="w-4 h-4" />
            Add Classification Rule
          </Button>
        )}
      </div>
    </Card>
  )
}
