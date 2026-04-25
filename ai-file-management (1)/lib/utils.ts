import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
}

export function getFileExtension(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() || ""
}

export function getFileType(fileName: string): string {
  const ext = getFileExtension(fileName)

  const typeMap: Record<string, string> = {
    // Documents
    pdf: "document",
    doc: "document",
    docx: "document",
    txt: "document",
    xlsx: "document",
    xls: "document",
    ppt: "document",
    pptx: "document",
    // Images
    jpg: "image",
    jpeg: "image",
    png: "image",
    gif: "image",
    webp: "image",
    // Code
    js: "code",
    ts: "code",
    tsx: "code",
    jsx: "code",
    py: "code",
    java: "code",
    // Archives
    zip: "archive",
    rar: "archive",
    "7z": "archive",
  }

  return typeMap[ext] || "other"
}
