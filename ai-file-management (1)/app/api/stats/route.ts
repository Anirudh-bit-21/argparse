import { FileService } from "@/lib/file-service"

export async function GET() {
  try {
    const stats = FileService.getStats()

    return Response.json(stats)
  } catch (error) {
    console.error("Stats error:", error)
    return Response.json({ total: 0, organized: 0, pending: 0 })
  }
}
