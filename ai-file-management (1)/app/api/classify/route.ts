import { FileService } from "@/lib/file-service"
import { classifyFile } from "@/lib/classifier"

export async function POST(request: Request) {
  try {
    const { fileIds } = await request.json()

    if (!fileIds || !Array.isArray(fileIds)) {
      return Response.json({ error: "Missing fileIds" }, { status: 400 })
    }

    const results = []

    for (const fileId of fileIds) {
      const file = FileService.getFileById(fileId)
      if (!file) continue

      const classification = classifyFile(file.name, "", file.file_type)
      results.push({
        fileId,
        fileName: file.name,
        category: classification.category,
        subcategory: classification.subcategory,
        confidence: classification.confidence,
      })
    }

    return Response.json({
      success: true,
      classified: results.length,
      results,
    })
  } catch (error) {
    console.error("Classification error:", error)
    return Response.json({ error: "Classification failed" }, { status: 500 })
  }
}
