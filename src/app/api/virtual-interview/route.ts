import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "")

// Define the expected request body structure
type InterviewRequest = {
  messages: {
    role: "user" | "assistant"
    content: string
  }[]
  domain: string
}

export async function POST(request: NextRequest) {
  try {
    // Parse the request body
    const body: InterviewRequest = await request.json()
    const { messages, domain } = body

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Invalid request: messages array is required" }, { status: 400 })
    }

    // Get the last user message
    const lastUserMessage = [...messages].reverse().find((msg) => msg.role === "user")

    if (!lastUserMessage) {
      return NextResponse.json({ error: "No user message found" }, { status: 400 })
    }

    try {
      // Try to generate an AI response first
      const response = await generateAIInterviewResponse(lastUserMessage.content, domain, messages)
      return NextResponse.json({ response })
    } catch (error) {
      console.error("Error generating AI interview response:", error)

      // Fallback to rule-based responses if AI generation fails
      const fallbackResponse = generateRuleBasedResponse(lastUserMessage.content, domain, messages.length)
      return NextResponse.json({ response: fallbackResponse })
    }
  } catch (error) {
    console.error("Error processing interview request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * Generate an AI-powered interview response using Gemini
 */
async function generateAIInterviewResponse(
  userMessage: string,
  domain: string,
  messageHistory: any[],
): Promise<string> {
  // Format the conversation history for the AI
  const formattedHistory = messageHistory
    .map((msg) => `${msg.role === "assistant" ? "Interviewer" : "Candidate"}: ${msg.content}`)
    .join("\n\n")

  // Create the prompt for the AI
  const prompt = `
    You are an expert technical interviewer specializing in ${domain} development.
    You are conducting a job interview with a candidate.
    
    Here is the conversation history so far:
    ${formattedHistory}
    
    The candidate just said: "${userMessage}"
    
    Please provide your next interview question or response. Keep it conversational but professional.
    IMPORTANT: Your response MUST be concise (1-2 sentences maximum) and suitable for beginner to intermediate level candidates.
    If this is nearing the end of the interview (after about 3 exchanges), consider wrapping up with a final question or thank the candidate.
    Your response should be a single paragraph without any role prefixes.
    
    Make sure your response is:
    1. Very concise and direct (maximum 2 lines)
    2. Focused on ${domain} development topics
    3. Appropriate for beginner to intermediate skill levels
    4. Encouraging and professional in tone
  `

  // Call the Gemini API
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
  const result = await model.generateContent(prompt)
  return result.response.text() || "Thank you for your response. Let's move on to the next question."
}

/**
 * Generate a rule-based interview response as a fallback
 * This is the original implementation that will be used if the AI generation fails
 */
function generateRuleBasedResponse(userMessage: string, domain: string, messageCount: number): string {
  // Simple keyword detection for demonstration purposes
  const userMessageLower = userMessage.toLowerCase()

  // Check if this might be the last question (based on message count)
  if (messageCount > 6) {
    // Reduced from 8 to 6 to account for 3 questions
    return "Thank you for your response. That concludes our technical questions."
  }

  // Check for common keywords to generate contextual responses
  if (userMessageLower.includes("experience") || userMessageLower.includes("worked on")) {
    return `That's interesting. Could you share a specific challenge you faced in ${domain}?`
  }

  if (userMessageLower.includes("challenge") || userMessageLower.includes("difficult")) {
    return "How did that experience shape your approach to similar problems now?"
  }

  if (userMessageLower.includes("team") || userMessageLower.includes("collaborate")) {
    return "Can you share an example of how you've successfully worked in a team environment?"
  }

  // Domain-specific responses
  if (domain === "frontend") {
    return "How do you approach optimizing performance in your frontend applications?"
  } else if (domain === "backend") {
    return "How do you ensure the security and scalability of your backend systems?"
  } else if (domain === "fullstack") {
    return "How do you balance frontend and backend priorities in your projects?"
  } else if (domain === "data-science") {
    return "How do you validate your models and ensure they're producing reliable results?"
  }

  // Default response if no specific patterns are matched
  return "How do you approach problem-solving when faced with a technical challenge?"
}
