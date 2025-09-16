import { NextResponse } from "next/server"

// In-memory storage for results (in production, use a proper database)
let results: any[] = []

export async function GET() {
  console.log("[v0] Admin API GET request - current results count:", results.length)

  // Calculate stats
  const totalParticipants = results.length
  const averageScore = results.length > 0 ? results.reduce((sum, r) => sum + r.score, 0) / results.length : 0
  const averageTime = results.length > 0 ? results.reduce((sum, r) => sum + r.completionTime, 0) / results.length : 0
  const completionRate =
    results.length > 0 ? (results.filter((r) => r.score === r.totalQuestions).length / results.length) * 100 : 0

  const languageBreakdown = {
    javascript: results.filter((r) => r.language === "javascript").length,
    python: results.filter((r) => r.language === "python").length,
    c: results.filter((r) => r.language === "c").length,
  }

  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
  const activeParticipants = results.filter((r) => r.timestamp > fiveMinutesAgo).length

  return NextResponse.json({
    results,
    stats: {
      totalParticipants,
      averageScore,
      averageTime,
      completionRate,
      activeParticipants,
      languageBreakdown, // Include language breakdown in stats
    },
  })
}

export async function POST(request: Request) {
  try {
    const result = await request.json()
    console.log("[v0] Admin API POST request received:", {
      name: result.name,
      email: result.email,
      language: result.language,
      score: result.score,
      isComplete: result.isComplete,
    })

    // Add timestamp and unique ID
    const newResult = {
      ...result,
      id: Date.now().toString(),
      timestamp: Date.now(),
    }

    results = results.filter((r) => r.email !== result.email)

    // Add new result
    results.push(newResult)

    console.log("[v0] Result saved. Total results:", results.length)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error saving result:", error)
    return NextResponse.json({ error: "Failed to save result" }, { status: 500 })
  }
}
