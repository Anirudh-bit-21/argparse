import { db } from "./db"
import { classifyFile } from "./classifier"
import { AuditService } from "./audit-service"

export interface BatchJob {
  id: string
  status: "pending" | "processing" | "completed" | "failed"
  totalFiles: number
  processedFiles: number
  failedFiles: number
  startedAt: Date
  completedAt?: Date
  errors: string[]
}

export class BatchService {
  private static jobs: Map<string, BatchJob> = new Map()

  /**
   * Create a new batch job
   */
  static createJob(totalFiles: number): string {
    const jobId = `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const job: BatchJob = {
      id: jobId,
      status: "pending",
      totalFiles,
      processedFiles: 0,
      failedFiles: 0,
      startedAt: new Date(),
      errors: [],
    }

    this.jobs.set(jobId, job)
    return jobId
  }

  /**
   * Get job status
   */
  static getJobStatus(jobId: string): BatchJob | null {
    return this.jobs.get(jobId) || null
  }

  /**
   * Update job progress
   */
  static updateJobProgress(jobId: string, processed: number, failed: number, error?: string): void {
    const job = this.jobs.get(jobId)
    if (job) {
      job.processedFiles = processed
      job.failedFiles = failed
      if (error) {
        job.errors.push(error)
      }
    }
  }

  /**
   * Complete a job
   */
  static completeJob(jobId: string, success: boolean): void {
    const job = this.jobs.get(jobId)
    if (job) {
      job.status = success ? "completed" : "failed"
      job.completedAt = new Date()
    }
  }

  /**
   * Batch classify files
   */
  static batchClassifyFiles(fileIds: number[]): { jobId: string; results: any[] } {
    const jobId = this.createJob(fileIds.length)
    const results: any[] = []

    try {
      this.jobs.get(jobId)!.status = "processing"

      for (let i = 0; i < fileIds.length; i++) {
        const fileId = fileIds[i]
        const file = db.prepare("SELECT * FROM files WHERE id = ?").get(fileId) as any

        if (!file) {
          this.updateJobProgress(jobId, i + 1, results.length + 1, `File ${fileId} not found`)
          continue
        }

        try {
          const classification = classifyFile(file.name, file.extracted_text, file.file_type)

          db.prepare(
            `
            UPDATE files 
            SET category = ?, subcategory = ?, confidence = ?
            WHERE id = ?
          `,
          ).run(classification.category, classification.subcategory, classification.confidence, fileId)

          results.push({
            fileId,
            fileName: file.name,
            category: classification.category,
            confidence: classification.confidence,
          })

          this.updateJobProgress(jobId, i + 1, results.length)
        } catch (error) {
          this.updateJobProgress(jobId, i + 1, results.length + 1, `Error classifying ${file.name}`)
        }
      }

      this.completeJob(jobId, true)
      AuditService.logAction("BATCH_CLASSIFY_COMPLETED", undefined, undefined, {
        jobId,
        filesProcessed: results.length,
      })
    } catch (error) {
      this.completeJob(jobId, false)
      console.error("Batch classification error:", error)
    }

    return { jobId, results }
  }

  /**
   * Batch update file status
   */
  static batchUpdateStatus(
    fileIds: number[],
    status: "pending" | "organized" | "archived",
  ): { jobId: string; updated: number } {
    const jobId = this.createJob(fileIds.length)
    let updated = 0

    try {
      this.jobs.get(jobId)!.status = "processing"

      for (let i = 0; i < fileIds.length; i++) {
        try {
          db.prepare("UPDATE files SET status = ? WHERE id = ?").run(status, fileIds[i])
          updated++
          this.updateJobProgress(jobId, i + 1, 0)
        } catch (error) {
          this.updateJobProgress(jobId, i + 1, 1, `Error updating file ${fileIds[i]}`)
        }
      }

      this.completeJob(jobId, true)
      AuditService.logAction("BATCH_STATUS_UPDATE_COMPLETED", undefined, undefined, {
        jobId,
        filesUpdated: updated,
        status,
      })
    } catch (error) {
      this.completeJob(jobId, false)
      console.error("Batch status update error:", error)
    }

    return { jobId, updated }
  }

  /**
   * Batch delete files
   */
  static batchDeleteFiles(fileIds: number[]): { jobId: string; deleted: number } {
    const jobId = this.createJob(fileIds.length)
    let deleted = 0

    try {
      this.jobs.get(jobId)!.status = "processing"

      for (let i = 0; i < fileIds.length; i++) {
        try {
          const file = db.prepare("SELECT path FROM files WHERE id = ?").get(fileIds[i]) as any
          db.prepare("DELETE FROM files WHERE id = ?").run(fileIds[i])
          deleted++

          AuditService.logAction("FILE_DELETED_BATCH", file?.path)
          this.updateJobProgress(jobId, i + 1, 0)
        } catch (error) {
          this.updateJobProgress(jobId, i + 1, 1, `Error deleting file ${fileIds[i]}`)
        }
      }

      this.completeJob(jobId, true)
    } catch (error) {
      this.completeJob(jobId, false)
      console.error("Batch delete error:", error)
    }

    return { jobId, deleted }
  }

  /**
   * Get all jobs
   */
  static getAllJobs(): BatchJob[] {
    return Array.from(this.jobs.values())
  }

  /**
   * Clear completed jobs
   */
  static clearCompletedJobs(): number {
    let cleared = 0
    for (const [jobId, job] of this.jobs.entries()) {
      if (job.status === "completed" || job.status === "failed") {
        this.jobs.delete(jobId)
        cleared++
      }
    }
    return cleared
  }
}
