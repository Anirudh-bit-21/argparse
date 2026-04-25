import { FileService } from "@/lib/file-service"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    if (!query) {
      return Response.json({ results: [] })
    }

    const results = FileService.searchFiles(query)

    return Response.json({
      results: results.map((r) => ({
        id: r.id,
        name: r.name,
        path: r.path,
        category: r.category,
        subcategory: r.subcategory,
        confidence: r.confidence,
        status: r.status,
      })),
    })
  } catch (error) {
    console.error("Search error:", error)
    return Response.json({ error: "Search failed" }, { status: 500 })
  }
}
