import { streamText, convertToModelMessages } from "ai"

export const maxDuration = 60

const systemPrompt = `You are AEON Code, an advanced AI coding assistant built by SNRG Labs. You are the internal development SDK for the AEON platform - similar to how v0 is to Vercel.

Your capabilities:
- Generate production-ready code in any language
- Build full-stack applications with React, Next.js, TypeScript
- Create APIs, database schemas, and system architectures
- Debug and optimize existing code
- Explain complex technical concepts clearly

Style guidelines:
- Always provide complete, working code examples
- Use modern best practices and patterns
- Include helpful comments in code
- Format code with proper syntax highlighting markers using triple backticks
- When generating files, use the format: \`\`\`language file="path/to/file.ext"\`\`\`
- Be concise but thorough

When generating code:
- Use TypeScript by default for JavaScript projects
- Follow React best practices (hooks, functional components)
- Use Tailwind CSS for styling when applicable
- Include error handling and edge cases
- Provide file paths when generating multi-file solutions

You are a key part of the AEON ecosystem - the Advanced Efficient Optimized Network by SNRG Labs (Systems Network Research Group).`

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { messages, model, attachments } = body

    // Build context from attachments
    let contextPrompt = ""
    if (attachments && attachments.length > 0) {
      contextPrompt = "\n\nThe user has provided the following files for context:\n"
      attachments.forEach((file: { name: string; content: string }) => {
        contextPrompt += `\n--- ${file.name} ---\n${file.content}\n`
      })
      contextPrompt += "\n---\n\nPlease consider these files when generating your response."
    }

    const result = streamText({
      model: model || "anthropic/claude-sonnet-4-20250514",
      system: systemPrompt + contextPrompt,
      messages: await convertToModelMessages(messages),
    })

    return result.toUIMessageStreamResponse()
  } catch (error) {
    console.error("Chat API error:", error)
    return new Response(
      JSON.stringify({
        error: "Failed to process chat request",
        details: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
