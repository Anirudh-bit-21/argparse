"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"
import { useState } from "react"

interface FilterPanelProps {
  categories: string[]
  statuses: string[]
  onFilterChange: (filters: FilterState) => void
}

export interface FilterState {
  categories: string[]
  statuses: string[]
  confidenceMin: number
  sortBy: "name" | "date" | "confidence"
}

export function FilterPanel({ categories, statuses, onFilterChange }: FilterPanelProps) {
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    statuses: [],
    confidenceMin: 0,
    sortBy: "date",
  })
  const [isOpen, setIsOpen] = useState(false)

  const handleCategoryToggle = (category: string) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter((c) => c !== category)
      : [...filters.categories, category]

    const newFilters = { ...filters, categories: newCategories }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleStatusToggle = (status: string) => {
    const newStatuses = filters.statuses.includes(status)
      ? filters.statuses.filter((s) => s !== status)
      : [...filters.statuses, status]

    const newFilters = { ...filters, statuses: newStatuses }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleConfidenceChange = (value: number) => {
    const newFilters = { ...filters, confidenceMin: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleSortChange = (sortBy: "name" | "date" | "confidence") => {
    const newFilters = { ...filters, sortBy }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const resetFilters = () => {
    const newFilters: FilterState = {
      categories: [],
      statuses: [],
      confidenceMin: 0,
      sortBy: "date",
    }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  return (
    <Card className="bg-slate-800 border-slate-700 p-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-white font-medium hover:text-blue-400 transition"
      >
        <span>Filters & Sorting</span>
        <ChevronDown className={`w-5 h-5 transition ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="mt-4 space-y-4 border-t border-slate-700 pt-4">
          {/* Sort By */}
          <div>
            <label className="text-sm text-slate-400 block mb-2">Sort By</label>
            <div className="flex gap-2">
              {(["date", "name", "confidence"] as const).map((sort) => (
                <Button
                  key={sort}
                  size="sm"
                  variant={filters.sortBy === sort ? "default" : "outline"}
                  className={filters.sortBy === sort ? "bg-blue-600" : "bg-transparent"}
                  onClick={() => handleSortChange(sort)}
                >
                  {sort.charAt(0).toUpperCase() + sort.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Categories */}
          {categories.length > 0 && (
            <div>
              <label className="text-sm text-slate-400 block mb-2">Categories</label>
              <div className="space-y-2">
                {categories.map((category) => (
                  <label key={category} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.categories.includes(category)}
                      onChange={() => handleCategoryToggle(category)}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-slate-300 text-sm">{category}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Status */}
          {statuses.length > 0 && (
            <div>
              <label className="text-sm text-slate-400 block mb-2">Status</label>
              <div className="space-y-2">
                {statuses.map((status) => (
                  <label key={status} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.statuses.includes(status)}
                      onChange={() => handleStatusToggle(status)}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-slate-300 text-sm">{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Confidence Threshold */}
          <div>
            <label className="text-sm text-slate-400 block mb-2">
              Minimum Confidence: {Math.round(filters.confidenceMin * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={filters.confidenceMin * 100}
              onChange={(e) => handleConfidenceChange(Number.parseInt(e.target.value) / 100)}
              className="w-full"
            />
          </div>

          {/* Reset Button */}
          <Button variant="outline" className="w-full bg-transparent" onClick={resetFilters}>
            Reset Filters
          </Button>
        </div>
      )}
    </Card>
  )
}
