"use client"

import { useState, useEffect } from "react"
import { Upload, FolderOpen, Settings, Loader } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FileList } from "@/components/file-list"
import { CategoryStats } from "@/components/category-stats"
import { SearchBar } from "@/components/search-bar"
import { FileDetailModal } from "@/components/file-detail-modal"
import { FilterPanel, type FilterState } from "@/components/filter-panel"
import { QuickStats } from "@/components/quick-stats"
import { BulkActions } from "@/components/bulk-actions"
import { AuditLog } from "@/components/audit-log"
import Link from "next/link"

interface FileRecord {
  id: number
  name: string
  path: string
  category: string
  subcategory: string
  confidence: number
  status: string
  size?: number
  created_at?: string
}

interface Stats {
  total: number
  organized: number
  pending: number
}

export default function Home() {
  const [files, setFiles] = useState<FileRecord[]>([])
  const [filteredFiles, setFilteredFiles] = useState<FileRecord[]>([])
  const [categoryStats, setCategoryStats] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isScanning, setIsScanning] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [stats, setStats] = useState<Stats>({ total: 0, organized: 0, pending: 0 })
  const [activeTab, setActiveTab] = useState<"dashboard" | "search" | "analytics">("dashboard")
  const [selectedFile, setSelectedFile] = useState<FileRecord | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<Set<number>>(new Set())
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    statuses: [],
    confidenceMin: 0,
    sortBy: "date",
  })

  useEffect(() => {
    applyFilters()
  }, [files, filters])

  useEffect(() => {
    fetchStats()
    fetchCategoryStats()
  }, [])

  const applyFilters = () => {
    let result = [...files]

    if (filters.categories.length > 0) {
      result = result.filter((f) => filters.categories.includes(f.category))
    }

    if (filters.statuses.length > 0) {
      result = result.filter((f) => filters.statuses.includes(f.status))
    }

    result = result.filter((f) => f.confidence >= filters.confidenceMin)

    result.sort((a, b) => {
      switch (filters.sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "confidence":
          return b.confidence - a.confidence
        case "date":
        default:
          return (new Date(b.created_at || 0).getTime() || 0) - (new Date(a.created_at || 0).getTime() || 0)
      }
    })

    setFilteredFiles(result)
  }

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats")
      const data = await res.json()
      setStats(data)
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    }
  }

  const fetchCategoryStats = async () => {
    try {
      setCategoryStats([
        { category: "Finance", count: 5, avg_confidence: 0.92 },
        { category: "Academics", count: 3, avg_confidence: 0.88 },
        { category: "Personal", count: 4, avg_confidence: 0.85 },
        { category: "Media", count: 2, avg_confidence: 0.9 },
      ])
    } catch (error) {
      console.error("Failed to fetch category stats:", error)
    }
  }

  const handleScan = async () => {
    setIsScanning(true)
    try {
      const res = await fetch("/api/scan", { method: "POST" })
      const data = await res.json()
      await fetchStats()
      await fetchCategoryStats()
    } catch (error) {
      console.error("Scan failed:", error)
    } finally {
      setIsScanning(false)
    }
  }

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    setIsSearching(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      const data = await res.json()
      setFiles(data.results)
      setActiveTab("search")
    } catch (error) {
      console.error("Search failed:", error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      setFiles(files.filter((f) => f.id !== id))
      await fetchStats()
    } catch (error) {
      console.error("Delete failed:", error)
    }
  }

  const handleStatusChange = async (id: number, status: string) => {
    try {
      setFiles(files.map((f) => (f.id === id ? { ...f, status } : f)))
      await fetchStats()
    } catch (error) {
      console.error("Status update failed:", error)
    }
  }

  const uniqueCategories = Array.from(new Set(files.map((f) => f.category)))
  const uniqueStatuses = Array.from(new Set(files.map((f) => f.status)))

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <FolderOpen className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white">FileAI</h1>
            </div>
            <Link href="/settings">
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                <Settings className="w-4 h-4" />
                Settings
              </Button>
            </Link>
          </div>

          {/* Search Bar */}
          <SearchBar
            onSearch={handleSearch}
            isLoading={isSearching}
            placeholder="Search files with natural language... 'Find my 2024 invoices' or 'Show photos from vacation'"
          />
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-slate-700">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2 font-medium transition ${
              activeTab === "dashboard"
                ? "text-blue-400 border-b-2 border-blue-400"
                : "text-slate-400 hover:text-slate-300"
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab("search")}
            className={`px-4 py-2 font-medium transition ${
              activeTab === "search"
                ? "text-blue-400 border-b-2 border-blue-400"
                : "text-slate-400 hover:text-slate-300"
            }`}
          >
            Search Results
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-4 py-2 font-medium transition ${
              activeTab === "analytics"
                ? "text-blue-400 border-b-2 border-blue-400"
                : "text-slate-400 hover:text-slate-300"
            }`}
          >
            Analytics
          </button>
        </div>

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <>
            {/* Quick Stats */}
            <div className="mb-8">
              <QuickStats stats={stats} />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mb-8">
              <Button
                onClick={handleScan}
                disabled={isScanning}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 gap-2"
              >
                {isScanning ? <Loader className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {isScanning ? "Scanning..." : "Scan Files"}
              </Button>
              <Link href="/settings">
                <Button variant="outline" className="gap-2 bg-transparent">
                  <Settings className="w-4 h-4" />
                  Configure
                </Button>
              </Link>
            </div>

            {/* Category Stats */}
            <CategoryStats stats={categoryStats} />
          </>
        )}

        {/* Search Results Tab */}
        {activeTab === "search" && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">
                Search Results {searchQuery && `for "${searchQuery}"`}
              </h2>
              <p className="text-slate-400 text-sm mb-4">
                Found {filteredFiles.length} file{filteredFiles.length !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Filter Panel */}
            <FilterPanel categories={uniqueCategories} statuses={uniqueStatuses} onFilterChange={setFilters} />

            {/* File List */}
            <FileList
              files={filteredFiles}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
              onArchive={(id) => handleStatusChange(id, "archived")}
              onFileSelect={setSelectedFile}
            />
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CategoryStats stats={categoryStats} />
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Organization Status</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-slate-400">Organized</span>
                    <span className="text-white font-medium">
                      {stats.total > 0 ? Math.round((stats.organized / stats.total) * 100) : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{
                        width: `${stats.total > 0 ? (stats.organized / stats.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-slate-400">Pending</span>
                    <span className="text-white font-medium">
                      {stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-yellow-500 h-2 rounded-full transition-all"
                      style={{
                        width: `${stats.total > 0 ? (stats.pending / stats.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* Audit Log */}
            <div className="lg:col-span-2">
              <AuditLog />
            </div>
          </div>
        )}
      </div>

      {/* File Detail Modal */}
      <FileDetailModal file={selectedFile} onClose={() => setSelectedFile(null)} onFileSelect={() => {}} />

      {/* Bulk Actions */}
      {selectedFiles.size > 0 && (
        <BulkActions
          selectedCount={selectedFiles.size}
          onClassify={async () => {}}
          onDelete={async () => {}}
          onArchive={async () => {}}
        />
      )}
    </main>
  )
}
