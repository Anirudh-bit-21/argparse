import { OrganizationService } from "@/lib/organization-service"

export async function POST(request: Request) {
  try {
    const { fileIds, baseDir } = await request.json()

    if (!fileIds || !Array.isArray(fileIds) || !baseDir) {
      return Response.json({ error: "Missing required parameters" }, { status: 400 })
    }

    const result = OrganizationService.organizeMultipleFiles(fileIds, baseDir)

    return Response.json({
      success: true,
      organized: result.organized,
      failed: result.failed,
      errors: result.errors,
    })
  } catch (error) {
    console.error("Organization error:", error)
    return Response.json({ error: "Organization failed" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get("action")

    if (action === "stats") {
      const stats = OrganizationService.getOrganizationStats()
      return Response.json({ stats })
    }

    if (action === "unorganized") {
      const files = OrganizationService.getUnorganizedFiles()
      return Response.json({ files })
    }

    return Response.json({ error: "Unknown action" }, { status: 400 })
  } catch (error) {
    console.error("Organization stats error:", error)
    return Response.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}
