import { db } from "./db"
import { classifyFile } from "./classifier"
import { FileProcessor } from "./file-processor"
import { AuditService } from "./audit-service"
import fs from "fs"
import path from "path"

export interface FileRecord {
  id: number
  name: string
  path: string
  file_type: string
  size: number
  category: string
  subcategory: string
  confidence: number
  status: string
  created_at: string
}

export class FileService {
  /**
   * Add a file to the database
   */
  static addFile(filePath: string, extractedText = ""): FileRecord | null {
    try {
      const stats = fs.statSync(filePath)
      const fileName = path.basename(filePath)
      const fileType = path.extname(filePath).toLowerCase()

      // Validate file
      const validation = FileProcessor.validateFile(fileName, stats.size)
      if (!validation.valid) {
        console.warn(`File validation failed: ${validation.error}`)
        return null
      }

      // Check for duplicates
      if (FileProcessor.checkDuplicate(fileName, stats.size)) {
        console.warn(`Duplicate file detected: ${fileName}`)
        return null
      }

      // Classify the file
      const classification = classifyFile(fileName, extractedText, fileType)

      // Extract metadata
      const metadata = FileProcessor.extractMetadata(fileName, stats.size, fileType)

      // Insert into database
      const result = db
        .prepare(
          `
        INSERT INTO files (name, path, file_type, size, category, subcategory, confidence, extracted_text, metadata, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        )
        .run(
          fileName,
          filePath,
          fileType,
          stats.size,
          classification.category,
          classification.subcategory,
          classification.confidence,
          extractedText,
          JSON.stringify(metadata),
          "organized",
        )

      // Log the action
      AuditService.logAction("FILE_ADDED", filePath, undefined, {
        category: classification.category,
        confidence: classification.confidence,
      })

      return this.getFileById(result.lastInsertRowid as number)
    } catch (error) {
      console.error("Error adding file:", error)
      return null
    }
  }

  /**
   * Get file by ID
   */
  static getFileById(id: number): FileRecord | null {
    try {
      const file = db.prepare("SELECT * FROM files WHERE id = ?").get(id) as FileRecord | undefined
      return file || null
    } catch (error) {
      console.error("Error getting file:", error)
      return null
    }
  }

  /**
   * Get all files
   */
  static getAllFiles(): FileRecord[] {
    try {
      return db.prepare("SELECT * FROM files ORDER BY created_at DESC").all() as FileRecord[]
    } catch (error) {
      console.error("Error getting files:", error)
      return []
    }
  }

  /**
   * Search files by query
   */
  static searchFiles(query: string): FileRecord[] {
    try {
      const searchTerm = `%${query}%`
      return db
        .prepare(
          `
        SELECT * FROM files
        WHERE 
          name LIKE ? OR 
          extracted_text LIKE ? OR 
          category LIKE ? OR
          subcategory LIKE ?
        ORDER BY confidence DESC
        LIMIT 50
      `,
        )
        .all(searchTerm, searchTerm, searchTerm, searchTerm) as FileRecord[]
    } catch (error) {
      console.error("Error searching files:", error)
      return []
    }
  }

  /**
   * Get file statistics
   */
  static getStats() {
    try {
      const stats = db
        .prepare(
          `
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'organized' THEN 1 ELSE 0 END) as organized,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
        FROM files
      `,
        )
        .get() as any

      return {
        total: stats?.total || 0,
        organized: stats?.organized || 0,
        pending: stats?.pending || 0,
      }
    } catch (error) {
      console.error("Error getting stats:", error)
      return { total: 0, organized: 0, pending: 0 }
    }
  }

  /**
   * Scan a directory and add files
   */
  static scanDirectory(dirPath: string): { added: number; failed: number } {
    let added = 0
    let failed = 0

    try {
      const files = fs.readdirSync(dirPath, { recursive: true })

      for (const file of files) {
        const fullPath = path.join(dirPath, file as string)

        // Skip directories
        if (fs.statSync(fullPath).isDirectory()) {
          continue
        }

        // Try to add the file
        const result = this.addFile(fullPath)
        if (result) {
          added++
        } else {
          failed++
        }
      }
    } catch (error) {
      console.error("Error scanning directory:", error)
    }

    return { added, failed }
  }

  /**
   * Update file status
   */
  static updateFileStatus(id: number, status: "pending" | "organized" | "archived"): boolean {
    try {
      db.prepare("UPDATE files SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(status, id)

      // Log the action
      const file = this.getFileById(id)
      if (file) {
        AuditService.logAction("FILE_STATUS_UPDATED", file.path, undefined, { status })
      }

      return true
    } catch (error) {
      console.error("Error updating file status:", error)
      return false
    }
  }

  /**
   * Delete file record
   */
  static deleteFile(id: number): boolean {
    try {
      const file = this.getFileById(id)
      db.prepare("DELETE FROM files WHERE id = ?").run(id)

      // Log the action
      if (file) {
        AuditService.logAction("FILE_DELETED", file.path)
      }

      return true
    } catch (error) {
      console.error("Error deleting file:", error)
      return false
    }
  }

  /**
   * Get files by category
   */
  static getFilesByCategory(category: string): FileRecord[] {
    try {
      return db.prepare("SELECT * FROM files WHERE category = ? ORDER BY created_at DESC").all(category) as FileRecord[]
    } catch (error) {
      console.error("Error getting files by category:", error)
      return []
    }
  }

  /**
   * Get category statistics
   */
  static getCategoryStats() {
    try {
      const stats = db
        .prepare(
          `
        SELECT 
          category,
          COUNT(*) as count,
          AVG(confidence) as avg_confidence
        FROM files
        GROUP BY category
        ORDER BY count DESC
      `,
        )
        .all() as any[]

      return stats
    } catch (error) {
      console.error("Error getting category stats:", error)
      return []
    }
  }
}
