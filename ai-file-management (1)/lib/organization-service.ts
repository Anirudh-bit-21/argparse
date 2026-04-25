import { db } from "./db"
import { AuditService } from "./audit-service"
import fs from "fs"
import path from "path"

export interface OrganizationRule {
  id: number
  category: string
  subcategory: string
  destination_pattern: string
  enabled: boolean
}

export class OrganizationService {
  /**
   * Get organization rules
   */
  static getRules(): OrganizationRule[] {
    try {
      return db
        .prepare(
          `
        SELECT id, category, subcategory, destination_pattern, 1 as enabled
        FROM classification_rules
        WHERE destination_pattern IS NOT NULL
      `,
        )
        .all() as OrganizationRule[]
    } catch (error) {
      console.error("Error getting organization rules:", error)
      return []
    }
  }

  /**
   * Create default organization structure
   */
  static createDefaultStructure(baseDir: string): boolean {
    try {
      const categories = [
        "Academics/Marksheets",
        "Academics/Certificates",
        "Finance/Invoices",
        "Finance/Receipts",
        "Finance/Statements",
        "Personal/Documents",
        "Personal/Contracts",
        "Media/Photos",
        "Media/Videos",
        "Data/Spreadsheets",
        "Data/Presentations",
        "Unclassified/Other",
      ]

      for (const category of categories) {
        const dirPath = path.join(baseDir, category)
        if (!fs.existsSync(dirPath)) {
          fs.mkdirSync(dirPath, { recursive: true })
        }
      }

      AuditService.logAction("ORGANIZATION_STRUCTURE_CREATED", baseDir)
      return true
    } catch (error) {
      console.error("Error creating organization structure:", error)
      return false
    }
  }

  /**
   * Generate destination path based on file classification
   */
  static generateDestinationPath(baseDir: string, category: string, subcategory: string, fileName: string): string {
    const categoryDir = path.join(baseDir, category, subcategory)
    const timestamp = new Date().toISOString().split("T")[0] // YYYY-MM-DD
    const destDir = path.join(categoryDir, timestamp)

    return path.join(destDir, fileName)
  }

  /**
   * Organize a file by moving it to the appropriate directory
   */
  static organizeFile(
    fileId: number,
    sourcePath: string,
    category: string,
    subcategory: string,
    baseDir: string,
  ): { success: boolean; newPath?: string; error?: string } {
    try {
      const fileName = path.basename(sourcePath)
      const destinationPath = this.generateDestinationPath(baseDir, category, subcategory, fileName)

      // Create destination directory if it doesn't exist
      const destDir = path.dirname(destinationPath)
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true })
      }

      // Move the file
      if (fs.existsSync(sourcePath)) {
        fs.renameSync(sourcePath, destinationPath)
      }

      // Update database with new path
      db.prepare("UPDATE files SET path = ?, status = 'organized' WHERE id = ?").run(destinationPath, fileId)

      // Log the action
      AuditService.logAction("FILE_ORGANIZED", sourcePath, destinationPath, {
        category,
        subcategory,
      })

      return { success: true, newPath: destinationPath }
    } catch (error) {
      console.error("Error organizing file:", error)
      return { success: false, error: String(error) }
    }
  }

  /**
   * Organize multiple files
   */
  static organizeMultipleFiles(
    fileIds: number[],
    baseDir: string,
  ): { organized: number; failed: number; errors: string[] } {
    let organized = 0
    let failed = 0
    const errors: string[] = []

    try {
      for (const fileId of fileIds) {
        const file = db.prepare("SELECT * FROM files WHERE id = ?").get(fileId) as any

        if (!file) {
          errors.push(`File with ID ${fileId} not found`)
          failed++
          continue
        }

        const result = this.organizeFile(fileId, file.path, file.category, file.subcategory, baseDir)

        if (result.success) {
          organized++
        } else {
          errors.push(`Failed to organize ${file.name}: ${result.error}`)
          failed++
        }
      }
    } catch (error) {
      console.error("Error organizing multiple files:", error)
    }

    return { organized, failed, errors }
  }

  /**
   * Get organization statistics
   */
  static getOrganizationStats() {
    try {
      const stats = db
        .prepare(
          `
        SELECT 
          category,
          subcategory,
          COUNT(*) as file_count,
          SUM(size) as total_size,
          AVG(confidence) as avg_confidence
        FROM files
        WHERE status = 'organized'
        GROUP BY category, subcategory
        ORDER BY file_count DESC
      `,
        )
        .all() as any[]

      return stats
    } catch (error) {
      console.error("Error getting organization stats:", error)
      return []
    }
  }

  /**
   * Get unorganized files
   */
  static getUnorganizedFiles() {
    try {
      return db
        .prepare(
          `
        SELECT id, name, path, category, subcategory, confidence
        FROM files
        WHERE status = 'pending'
        ORDER BY created_at DESC
      `,
        )
        .all() as any[]
    } catch (error) {
      console.error("Error getting unorganized files:", error)
      return []
    }
  }

  /**
   * Reorganize all files (useful when rules change)
   */
  static reorganizeAll(baseDir: string): { reorganized: number; failed: number } {
    let reorganized = 0
    let failed = 0

    try {
      const files = db.prepare("SELECT id, path, category, subcategory FROM files").all() as any[]

      for (const file of files) {
        const result = this.organizeFile(file.id, file.path, file.category, file.subcategory, baseDir)

        if (result.success) {
          reorganized++
        } else {
          failed++
        }
      }
    } catch (error) {
      console.error("Error reorganizing files:", error)
    }

    return { reorganized, failed }
  }
}
