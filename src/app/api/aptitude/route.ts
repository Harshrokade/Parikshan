import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

// Validate environment variable
if (!process.env.GOOGLE_API_KEY) {
  throw new Error("GOOGLE_API_KEY is not set in the environment variables")
}

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY)

// Define an interface for the request body
interface AptitudeRequestBody {
  domain: string
  resumeAnalysis?: string
  timestamp?: number
  randomSeed?: string
  forceNew?: boolean
  instanceId?: string
}

export async function POST(request: Request) {
  try {
    // Parse and validate request body
    const body: AptitudeRequestBody = await request.json().catch((error) => {
      console.error("Error parsing request body:", error)
      throw new Error("Invalid request body format")
    })

    const {
      domain,
      resumeAnalysis,
      timestamp = Date.now(),
      randomSeed = Math.random().toString(36).substring(2, 15),
      forceNew = false,
      instanceId = "default",
    } = body

    // Get request headers for additional uniqueness
    const headers = request.headers
    const requestId = headers.get("x-request-id") || `${timestamp}-${randomSeed}`
    const forceNewHeader = headers.get("x-force-new") === "true"

    // Validate required fields
    if (!domain) {
      console.error("Missing required field: domain")
      return NextResponse.json({ error: "Missing required field: domain" }, { status: 400 })
    }

    // Check if Google API key is available
    if (!process.env.GOOGLE_API_KEY) {
      console.error("GOOGLE_API_KEY environment variable is not set")
      return NextResponse.json(
        {
          error: "API configuration error",
          message: "Google API key is not configured. Please contact support.",
        },
        { status: 500 },
      )
    }

    try {
      // Create the prompt for the AI with additional randomness
      const prompt = `
You are an expert technical interviewer specializing in ${domain} development.  
Your task is to generate **EXACTLY 10 COMPLETELY NEW multiple-choice questions (MCQs)** to assess the candidate's technical knowledge based on their domain.

#### **Instructions for Question Generation:**  
- Each question MUST be well-structured and relevant to **${domain} development**.  
- Include a **mix of theoretical and practical** questions covering:  
  1. Core concepts and fundamentals  
  2. Best practices and design patterns  
  3. Common industry challenges and solutions  
  4. Performance optimization techniques  
  5. Security considerations  
  6. Testing and debugging strategies  
  7. Tools, frameworks, and technologies  
  8. Industry standards and trends  

#### **Question Format (Strictly Follow This Format for Each Question):**  

**Question ID:** [number]  
**Question:** [Well-structured technical question]  
**Options:**  
- A) [Option 1]  
- B) [Option 2]  
- C) [Option 3]  
- D) [Option 4]  
**Correct Answer:** [Letter A/B/C/D]  
**Explanation:** [2-3 sentences explaining why this option is correct]  

#### **Additional Guidelines:**  
✅ Questions should be **challenging yet fair**  
✅ **Avoid overly specific implementation details**  
✅ Ensure all **options are plausible** (no obvious wrong answers)  
✅ Keep **explanations clear, concise, and educational**  
✅ Maintain a **consistent format and numbering**  
✅ Generate EXACTLY 10 questions, no more, no less
✅ Make sure each question is UNIQUE and not repeated
✅ Ensure questions are appropriate for ${domain} domain

CRITICAL INSTRUCTION: You MUST generate COMPLETELY NEW and UNIQUE questions that have never been generated before. DO NOT reuse questions from previous runs or standard question banks.

To ensure uniqueness, incorporate concepts related to these random topics in some of your questions (where appropriate): ${getRandomTopics()}

IMPORTANT: This is request ID ${requestId} with timestamp ${timestamp} and instance ID ${instanceId}. 
${forceNew || forceNewHeader ? "THIS IS A FORCED NEW GENERATION. DO NOT REUSE ANY PREVIOUS QUESTIONS." : ""}

Please generate the **EXACTLY 10 questions in the specified format**, ensuring they comprehensively assess the candidate's knowledge in **${domain} development**.  

IMPORTANT: Generate completely new and unique questions each time this prompt is run. Do not reuse questions from previous runs.
Current timestamp: ${timestamp}
Random seed: ${randomSeed}
`

      // Call the Gemini API with timeout
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 1.0, // Higher temperature for more randomness
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 4096, // Ensure we have enough tokens for all questions
        },
      })

      clearTimeout(timeoutId)

      // Safely extract text from the response
      const text = result.response.text() || ""

      // Parse the questions from the response
      const questions = parseQuestions(text)

      // If we couldn't parse any questions or don't have enough, try again with a more direct prompt
      if (questions.length < 10) {
        console.warn(`Only parsed ${questions.length} questions, trying again with a more direct prompt`)

        // Try again with a more direct prompt
        const retryPrompt = `
IMPORTANT: You MUST generate EXACTLY 10 multiple-choice questions about ${domain} development.

Each question MUST follow this EXACT format:

Question ID: [number]
Question: [question text]
Options:
A) [option A]
B) [option B]
C) [option C]
D) [option D]
Correct Answer: [A, B, C, or D]
Explanation: [brief explanation]

Generate 10 questions now. Make sure they are completely unique and different from any previous questions.
Timestamp: ${Date.now()}
Random seed: ${Math.random().toString(36).substring(2, 15)}
`

        const retryResult = await model.generateContent({
          contents: [{ role: "user", parts: [{ text: retryPrompt }] }],
          generationConfig: {
            temperature: 1.0,
            topP: 0.95,
            topK: 40,
            maxOutputTokens: 4096,
          },
        })

        const retryText = retryResult.response.text() || ""
        const retryQuestions = parseQuestions(retryText)

        if (retryQuestions.length >= 10) {
          // Use the retry questions if we got enough
          return NextResponse.json({
            questions: retryQuestions.slice(0, 10), // Ensure exactly 10 questions
            requestId: requestId,
            timestamp: timestamp,
          })
        } else {
          // If we still don't have enough questions, return an error
          return NextResponse.json(
            {
              error: "Failed to generate enough questions. Please try again.",
              requestId: requestId,
              timestamp: timestamp,
            },
            { status: 500 },
          )
        }
      }

      // Ensure we have exactly 10 questions
      const finalQuestions = questions.length > 10 ? questions.slice(0, 10) : questions

      return NextResponse.json({
        questions: finalQuestions,
        requestId: requestId,
        timestamp: timestamp,
      })
    } catch (aiError) {
      console.error("Error generating questions with AI:", aiError)
      // Return error message
      return NextResponse.json(
        {
          error: "Failed to generate questions. Please try again.",
          message: "The AI service is currently unavailable. Please try again later.",
        },
        { status: 503 },
      )
    }
  } catch (error) {
    console.error("Error in API route:", error)

    // More informative error handling
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred while generating questions"

    return NextResponse.json(
      {
        error: errorMessage,
        message: "There was a problem processing your request. Please try again.",
      },
      { status: 500 },
    )
  }
}

