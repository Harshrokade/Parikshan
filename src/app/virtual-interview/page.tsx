"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Send, Mic, MicOff, User, Bot, ArrowRight, Loader2, AlertTriangle, PauseCircle, PlayCircle } from "lucide-react"
import { Footer } from "@/components/footer"
import { useUserStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"
import { AIInterviewerAvatar } from "@/components/ai-interviewer-avatar"

// Speech synthesis state
enum SpeechState {
  IDLE = "idle",
  SPEAKING = "speaking",
  PAUSED = "paused",
  ERROR = "error",
}

// Improved type definitions
type Domain = "frontend" | "backend" | "fullstack" | "data-science"

type Message = {
  role: "user" | "assistant"
  content: string
}

// Speech recognition states
enum RecordingState {
  INACTIVE = "inactive",
  ACTIVE = "active",
  PAUSED = "paused",
  PROCESSING = "processing",
  ERROR = "error",
}

// Sample interview questions by domain - concise, beginner/intermediate friendly
const interviewQuestions: Record<Domain, string[]> = {
  frontend: [
    "What's the difference between let and const in JavaScript?",
    "Explain how CSS flexbox works in one or two sentences.",
    "What are React hooks and why are they useful?",
  ],
  backend: [
    "What is a RESTful API and why is it important?",
    "Explain the difference between SQL and NoSQL databases.",
    "What are middleware functions in Express.js?",
  ],
  fullstack: [
    "How do you handle CORS issues in a web application?",
    "What's the difference between server-side and client-side rendering?",
    "Explain JWT authentication in one or two sentences.",
  ],
  "data-science": [
    "What's the difference between supervised and unsupervised learning?",
    "Explain what overfitting means and how to prevent it.",
    "What is feature selection and why is it important?",
  ],
}

// Maximum recording time in seconds (2 minutes)
const MAX_RECORDING_TIME = 120

// Label component for form fields
function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
    >
      {children}
    </label>
  )
}

// No need for declare global here as we've moved these declarations to types.d.ts

