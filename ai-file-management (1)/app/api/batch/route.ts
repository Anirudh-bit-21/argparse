import { BatchService } from "@/lib/batch-service"

export async function POST(request: Request) {
  try {
    const { action, fileIds } = await request.json()

    if (!action || !fileIds || !Array.isArray(fileIds)) {
      return Response.json({ error: "Missing required parameters" }, { status: 400 })
    }

    let result

    switch (action) {
      case "classify":
        result = BatchService.batchClassifyFiles(fileIds)
        break
      case "delete":
        result = BatchService.batchDeleteFiles(fileIds)
        break
      case "status":
        const { status } = await request.json()
        result = BatchService.batchUpdateStatus(fileIds, status)
        break
      default:
        return Response.json({ error: "Unknown action" }, { status: 400 })
    }

    return Response.json(result)
  } catch (error) {
    console.error("Batch operation error:", error)
    return Response.json({ error: "Batch operation failed" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const jobId = searchParams.get("jobId")

    if (jobId) {
      const job = BatchService.getJobStatus(jobId)
      return Response.json(job || { error: "Job not found" })
    }

    const jobs = BatchService.getAllJobs()
    return Response.json({ jobs })
  } catch (error) {
    console.error("Error fetching batch jobs:", error)
    return Response.json({ error: "Failed to fetch jobs" }, { status: 500 })
  }
}
