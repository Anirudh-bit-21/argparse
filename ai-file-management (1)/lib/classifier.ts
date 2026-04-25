import { db } from "./db"

export interface FileClassification {
  category: string
  subcategory: string
  confidence: number
  keywords: string[]
}

const DEFAULT_RULES: Record<string, FileClassification> = {
  marksheet: {
    category: "Academics",
    subcategory: "Marksheets",
    confidence: 0.95,
    keywords: ["marksheet", "grade", "score", "result", "semester", "transcript", "gpa"],
  },
  invoice: {
    category: "Finance",
    subcategory: "Invoices",
    confidence: 0.95,
    keywords: ["invoice", "bill", "amount", "payment", "total", "invoice#", "inv-"],
  },
  receipt: {
    category: "Finance",
    subcategory: "Receipts",
    confidence: 0.9,
    keywords: ["receipt", "purchased", "amount", "date", "store", "transaction", "receipt#"],
  },
  resume: {
    category: "Personal",
    subcategory: "Documents",
    confidence: 0.9,
    keywords: ["resume", "cv", "curriculum vitae", "experience", "education", "skills", "employment"],
  },
  contract: {
    category: "Personal",
    subcategory: "Documents",
    confidence: 0.85,
    keywords: ["contract", "agreement", "terms", "conditions", "signature", "legal", "clause"],
  },
  photo: {
    category: "Media",
    subcategory: "Photos",
    confidence: 0.9,
    keywords: ["photo", "image", "picture", "jpg", "jpeg", "png", "photograph"],
  },
  video: {
    category: "Media",
    subcategory: "Videos",
    confidence: 0.9,
    keywords: ["video", "movie", "mp4", "avi", "mov", "mkv", "film"],
  },
  spreadsheet: {
    category: "Data",
    subcategory: "Spreadsheets",
    confidence: 0.9,
    keywords: ["spreadsheet", "excel", "xls", "xlsx", "csv", "data", "table"],
  },
  presentation: {
    category: "Data",
    subcategory: "Presentations",
    confidence: 0.9,
    keywords: ["presentation", "ppt", "pptx", "slide", "keynote", "deck"],
  },
}

export function classifyFile(fileName: string, extractedText = "", fileType = ""): FileClassification {
  const lowerName = fileName.toLowerCase()
  const lowerText = extractedText.toLowerCase()
  const combined = `${lowerName} ${lowerText}`

  let bestMatch: FileClassification | null = null
  let bestScore = 0

  // Check against default rules
  for (const [key, rule] of Object.entries(DEFAULT_RULES)) {
    let score = 0

    // Check keywords with weighted scoring
    for (const keyword of rule.keywords) {
      if (combined.includes(keyword)) {
        // Keywords in filename get higher weight
        if (lowerName.includes(keyword)) {
          score += 0.3
        } else {
          score += 0.15
        }
      }
    }

    // Check file extension
    if (fileType && rule.keywords.some((k) => fileType.includes(k))) {
      score += 0.2
    }

    if (score > bestScore) {
      bestScore = score
      bestMatch = rule
    }
  }

  if (bestMatch && bestScore > 0.2) {
    return {
      ...bestMatch,
      confidence: Math.min(bestScore, 0.95),
    }
  }

  // Default classification
  return {
    category: "Unclassified",
    subcategory: "Other",
    confidence: 0.3,
    keywords: [],
  }
}

export function saveClassification(fileId: number, classification: FileClassification) {
  db.prepare(
    `
    UPDATE files 
    SET category = ?, subcategory = ?, confidence = ?, status = 'organized'
    WHERE id = ?
  `,
  ).run(classification.category, classification.subcategory, classification.confidence, fileId)
}

export function getCustomRules(): Record<string, FileClassification> {
  try {
    const rules = db.prepare("SELECT * FROM classification_rules").all() as any[]

    const customRules: Record<string, FileClassification> = {}
    for (const rule of rules) {
      customRules[rule.id] = {
        category: rule.category,
        subcategory: rule.subcategory,
        confidence: 0.8,
        keywords: rule.keywords ? rule.keywords.split(",").map((k: string) => k.trim()) : [],
      }
    }

    return customRules
  } catch (error) {
    console.error("Error getting custom rules:", error)
    return {}
  }
}

export function addCustomRule(
  category: string,
  subcategory: string,
  keywords: string[],
  filePatterns: string[] = [],
): boolean {
  try {
    db.prepare(
      `
      INSERT INTO classification_rules (category, subcategory, keywords, file_patterns, priority)
      VALUES (?, ?, ?, ?, ?)
    `,
    ).run(category, subcategory, keywords.join(","), filePatterns.join(","), 1)

    return true
  } catch (error) {
    console.error("Error adding custom rule:", error)
    return false
  }
}
