import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

// Validate environment variable
if (!process.env.GOOGLE_API_KEY) {
  throw new Error("GOOGLE_API_KEY is not set in the environment variables")
}

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY)

// Define an interface for the request body
interface CourseRequestBody {
  resumeAnalysis?: string
  aptitudeFeedback?: string
  interviewFeedback?: string
  domain: string
}

export async function POST(request: Request) {
  try {
    // Parse and validate request body
    const body: CourseRequestBody = await request.json()
    const { resumeAnalysis, aptitudeFeedback, interviewFeedback, domain } = body

    // Validate required fields
    if (!domain) {
      return NextResponse.json({ error: "Missing required field: domain" }, { status: 400 })
    }

    // Create the prompt for the AI
    const prompt = `
You are an expert career development advisor specializing in the tech industry.
Based on the candidate's domain (${domain}) and the provided feedback, suggest comprehensive online courses that would help them improve their skills and career prospects.

${resumeAnalysis ? `Resume Analysis Feedback: ${resumeAnalysis}` : ""}
${aptitudeFeedback ? `Aptitude Test Feedback: ${aptitudeFeedback}` : ""}
${interviewFeedback ? `Interview Feedback: ${interviewFeedback}` : ""}

Please provide course suggestions in the following categories:

1. Technical Skills:
   - Suggest 4 free courses to improve technical skills relevant to ${domain}
   - For each course, provide:
     Course Title: [Title without any asterisks]
     Provider: [Provider Name]
     Description: [2-3 sentences without any asterisks]
     Level: [Beginner/Intermediate/Advanced]
     Duration: [X hours/weeks]
     Prerequisites: [if any]
     Topics: [Key topics covered]
     URL: [Course URL]
     Rating: [X.X/5.0] (if available)

2. Soft Skills:
   - Suggest 4 free courses to improve soft skills relevant to tech professionals
   - For each course, provide:
     Course Title: [Title without any asterisks]
     Provider: [Provider Name]
     Description: [2-3 sentences without any asterisks]
     Level: [Beginner/Intermediate/Advanced]
     Duration: [X hours/weeks]
     Topics: [Key topics covered]
     URL: [Course URL]
     Rating: [X.X/5.0] (if available)

3. Career Development:
   - Suggest 4 free courses to improve career prospects in ${domain}
   - For each course, provide:
     Course Title: [Title without any asterisks]
     Provider: [Provider Name]
     Description: [2-3 sentences without any asterisks]
     Level: [Beginner/Intermediate/Advanced]
     Duration: [X hours/weeks]
     Topics: [Key topics covered]
     URL: [Course URL]
     Rating: [X.X/5.0] (if available)

4. Industry-Specific Skills:
   - Suggest 4 free courses specific to ${domain} industry trends and best practices
   - For each course, provide:
     Course Title: [Title without any asterisks]
     Provider: [Provider Name]
     Description: [2-3 sentences without any asterisks]
     Level: [Beginner/Intermediate/Advanced]
     Duration: [X hours/weeks]
     Topics: [Key topics covered]
     URL: [Course URL]
     Rating: [X.X/5.0] (if available)

Guidelines:
- Do not use any asterisks (*) in the response
- Only include free courses from reputable providers
- Prioritize courses with good ratings and reviews
- Include a mix of beginner and advanced courses
- Focus on practical, hands-on learning
- Include courses that cover both theoretical and practical aspects
- Consider current industry trends and demands
- Include courses that offer certificates (even if paid)

Format your response with clear headings and bullet points for readability.
For each course, strictly follow the format above without any asterisks or special characters.
`
    // Call the Gemini API
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    const result = await model.generateContent(prompt)
    
    // Safely extract text from the response
    const text = result.response.text() || "No course suggestions generated."

    return NextResponse.json({ result: text })
  } catch (error) {
    console.error("Error generating course suggestions:", error)
    
    // More informative error handling
    const errorMessage = error instanceof Error 
      ? error.message 
      : "An unknown error occurred while generating course suggestions"

    return NextResponse.json({ 
      error: errorMessage 
    }, { status: 500 })
  }
}

// Add explicit export for route handlers
export const runtime = 'edge' // Optional: for edge runtime compatibility