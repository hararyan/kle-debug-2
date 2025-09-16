import { createClient } from "@supabase/supabase-js"
import { type NextRequest, NextResponse } from "next/server"

const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin.from("questions").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching questions:", error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transform database format to Question interface
    const questions =
      data?.map((q: any) => ({
        id: q.id,
        title: q.title || "Untitled Question",
        language: q.buggy_code?.language || "javascript",
        description: q.description || "",
        buggyCode: q.buggy_code?.code || "",
        correctCode: q.buggy_code?.correctCode || "",
        testCases: q.test_cases || [],
        difficulty: q.buggy_code?.difficulty || "easy",
        createdAt: q.created_at || new Date().toISOString(),
        createdBy: "admin",
      })) || []

    return NextResponse.json({ questions })
  } catch (error) {
    console.error("Error in questions API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const question = await request.json()

    const { error } = await supabaseAdmin.from("questions").insert({
      title: question.title,
      description: question.description,
      buggy_code: {
        language: question.language,
        code: question.buggyCode,
        correctCode: question.correctCode,
        difficulty: question.difficulty,
      },
      test_cases: question.testCases,
      question_number: Math.floor(Math.random() * 1000) + 1,
    })

    if (error) {
      console.error("Error saving question:", error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in POST questions API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const questionId = searchParams.get("id")

    if (!questionId) {
      return NextResponse.json({ error: "Question ID required" }, { status: 400 })
    }

    const { error } = await supabaseAdmin.from("questions").delete().eq("id", questionId)

    if (error) {
      console.error("Error deleting question:", error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in DELETE questions API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
