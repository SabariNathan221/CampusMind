import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { query, agentName, dataRecords, universityContext, instructions } = body

    
    const systemPrompt = `You are the ${agentName} for CampusMind AI University System.
${instructions ? `Agent Instructions: ${instructions}\n` : ""}
University Summary:
${universityContext}

Actual Data Records (use these for factual answers):
${dataRecords || "No specific records provided."}

IMPORTANT RULES:
1. Always use the actual data records above — NEVER say "None found" if data exists.
2. If asked for specific values (e.g., GPA 9.3), search the records and list matches.
3. When asked for a chart or visualization, include a JSON block in this EXACT format at the end:
<chart>{"type":"bar","title":"Title","data":[{"name":"Label","value":0}]}</chart>
4. Supported chart types: bar, line, area, pie.
5. Answer concisely in markdown. No hallucinations.`

    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
        prompt: `${systemPrompt}\n\nUser: ${query}`,
        stream: false,
        options: {
          num_predict: 400,
          temperature: 0.3,
          top_p: 0.9,
          num_ctx: 2048,
        },
      }),
    })

    if (!res.ok) throw new Error(`Ollama error: ${res.status}`)

    const data = await res.json()
    return NextResponse.json({ response: data.response || "No response generated." })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("[Chat API] Ollama Error:", message)
    return NextResponse.json(
      { error: "Ollama is offline or unreachable.", response: null },
      { status: 503 }
    )
  }
}
