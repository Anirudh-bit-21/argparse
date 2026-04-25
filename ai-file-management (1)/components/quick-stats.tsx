"use client"

import { Card } from "@/components/ui/card"
import { TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react"

interface QuickStatsProps {
  stats: {
    total: number
    organized: number
    pending: number
  }
}

export function QuickStats({ stats }: QuickStatsProps) {
  const organizationRate = stats.total > 0 ? Math.round((stats.organized / stats.total) * 100) : 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-300 text-sm mb-1">Total Files</p>
            <p className="text-2xl font-bold text-white">{stats.total}</p>
          </div>
          <TrendingUp className="w-8 h-8 text-blue-400 opacity-50" />
        </div>
      </Card>

      <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-300 text-sm mb-1">Organized</p>
            <p className="text-2xl font-bold text-white">{stats.organized}</p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-green-400 opacity-50" />
        </div>
      </Card>

      <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border-yellow-500/20 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-yellow-300 text-sm mb-1">Organization Rate</p>
            <p className="text-2xl font-bold text-white">{organizationRate}%</p>
          </div>
          <AlertCircle className="w-8 h-8 text-yellow-400 opacity-50" />
        </div>
      </Card>
    </div>
  )
}