// Function to get random topics to incorporate into questions for uniqueness
function getRandomTopics() {
  const topics = [
    "quantum computing",
    "blockchain",
    "metaverse",
    "IoT security",
    "edge computing",
    "serverless architecture",
    "microservices",
    "progressive web apps",
    "WebAssembly",
    "GraphQL",
    "JAMstack",
    "headless CMS",
    "zero-trust security",
    "containerization",
    "service mesh",
    "event-driven architecture",
    "low-code platforms",
    "AI ethics",
    "augmented reality",
    "digital twins",
    "Web3",
    "sustainable computing",
    "biometric authentication",
    "5G applications",
    "real-time analytics",
    "federated learning",
    "DevSecOps",
    "chaos engineering",
    "observability",
    "API-first design",
    // Add more unique topics for each run
    `topic-${Date.now()}`,
    `concept-${Math.random().toString(36).substring(2, 7)}`,
    `technology-${Math.random().toString(36).substring(2, 7)}`,
  ]

  // Select 5-7 random topics
  const numTopics = Math.floor(Math.random() * 3) + 5
  const selectedTopics = []

  for (let i = 0; i < numTopics; i++) {
    const randomIndex = Math.floor(Math.random() * topics.length)
    selectedTopics.push(topics[randomIndex])
    topics.splice(randomIndex, 1) // Remove selected topic to avoid duplicates
  }

  return selectedTopics.join(", ")
}

// Let's improve the question parsing to ensure we're getting valid questions
function parseQuestions(text: string) {
  const questions: any[] = []
  const questionBlocks = text.split(/(?=Question ID:)/)

  questionBlocks.forEach((block, index) => {
    if (!block.trim()) return

    try {
      // Extract question components with more flexible regex patterns
      const idMatch = block.match(/Question ID:?\s*(\d+)/i)
      const questionMatch = block.match(/Question:?\s*(.+?)(?=Options:|$)/is)
      const optionsMatch = block.match(/Options:?\s*((?:.|\n)*?)(?=Correct Answer:|$)/is)
      const correctAnswerMatch = block.match(/Correct Answer:?\s*([A-D])/i)
      const explanationMatch = block.match(/Explanation:?\s*(.+?)(?=(?:\n\s*\n)|$)/is)

      if (idMatch && questionMatch && optionsMatch && correctAnswerMatch) {
        // Extract options, handling different formats
        const optionsText = optionsMatch[1].trim()
        let options: string[] = []

        // Try to match lettered options (A, B, C, D)
        const letterMatches = optionsText.match(/[A-D]\)\s*(.+?)(?=(?:[A-D]\))|$)/gs)

        if (letterMatches) {
          options = letterMatches.map((opt) => opt.replace(/^[A-D]\)\s*/, "").trim())
        } else {
          // Fallback to splitting by newlines
          options = optionsText
            .split(/\n/)
            .map((opt) => opt.replace(/^-\s*/, "").trim())
            .filter((opt) => opt.length > 0)
        }

        // Convert letter answer (A, B, C, D) to index (0, 1, 2, 3)
        const letterToIndex = { A: 0, B: 1, C: 2, D: 3 }
        const answerIndex = letterToIndex[correctAnswerMatch[1]] || 0

        // Ensure we have a valid question with all required fields
        if (options.length >= 2 && questionMatch[1].trim()) {
          questions.push({
            id: Number.parseInt(idMatch[1]) || index + 1,
            question: questionMatch[1].trim(),
            options: options,
            correctAnswer: answerIndex,
            explanation: explanationMatch ? explanationMatch[1].trim() : "No explanation provided.",
            uniqueId: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}-${index}`,
          })
        }
      }
    } catch (error) {
      console.error("Error parsing question block:", error)
      // Continue to next question if there's an error
    }
  })

  return questions
}

// Add explicit export for route handlers
export const runtime = "edge" // Optional: for edge runtime compatibility