export default function VirtualInterviewPage() {
  const { userData, setDomain, addInterviewMessage, setCurrentStep } = useUserStore()

  // State management
  const [domain, setDomainLocal] = useState<Domain>("frontend")
  const [interviewStarted, setInterviewStarted] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [interviewComplete, setInterviewComplete] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [aiSpeaking, setAiSpeaking] = useState(false)

  // Speech-to-text state
  const [recordingState, setRecordingState] = useState<RecordingState>(RecordingState.INACTIVE)
  const [transcript, setTranscript] = useState("")
  const [interimTranscript, setInterimTranscript] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [isSpeechSupported, setIsSpeechSupported] = useState(true)

  // Speech synthesis state
  const [speechEnabled, setSpeechEnabled] = useState(true)
  const [speechState, setSpeechState] = useState<SpeechState>(SpeechState.IDLE)
  const speechSynthesisRef = useRef<SpeechSynthesis | null>(null)
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<any>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Load data from store if available
  useEffect(() => {
    if (userData.domain) {
      setDomainLocal(userData.domain as Domain)
    }

    if (userData.interviewMessages.length > 0) {
      setMessages(userData.interviewMessages)
      setInterviewStarted(true)

      // Check if interview is complete
      const lastMessage = userData.interviewMessages[userData.interviewMessages.length - 1]
      if (lastMessage.role === "assistant" && lastMessage.content.includes("Thank you for completing the interview")) {
        setInterviewComplete(true)
      }

      // Calculate current question index
      const assistantMessages = userData.interviewMessages.filter((msg) => msg.role === "assistant")
      setCurrentQuestion(
        Math.min(
          Math.floor((assistantMessages.length - 1) / 2),
          interviewQuestions[userData.domain as Domain]?.length - 1 || 0,
        ),
      )
    }

    // Set current step in the journey
    setCurrentStep(2)
  }, [userData.domain, userData.interviewMessages, setCurrentStep])

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  // Focus input field when interview starts
  useEffect(() => {
    if (interviewStarted && inputRef.current) {
      inputRef.current.focus()
    }
  }, [interviewStarted])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === "undefined") return

    try {
      // Check for browser support
      if (window.SpeechRecognition || window.webkitSpeechRecognition) {
        const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
        recognitionRef.current = new SpeechRecognitionAPI()

        if (recognitionRef.current) {
          recognitionRef.current.continuous = true
          recognitionRef.current.interimResults = true
          recognitionRef.current.lang = "en-US"

          setupRecognitionHandlers()
        } else {
          setIsSpeechSupported(false)
          setErrorMessage("Speech recognition initialization failed.")
        }
      } else {
        setIsSpeechSupported(false)
      }
    } catch (error) {
      console.error("Error initializing speech recognition:", error)
      setIsSpeechSupported(false)
      setErrorMessage("Speech recognition initialization failed.")
    }

    return () => {
      cleanupSpeechRecognition()
    }
  }, [])

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        speechSynthesisRef.current = window.speechSynthesis

        // Check if speech synthesis is supported
        if (!speechSynthesisRef.current) {
          console.warn("Speech synthesis is not supported in this browser")
          setSpeechEnabled(false)
          return
        }

        // Make sure voices are loaded (needed in some browsers)
        const loadVoices = () => {
          try {
            // Get available voices
            const voices = speechSynthesisRef.current?.getVoices() || []

            if (voices.length > 0) {
              // Voices are loaded, all good
              console.log(`Loaded ${voices.length} voices for speech synthesis`)
            } else {
              // No voices available, might be a timing issue
              console.warn("No voices available for speech synthesis")
            }
          } catch (e) {
            console.warn("Error loading voices:", e)
          }
        }

        // Check if voices are already loaded
        if (speechSynthesisRef.current.getVoices().length > 0) {
          loadVoices()
        } else {
          // If not, wait for the voiceschanged event
          try {
            speechSynthesisRef.current.addEventListener("voiceschanged", loadVoices)
          } catch (e) {
            console.warn("Error adding voiceschanged listener:", e)
          }
        }

        return () => {
          // Clean up any ongoing speech when component unmounts
          if (speechSynthesisRef.current) {
            try {
              speechSynthesisRef.current.cancel()
              // Remove any event listeners if they were added
              if (speechSynthesisRef.current.removeEventListener) {
                speechSynthesisRef.current.removeEventListener("voiceschanged", loadVoices)
              }
            } catch (e) {
              console.log("Cleanup error (non-critical):", e)
            }
          }
        }
      } catch (error) {
        console.error("Error initializing speech synthesis:", error)
        setSpeechEnabled(false)
      }
    }
  }, [])

  // Setup recognition event handlers
  const setupRecognitionHandlers = () => {
    if (!recognitionRef.current) return

    recognitionRef.current.onstart = () => {
      setRecordingState(RecordingState.ACTIVE)
      setErrorMessage(null)
      startRecordingTimer()
    }

    recognitionRef.current.onresult = (event: any) => {
      let currentInterimTranscript = ""
      let currentFinalTranscript = ""

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          currentFinalTranscript += result[0].transcript
        } else {
          currentInterimTranscript += result[0].transcript
        }
      }

      if (currentFinalTranscript) {
        setTranscript((prev) => {
          const updatedTranscript = prev ? `${prev} ${currentFinalTranscript}` : currentFinalTranscript
          setInput(updatedTranscript.trim())
          return updatedTranscript
        })
      }

      setInterimTranscript(currentInterimTranscript)
    }

    recognitionRef.current.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error)

      // Don't show errors for aborted recognition (user stopped)
      if (event.error === "aborted") return

      let errorMsg = "An error occurred with speech recognition."

      switch (event.error) {
        case "not-allowed":
          errorMsg = "Microphone access was denied. Please allow microphone access to use this feature."
          break
        case "audio-capture":
          errorMsg = "No microphone was found or microphone is not working."
          break
        case "network":
          errorMsg = "Network error occurred. Please check your connection."
          break
        case "no-speech":
          errorMsg = "No speech was detected. Please try speaking louder."
          break
      }

      setErrorMessage(errorMsg)
      setRecordingState(RecordingState.ERROR)

      toast({
        title: "Speech Recognition Error",
        description: errorMsg,
        variant: "destructive",
      })

      stopRecording()
    }

    recognitionRef.current.onend = () => {
      // Only update state if not paused (to maintain pause state)
      if (recordingState !== RecordingState.PAUSED) {
        setRecordingState(RecordingState.INACTIVE)
      }

      // Add final interim transcript to the main transcript if any
      if (interimTranscript) {
        setTranscript((prev) => {
          const updatedTranscript = prev ? `${prev} ${interimTranscript}` : interimTranscript
          setInput(updatedTranscript.trim())
          return updatedTranscript
        })
        setInterimTranscript("")
      }

      // Clear recording timer
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }

  // Clean up speech recognition
  const cleanupSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null
        recognitionRef.current.onend = null
        recognitionRef.current.onerror = null
        recognitionRef.current.onstart = null

        if (recordingState === RecordingState.ACTIVE) {
          recognitionRef.current.stop()
        }
      } catch (error) {
        console.error("Error cleaning up speech recognition:", error)
      }
    }

    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  // Start the recording timer
  const startRecordingTimer = () => {
    setRecordingTime(0)

    if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    timerRef.current = setInterval(() => {
      setRecordingTime((prev) => {
        const newTime = prev + 1

        // Stop recording if max time reached
        if (newTime >= MAX_RECORDING_TIME) {
          stopRecording()
          toast({
            title: "Recording Limit Reached",
            description: `Recording stopped after ${MAX_RECORDING_TIME} seconds.`,
            variant: "default",
          })
        }

        return newTime
      })
    }, 1000)
  }

  // Format recording time as MM:SS
  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  // Toggle recording state
  const toggleRecording = async () => {
    if (!recognitionRef.current || !isSpeechSupported) {
      toast({
        title: "Speech Recognition Unavailable",
        description: "Speech recognition is not supported in your browser or could not be initialized.",
        variant: "destructive",
      })
      return
    }

    try {
      switch (recordingState) {
        case RecordingState.INACTIVE:
          // Start new recording
          setTranscript("")
          setInterimTranscript("")
          setErrorMessage(null)
          recognitionRef.current.start()
          break

        case RecordingState.ACTIVE:
          // Stop active recording
          recognitionRef.current.stop()
          setRecordingState(RecordingState.INACTIVE)
          break

        case RecordingState.PAUSED:
          // Resume paused recording
          recognitionRef.current.start()
          startRecordingTimer()
          break

        case RecordingState.ERROR:
          // Clear error and start new recording
          setErrorMessage(null)
          setTranscript("")
          setInterimTranscript("")
          recognitionRef.current.start()
          break
      }
    } catch (error) {
      console.error("Error toggling speech recognition:", error)
      setErrorMessage(
        `Failed to ${recordingState === RecordingState.INACTIVE ? "start" : "stop"} recording. Please try again.`,
      )
      setRecordingState(RecordingState.ERROR)
    }
  }

  // Pause current recording
  const pauseRecording = () => {
    if (recordingState === RecordingState.ACTIVE && recognitionRef.current) {
      try {
        recognitionRef.current.stop()
        setRecordingState(RecordingState.PAUSED)

        if (timerRef.current) {
          clearInterval(timerRef.current)
        }
      } catch (error) {
        console.error("Error pausing recording:", error)
      }
    }
  }

  // Stop recording completely
  const stopRecording = () => {
    if (
      (recordingState === RecordingState.ACTIVE || recordingState === RecordingState.PAUSED) &&
      recognitionRef.current
    ) {
      try {
        recognitionRef.current.stop()
        setRecordingState(RecordingState.INACTIVE)

        if (timerRef.current) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }
      } catch (error) {
        console.error("Error stopping recording:", error)
      }
    }
  }

  // Clear transcription and reset recording state
  const clearTranscription = () => {
    setTranscript("")
    setInterimTranscript("")
    setInput("")
    stopRecording()

    // Focus the input field after clearing
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  // Add this function near the other speech-related functions
  const cancelSpeech = () => {
    if (speechSynthesisRef.current) {
      try {
        speechSynthesisRef.current.cancel()
        setSpeechState(SpeechState.IDLE)
        setAiSpeaking(false)
      } catch (error) {
        console.log("Error cancelling speech (non-critical):", error)
      }
    }
  }

  // Function to speak text using speech synthesis
  const speakText = async (text: string): Promise<void> => {
    return new Promise<void>((resolve, reject) => {
      if (!speechSynthesisRef.current || !speechEnabled) {
        console.warn("Speech synthesis is not available or disabled")
        reject(new Error("Speech synthesis unavailable"))
        return
      }

      try {
        // First cancel any ongoing speech
        if (speechSynthesisRef.current) {
          try {
            speechSynthesisRef.current.cancel()
            // Small delay to ensure previous speech is fully cancelled
            setTimeout(() => {
              // Continue with speech synthesis after cancellation
              createAndSpeakUtterance()
            }, 50)
          } catch (error) {
            console.warn("Error cancelling previous speech:", error)
            createAndSpeakUtterance()
          }
        } else {
          createAndSpeakUtterance()
        }

        function createAndSpeakUtterance() {
          try {
            // Create a new utterance
            const utterance = new SpeechSynthesisUtterance(text)
            speechUtteranceRef.current = utterance

            // Set voice (optional - can use a specific voice if available)
            const voices = speechSynthesisRef.current?.getVoices() || []

            // First try to find an English male voice
            let preferredVoice = voices.find(
              (voice) => voice.lang.includes("en") && (voice.name.includes("Male") || voice.name.includes("Guy")),
            )

            // If no male voice found, try any English voice
            if (!preferredVoice) {
              preferredVoice = voices.find((voice) => voice.lang.includes("en"))
            }

            // If any preferred voice found, use it
            if (preferredVoice) {
              utterance.voice = preferredVoice
              console.log(`Using voice: ${preferredVoice.name}`)
            } else if (voices.length > 0) {
              // Fallback to first available voice if no English voice
              utterance.voice = voices[0]
              console.log(`Fallback to voice: ${voices[0].name}`)
            }

            // Set properties
            utterance.rate = 1.0 // Speed: 0.1 to 10
            utterance.pitch = 1.0 // Pitch: 0 to 2
            utterance.volume = 1.0 // Volume: 0 to 1

            // Set event handlers with proper error handling
            utterance.onstart = () => {
              setSpeechState(SpeechState.SPEAKING)
              setAiSpeaking(true)
            }

            utterance.onend = () => {
              setSpeechState(SpeechState.IDLE)
              setAiSpeaking(false)
              resolve()
            }

            utterance.onerror = (event) => {
              // More robust error handling
              const errorMessage = event.error || "Unknown speech synthesis error"
              console.log("Speech synthesis event:", errorMessage)

              // Don't treat 'interrupted' as a critical error
              if (errorMessage === "interrupted") {
                console.log("Speech was interrupted - this is normal when starting new speech")
                setSpeechState(SpeechState.IDLE)
                setAiSpeaking(false)
                resolve() // Resolve anyway for interrupted speech
              } else {
                console.error("Speech synthesis error:", errorMessage)
                setSpeechState(SpeechState.ERROR)
                setAiSpeaking(false)
                reject(new Error(errorMessage))

                // Try to recover from errors
                if (speechSynthesisRef.current) {
                  speechSynthesisRef.current.cancel() // Make sure no stuck utterances
                }
              }
            }

            // Speak the text
            if (speechSynthesisRef.current) {
              try {
                speechSynthesisRef.current.speak(utterance)
              } catch (speakError) {
                console.error("Error in speak method:", speakError)
                setSpeechState(SpeechState.ERROR)
                setAiSpeaking(false)
                reject(speakError)
              }
            }
          } catch (creationError) {
            console.error("Error creating utterance:", creationError)
            setSpeechState(SpeechState.ERROR)
            setAiSpeaking(false)
            reject(creationError)
          }
        }
      } catch (error) {
        // Catch any other errors not handled by the speech API
        console.error("Exception in speech synthesis:", error)
        setSpeechState(SpeechState.ERROR)
        setAiSpeaking(false)
        reject(error)
      }
    })
  }

  // Start the interview
  const startInterview = () => {
    setInterviewStarted(true)
    setDomain(domain)

    const initialMessages = [
      {
        role: "assistant" as const,
        content:
          "Hi there! I'm your AI interviewer. I'll ask you some technical questions about your field. Let's start with the first one.",
      },
      {
        role: "assistant" as const,
        content: interviewQuestions[domain][0],
      },
    ]

    setMessages(initialMessages)

    // Add to global state
    initialMessages.forEach((msg) => {
      addInterviewMessage(msg.role, msg.content)
    })

    // Only try to speak if speech is enabled
    if (speechEnabled) {
      try {
        // Cancel any ongoing speech first
        if (speechSynthesisRef.current) {
          speechSynthesisRef.current.cancel()
        }

        // Set a small delay to make sure the UI is updated first
        setTimeout(() => {
          // Speak the introduction with error handling
          speakText(initialMessages[0].content)
            .then(() => {
              // Only speak the first question after the introduction is complete
              setTimeout(() => {
                speakText(initialMessages[1].content).catch((error) => {
                  // Just log the error but don't disable speech
                  console.log("Error speaking first question:", error)
                })
              }, 500)
            })
            .catch((error) => {
              console.log("Error speaking introduction:", error)
              // Don't disable speech for a single failure
            })
        }, 500)
      } catch (error) {
        console.error("Error in speech initialization:", error)
        setSpeechEnabled(false) // Disable speech if initialization fails
      }
    }
  }

  // Handle sending a message
  const handleSendMessage = async () => {
    if (!input.trim() || isSubmitting) return

    // Stop recording if active
    if (recordingState === RecordingState.ACTIVE || recordingState === RecordingState.PAUSED) {
      stopRecording()
    }

    // Cancel any ongoing speech
    if (speechSynthesisRef.current && speechState === SpeechState.SPEAKING) {
      speechSynthesisRef.current.cancel()
      setSpeechState(SpeechState.IDLE)
      setAiSpeaking(false)
    }

    // Add user message
    const userMessage: Message = { role: "user", content: input }
    setMessages((prevMessages) => [...prevMessages, userMessage])
    addInterviewMessage("user", input)
    setInput("")
    setTranscript("")
    setInterimTranscript("")
    setIsSubmitting(true)

    try {
      // Send the conversation to the API
      const response = await fetch("/api/virtual-interview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          domain: domain,
        }),
      })

      // Check for network errors or server errors
      if (!response.ok) {
        const errorText = await response.text().catch(() => "Unknown error")
        console.error(`API error (${response.status}): ${errorText}`)
        throw new Error(`Server error: ${response.status}`)
      }

      // Parse the response
      const data = await response.json().catch((error) => {
        console.error("Failed to parse response as JSON:", error)
        throw new Error("Invalid response format")
      })

      if (!data || !data.response) {
        throw new Error("Invalid response data")
      }

      // Add AI response
      const aiMessage: Message = { role: "assistant", content: data.response }
      setMessages((prevMessages) => [...prevMessages, aiMessage])
      addInterviewMessage("assistant", data.response)

      // Attempt to speak the AI's response with error handling
      if (speechEnabled) {
        speakText(data.response).catch((error) => {
          console.log("Failed to speak AI response:", error)
          // Don't disable speech entirely, just log the error
        })
      } else {
        // Just simulate speaking state without actual speech
        setAiSpeaking(true)
        setTimeout(() => setAiSpeaking(false), 2000)
      }

      // Check if this is the last question or if the response indicates the interview is complete
      if (currentQuestion >= 2) {
        // This is the last question, add a concluding message
        const conclusionMessage = {
          role: "assistant" as const,
          content:
            "Thank you for completing this interview session. I appreciate your thoughtful responses and the time you've taken to participate. Best of luck with your interview results, and I hope this practice has been valuable for your preparation.",
        }

        setTimeout(() => {
          setMessages((prevMessages) => [...prevMessages, conclusionMessage])
          addInterviewMessage("assistant", conclusionMessage.content)

          // Try to speak the conclusion if speech is enabled
          if (speechEnabled) {
            speakText(conclusionMessage.content).catch((error) => {
              console.log("Failed to speak conclusion:", error)
              // Just log the error
            })
          }

          setInterviewComplete(true)
        }, 2000) // Small delay to make it feel more natural
      } else {
        setCurrentQuestion((prevQuestion) => prevQuestion + 1)
      }
    } catch (error) {
      console.error("Error getting interview response:", error)

      // Show error toast to the user
      toast({
        title: "Interview Response Error",
        description: "Failed to get a response. Using fallback questions instead.",
        variant: "destructive",
      })

      // Fallback to sample questions if API fails
      if (currentQuestion < 2) {
        // Changed from interviewQuestions[domain].length - 1 to 2
        const nextQuestion = interviewQuestions[domain][currentQuestion + 1]
        const newMessage = { role: "assistant" as const, content: nextQuestion }
        setMessages((prevMessages) => [...prevMessages, newMessage])
        addInterviewMessage("assistant", nextQuestion)
        setCurrentQuestion((prevQuestion) => prevQuestion + 1)
      } else {
        const completionMessage = {
          role: "assistant" as const,
          content: "Thank you for completing the interview! I'll now analyze your responses and provide feedback.",
        }
        setMessages((prevMessages) => [...prevMessages, completionMessage])
        addInterviewMessage("assistant", completionMessage.content)
        setInterviewComplete(true)
      }
    } finally {
      setIsSubmitting(false)

      // Focus the input field after sending
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }
  }

  // Progress indicator
  const renderProgressIndicator = () => {
    if (!interviewStarted || interviewComplete) return null

    const totalQuestions = 3 // Fixed to 3 questions instead of interviewQuestions[domain].length
    const progress = Math.min(currentQuestion + 1, totalQuestions)
    const percentage = (progress / totalQuestions) * 100

    return (
      <div className="w-full mt-2 mb-4">
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>
            Question {progress} of {totalQuestions}
          </span>
          <span>{Math.round(percentage)}% complete</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Main content area with proper spacing */}
      <main className="flex-1 container py-8">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-3xl font-bold mb-6">Virtual Interview</h1>

          {!interviewStarted ? (
            <Card>
              <CardHeader>
                <CardTitle>Prepare for Your Interview</CardTitle>
                <CardDescription>
                  Select your domain and start a virtual interview with our AI interviewer.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="domain">Select Your Domain</Label>
                    <Select value={domain} onValueChange={(value: string) => setDomainLocal(value as Domain)}>
                      <SelectTrigger id="domain" aria-label="Select domain">
                        <SelectValue placeholder="Select domain" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="frontend">Frontend Development</SelectItem>
                        <SelectItem value="backend">Backend Development</SelectItem>
                        <SelectItem value="fullstack">Full Stack Development</SelectItem>
                        <SelectItem value="data-science">Data Science</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-medium">Interview Tips:</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                      <li>Speak clearly and concisely</li>
                      <li>Use specific examples from your experience</li>
                      <li>Structure your answers with context, action, and results</li>
                      <li>Be honest about your skills and experience</li>
                      <li>Ask clarifying questions if needed</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={startInterview}>
                  Start Interview
                </Button>
              </CardFooter>
            </Card>
          ) : (
            <div className="flex flex-col space-y-6">
              {/* Interview header with avatar and controls */}
              <Card className="bg-background">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <AIInterviewerAvatar speaking={aiSpeaking} emotion={isSubmitting ? "thinking" : "neutral"} />
                      <div>
                        <CardTitle>Interview Session</CardTitle>
                        <CardDescription>
                          {domain === "frontend" && "Frontend Development Interview"}
                          {domain === "backend" && "Backend Development Interview"}
                          {domain === "fullstack" && "Full Stack Development Interview"}
                          {domain === "data-science" && "Data Science Interview"}
                        </CardDescription>
                      </div>
                    </div>
                    {!interviewComplete && (
                      <div className="text-sm text-muted-foreground">
                        <span className="font-medium">Time:</span> {formatRecordingTime(recordingTime)}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSpeechEnabled(!speechEnabled)}
                      className="flex items-center gap-1"
                    >
                      {speechEnabled ? (
                        <>
                          <span className="h-2 w-2 rounded-full bg-green-500 mr-1"></span>
                          Voice Enabled
                        </>
                      ) : (
                        <>
                          <span className="h-2 w-2 rounded-full bg-red-500 mr-1"></span>
                          Voice Disabled
                        </>
                      )}
                    </Button>
                    {speechState === SpeechState.SPEAKING && (
                      <Button variant="ghost" size="sm" onClick={cancelSpeech} className="ml-2">
                        Stop Speaking
                      </Button>
                    )}
                  </div>
                  {renderProgressIndicator()}
                </CardHeader>
              </Card>

              {/* Main chat area with messages */}
              <Card className="flex-1 flex flex-col">
                <CardContent className="flex-1 p-0">
                  <div className="h-[calc(100vh-400px)] min-h-[300px] overflow-y-auto p-6">
                    <div className="space-y-6">
                      {messages.map((message, index) => (
                        <div
                          key={index}
                          className={`flex ${message.role === "assistant" ? "justify-start" : "justify-end"}`}
                        >
                          {message.role === "assistant" && (
                            <div className="mr-2 hidden sm:block">
                              <AIInterviewerAvatar speaking={false} className="h-8 w-8" />
                            </div>
                          )}
                          <div
                            className={cn(
                              "max-w-[80%] rounded-lg p-4",
                              message.role === "assistant" ? "bg-muted" : "bg-primary text-primary-foreground",
                            )}
                          >
                            <div className="flex items-center mb-1">
                              {message.role === "assistant" ? (
                                <>
                                  <Bot className="h-4 w-4 mr-1" />
                                  <span className="text-xs font-medium">AI Interviewer</span>
                                </>
                              ) : (
                                <>
                                  <User className="h-4 w-4 mr-1" />
                                  <span className="text-xs font-medium">You</span>
                                </>
                              )}
                            </div>
                            <p className="whitespace-pre-wrap text-base">{message.content}</p>
                          </div>
                        </div>
                      ))}
                      {isSubmitting && (
                        <div className="flex justify-start">
                          <div className="mr-2 hidden sm:block">
                            <AIInterviewerAvatar speaking={false} emotion="thinking" className="h-8 w-8" />
                          </div>
                          <div className="max-w-[80%] rounded-lg p-4 bg-muted">
                            <div className="flex items-center">
                              <Bot className="h-4 w-4 mr-1" />
                              <span className="text-xs font-medium">AI Interviewer</span>
                            </div>
                            <div className="flex items-center mt-2">
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              <span className="text-sm">Thinking...</span>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t p-4">
                  {!interviewComplete ? (
                    <div className="flex flex-col w-full space-y-4">
                      {/* Enhanced Speech-to-Text Controls */}
                      {recordingState !== RecordingState.INACTIVE && (
                        <div className="flex flex-col space-y-2 w-full">
                          {/* Recording Status and Controls */}
                          <div className="flex items-center justify-between bg-muted p-2 rounded-md">
                            <div className="flex items-center">
                              {recordingState === RecordingState.ACTIVE && (
                                <>
                                  <div className="h-3 w-3 bg-red-500 rounded-full animate-pulse mr-2"></div>
                                  <span className="text-sm font-medium">
                                    Recording... {formatRecordingTime(recordingTime)}
                                  </span>
                                </>
                              )}
                              {recordingState === RecordingState.PAUSED && (
                                <>
                                  <div className="h-3 w-3 bg-yellow-500 rounded-full mr-2"></div>
                                  <span className="text-sm font-medium">
                                    Paused {formatRecordingTime(recordingTime)}
                                  </span>
                                </>
                              )}
                              {recordingState === RecordingState.PROCESSING && (
                                <>
                                  <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                                  <span className="text-sm font-medium">Processing...</span>
                                </>
                              )}
                              {recordingState === RecordingState.ERROR && (
                                <>
                                  <AlertTriangle className="h-3 w-3 text-red-500 mr-2" />
                                  <span className="text-sm font-medium text-red-500">Error</span>
                                </>
                              )}
                            </div>
                            <div className="flex space-x-2">
                              {recordingState === RecordingState.ACTIVE && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={pauseRecording}
                                  aria-label="Pause recording"
                                >
                                  <PauseCircle className="h-4 w-4" />
                                </Button>
                              )}
                              {recordingState === RecordingState.PAUSED && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={toggleRecording}
                                  aria-label="Resume recording"
                                >
                                  <PlayCircle className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={clearTranscription}
                                aria-label="Clear transcription"
                              >
                                Clear
                              </Button>
                            </div>
                          </div>

                          {/* Live Transcription Display */}
                          {(transcript || interimTranscript) && (
                            <div className="text-sm p-2 bg-muted/50 rounded-md max-h-24 overflow-y-auto">
                              {transcript && <span>{transcript} </span>}
                              {interimTranscript && (
                                <span className="text-muted-foreground italic">{interimTranscript}</span>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Error Message Display */}
                      {errorMessage && (
                        <div className="flex items-center text-sm text-destructive bg-destructive/10 p-2 rounded-md">
                          <AlertTriangle className="h-4 w-4 mr-2" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      {/* Input Controls */}
                      <div className="flex w-full items-center space-x-2">
                        <Button
                          variant={recordingState !== RecordingState.INACTIVE ? "destructive" : "outline"}
                          size="icon"
                          onClick={toggleRecording}
                          disabled={!isSpeechSupported}
                          title={isSpeechSupported ? "Toggle voice recording" : "Speech recognition not supported"}
                          aria-label={recordingState === RecordingState.ACTIVE ? "Stop recording" : "Start recording"}
                        >
                          {recordingState === RecordingState.ACTIVE ? (
                            <MicOff className="h-4 w-4" />
                          ) : recordingState === RecordingState.PAUSED ? (
                            <PlayCircle className="h-4 w-4" />
                          ) : (
                            <Mic className="h-4 w-4" />
                          )}
                        </Button>
                        <Input
                          ref={inputRef}
                          placeholder="Type your response..."
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault()
                              handleSendMessage()
                            }
                          }}
                          aria-label="Your response"
                          disabled={isSubmitting}
                          className="h-12"
                        />
                        <Button
                          size="icon"
                          onClick={handleSendMessage}
                          disabled={!input.trim() || isSubmitting}
                          aria-label="Send message"
                        >
                          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-end w-full">
                      <Button asChild>
                        <Link href="/feedback">
                          Continue to Feedback
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardFooter>
              </Card>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
