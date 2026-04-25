import { db } from "./db"

export interface FileMetadata {
  mimeType?: string
  encoding?: string
  language?: string
  wordCount?: number
  pageCount?: number
  [key: string]: any
}

export class FileProcessor {
  /**
   * Extract text from file content (simplified version)
   */
  static extractText(fileName: string, content: string): string {
    // Remove common file markers and clean up text
    const text = content
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "") // Remove control characters
      .replace(/\s+/g, " ") // Normalize whitespace
      .trim()

    return text.substring(0, 5000) // Limit to 5000 chars
  }

  /**
   * Extract metadata from file
   */
  static extractMetadata(fileName: string, fileSize: number, fileType: string): FileMetadata {
    const metadata: FileMetadata = {
      mimeType: this.getMimeType(fileType),
      fileSize,
      fileType,
    }

    // Estimate word count based on file size (rough estimate)
    if (fileType.match(/\.(txt|md|doc|docx)$/i)) {
      metadata.wordCount = Math.floor(fileSize / 5) // Rough estimate: 5 bytes per word
    }

    // Detect language (simplified)
    if (fileName.includes("_en") || fileName.includes("_english")) {
      metadata.language = "en"
    } else if (fileName.includes("_es") || fileName.includes("_spanish")) {
      metadata.language = "es"
    } else if (fileName.includes("_fr") || fileName.includes("_french")) {
      metadata.language = "fr"
    }

    return metadata
  }

  /**
   * Get MIME type from file extension
   */
  static getMimeType(fileType: string): string {
    const mimeTypes: Record<string, string> = {
      ".pdf": "application/pdf",
      ".txt": "text/plain",
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".xls": "application/vnd.ms-excel",
      ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".zip": "application/zip",
      ".csv": "text/csv",
    }

    return mimeTypes[fileType.toLowerCase()] || "application/octet-stream"
  }

  /**
   * Validate file before processing
   */
  static validateFile(fileName: string, fileSize: number): { valid: boolean; error?: string } {
    // Check file size (max 100MB)
    if (fileSize > 100 * 1024 * 1024) {
      return { valid: false, error: "File size exceeds 100MB limit" }
    }

    // Check for suspicious file names
    if (fileName.includes("..") || fileName.includes("/") || fileName.includes("\\")) {
      return { valid: false, error: "Invalid file name" }
    }

    // Check for empty files
    if (fileSize === 0) {
      return { valid: false, error: "File is empty" }
    }

    return { valid: true }
  }

  /**
   * Generate file hash (simplified)
   */
  static generateFileHash(fileName: string, fileSize: number): string {
    // Simple hash based on filename and size
    const str = `${fileName}${fileSize}`
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convert to 32bit integer
    }
    return Math.abs(hash).toString(16)
  }

  /**
   * Check for duplicate files
   */
  static checkDuplicate(fileName: string, fileSize: number): boolean {
    try {
      const existing = db.prepare("SELECT id FROM files WHERE name = ? AND size = ?").get(fileName, fileSize)

      return !!existing
    } catch (error) {
      console.error("Error checking duplicate:", error)
      return false
    }
  }
}
