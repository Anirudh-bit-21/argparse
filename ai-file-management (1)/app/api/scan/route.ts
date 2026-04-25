import { FileService } from "@/lib/file-service"
import { db } from "@/lib/db"

export async function POST(request: Request) {
  try {
    // For demo purposes, we'll add some sample files to the database
    const sampleFiles = [
      {
        name: "Invoice_2024_01.pdf",
        path: "/documents/invoices/Invoice_2024_01.pdf",
        extractedText: "Invoice #2024-001 Amount: $1,500 Date: January 15, 2024",
      },
      {
        name: "Marksheet_Semester1.pdf",
        path: "/documents/academics/Marksheet_Semester1.pdf",
        extractedText: "Marksheet Semester 1 Grade: A+ Score: 95%",
      },
      {
        name: "Receipt_Amazon.pdf",
        path: "/documents/receipts/Receipt_Amazon.pdf",
        extractedText: "Receipt from Amazon Purchase amount: $250 Date: February 1, 2024",
      },
      {
        name: "Resume_John_Doe.pdf",
        path: "/documents/personal/Resume_John_Doe.pdf",
        extractedText: "Resume John Doe Experience: 5 years Software Engineer Skills: React, Node.js",
      },
      {
        name: "Contract_Agreement.pdf",
        path: "/documents/personal/Contract_Agreement.pdf",
        extractedText: "Contract Agreement Terms and Conditions Signature required",
      },
    ]

    let added = 0
    for (const file of sampleFiles) {
      try {
        // Check if file already exists
        const existing = db.prepare("SELECT id FROM files WHERE path = ?").get(file.path)
        if (!existing) {
          FileService.addFile(file.path, file.extractedText)
          added++
        }
      } catch (error) {
        console.error(`Error adding file ${file.name}:`, error)
      }
    }

    return Response.json({
      success: true,
      message: `Scan completed. Added ${added} new files.`,
      added,
    })
  } catch (error) {
    console.error("Scan error:", error)
    return Response.json({ error: "Scan failed" }, { status: 500 })
  }
}
