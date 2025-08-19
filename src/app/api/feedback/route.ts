import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "")

export async function POST(request: Request) {
  try {
    const { interviewResponses, aptitudeAnswers, domain } = await request.json()

    if (!interviewResponses || !aptitudeAnswers || !domain) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Format the interview responses for the AI
    const formattedInterviewResponses = interviewResponses
      .map((message: any) => `${message.role === "assistant" ? "Interviewer" : "Candidate"}: ${message.content}`)
      .join("\n\n")

    // Format the aptitude answers for the AI
    const formattedAptitudeAnswers = Object.entries(aptitudeAnswers)
      .map(([id, answer]) => `Question ${id}: ${answer}`)
      .join("\n\n")

    // Create the prompt for the AI
    const prompt = `
You are an expert technical interviewer and career coach specializing in ${domain} development.
You have just conducted a comprehensive evaluation of a candidate through an aptitude test and a virtual interview.

Here are the candidate's aptitude test answers:

${formattedAptitudeAnswers}

Here is the full interview conversation:

${formattedInterviewResponses}

Please provide a comprehensive evaluation of the candidate's performance with the following structure:

1. Overall Assessment:
 - Score (out of 100)
 - Brief summary of overall performance
 - Key strengths and areas for improvement

2. Technical Skills Assessment:
 - Score (out of 100)
 - Evaluation of technical knowledge demonstrated
 - Specific technical strengths
 - Technical gaps or areas for improvement
 - Recommendations for technical skill development

3. Communication Skills Assessment:
 - Score (out of 100)
 - Evaluation of communication clarity and effectiveness
 - Communication strengths
 - Areas for communication improvement
 - Recommendations for better communication

Format your response with clear headings and bullet points for readability.
If the candidate's answers are insufficient or unclear, provide constructive feedback on how they could improve their responses.
Be specific and actionable in your recommendations.
`

    // Call the Gemini API
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    const result = await model.generateContent(prompt)
    const text = result.response.text()

    return NextResponse.json({ result: text })
  } catch (error) {
    console.error("Error generating feedback:", error)
    return NextResponse.json({ error: "Failed to generate feedback" }, { status: 500 })
  }
}

