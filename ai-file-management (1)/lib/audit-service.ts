import { db } from "./db"

export interface AuditLogEntry {
  id: number
  action: string
  source_path: string | null
  destination_path: string | null
  details: string | null
  created_at: string
}

export class AuditService {
  /**
   * Log an action to the audit log
   */
  static logAction(
    action: string,
    sourcePath?: string,
    destinationPath?: string,
    details?: Record<string, any>,
  ): boolean {
    try {
      db.prepare(
        `
        INSERT INTO audit_log (action, source_path, destination_path, details)
        VALUES (?, ?, ?, ?)
      `,
      ).run(action, sourcePath || null, destinationPath || null, details ? JSON.stringify(details) : null)

      return true
    } catch (error) {
      console.error("Error logging action:", error)
      return false
    }
  }

  /**
   * Get audit logs
   */
  static getLogs(limit = 100): AuditLogEntry[] {
    try {
      return db.prepare("SELECT * FROM audit_log ORDER BY created_at DESC LIMIT ?").all(limit) as AuditLogEntry[]
    } catch (error) {
      console.error("Error getting audit logs:", error)
      return []
    }
  }

  /**
   * Get logs for a specific file
   */
  static getLogsForFile(filePath: string): AuditLogEntry[] {
    try {
      return db
        .prepare(
          `
        SELECT * FROM audit_log 
        WHERE source_path = ? OR destination_path = ?
        ORDER BY created_at DESC
      `,
        )
        .all(filePath, filePath) as AuditLogEntry[]
    } catch (error) {
      console.error("Error getting file logs:", error)
      return []
    }
  }

  /**
   * Clear old logs (older than days)
   */
  static clearOldLogs(days = 30): number {
    try {
      const result = db
        .prepare(
          `
        DELETE FROM audit_log 
        WHERE created_at < datetime('now', '-' || ? || ' days')
      `,
        )
        .run(days)

      return result.changes
    } catch (error) {
      console.error("Error clearing logs:", error)
      return 0
    }
  }
}
