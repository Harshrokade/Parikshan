"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardFooter, CardDescription, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Brain, ArrowRight, CheckCircle2, XCircle, Loader2, RefreshCw, AlertTriangle } from "lucide-react"
import { Footer } from "@/components/footer"
import { useUserStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"

// Update the interface to include domain type
interface Question {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  uniqueId?: string
}

// Add domain type
type Domain = "frontend" | "backend" | "fullstack" | "data-science" | "software-engineering"

export default function AptitudeTestPage() {
  const { userData, setCurrentStep, setDomain, setAptitudeAnswer } = useUserStore()
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [questions, setQuestions] = useState<Question[]>([])
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [score, setScore] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isTestComplete, setIsTestComplete] = useState(false)
  const [testStarted, setTestStarted] = useState(false)
  const [selectedDomain, setSelectedDomain] = useState<Domain>((userData.domain as Domain) || "frontend")
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false)
  const [instanceId, setInstanceId] = useState(Date.now().toString()) // Unique ID for this component instance
  const [retryCount, setRetryCount] = useState(0) // Track retry attempts

  // Set current step in the journey
  useEffect(() => {
    setCurrentStep(1)
  }, [setCurrentStep])

  // Function to fetch questions from the API
  const fetchQuestions = useCallback(
    async (domain: Domain, forceNew = false) => {
      setIsGeneratingQuestions(true)
      setQuestions([]) // Clear existing questions immediately

      // Generate unique identifiers for this request
      const timestamp = Date.now()
      const randomSeed = Math.random().toString(36).substring(2, 15)

      try {
        const response = await fetch("/api/aptitude", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
            Expires: "0",
            "X-Force-New": forceNew ? "true" : "false", // Signal to force new questions
            "X-Request-ID": `${timestamp}-${randomSeed}`, // Unique request ID
          },
          body: JSON.stringify({
            domain: domain,
            resumeAnalysis: userData.resumeAnalysis,
            timestamp: timestamp,
            randomSeed: randomSeed,
            forceNew: forceNew, // Explicitly request new questions
            instanceId: instanceId, // Include the component instance ID
            retryCount: retryCount, // Include retry count for additional uniqueness
          }),
          cache: "no-store", // Prevent fetch API caching
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.message || `API returned status: ${response.status}`)
        }

        const data = await response.json()

        if (data.questions && data.questions.length > 0) {
          // Ensure we have exactly 10 questions
          if (data.questions.length < 10) {
            throw new Error(`Not enough questions generated. Only received ${data.questions.length} questions.`)
          }

          // Add unique identifiers to each question if they don't already have them
          const uniqueQuestions = data.questions.map((q: any, index: number) => ({
            ...q,
            uniqueId: q.uniqueId || `${timestamp}-${randomSeed}-${index}`,
          }))

          setQuestions(uniqueQuestions)
          return true
        }

        throw new Error("No valid questions returned from API")
      } catch (apiError) {
        console.error("API error:", apiError)

        // Show error toast
        toast({
          title: "Error generating questions",
          description: apiError instanceof Error ? apiError.message : "Failed to generate questions. Please try again.",
          variant: "destructive",
        })

        setError("Failed to generate questions. Please try again.")
        return false
      } finally {
        setIsGeneratingQuestions(false)
      }
    },
    [userData.resumeAnalysis, instanceId, retryCount],
  )

  // Function to start the test with the selected domain
  const startTest = async () => {
    setIsLoading(true)
    setTestStarted(true)
    setError(null)

    // Save the selected domain to the store
    setDomain(selectedDomain)

    try {
      // Fetch questions from the API
      const success = await fetchQuestions(selectedDomain)

      if (!success) {
        setError("Failed to load questions. Please try again.")
      }
    } catch (err) {
      console.error("Error in fetchQuestions:", err)
      setError("Failed to load questions. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Function to completely reset and regenerate questions
  const regenerateQuestions = async () => {
    // Complete reset of all state
    setIsLoading(true)
    setScore(0)
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
    setIsTestComplete(false)
    setQuestions([]) // Clear questions array
    setError(null)

    // Increment retry count for additional uniqueness
    setRetryCount((prev) => prev + 1)

    // Generate a new instance ID to force a complete refresh
    const newInstanceId = Date.now().toString()
    setInstanceId(newInstanceId)

    // Clear any stored answers
    if (questions.length > 0) {
      questions.forEach((question) => {
        setAptitudeAnswer(question.id, "")
      })
    }

    try {
      // Force new questions with the forceNew flag
      const success = await fetchQuestions(selectedDomain, true)

      if (success) {
        toast({
          title: "New questions generated",
          description: "A fresh set of questions has been created for your test.",
        })
      } else {
        toast({
          title: "Error regenerating questions",
          description: "Failed to generate new questions. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error regenerating questions:", error)
      toast({
        title: "Error regenerating questions",
        description: "Failed to generate new questions. Please try again.",
        variant: "destructive",
      })
      setError("Failed to generate new questions. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAnswerSelect = (answerIndex: number) => {
    if (!questions.length || currentQuestion >= questions.length || showExplanation) return

    setSelectedAnswer(answerIndex)
    setShowExplanation(true)

    // Save answer to store
    if (questions[currentQuestion]) {
      setAptitudeAnswer(questions[currentQuestion].id, questions[currentQuestion].options[answerIndex])
    }

    // Check if answer is correct
    if (answerIndex === questions[currentQuestion].correctAnswer) {
      setScore((prevScore) => prevScore + 1)
    }

    // Move to next question after a delay
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((prevQuestion) => prevQuestion + 1)
        setSelectedAnswer(null)
        setShowExplanation(false)
      } else {
        setIsTestComplete(true)
      }
    }, 2000)
  }

  const progress = questions.length > 0 ? ((currentQuestion + 1) / questions.length) * 100 : 0

  // Render the domain selection screen if test hasn't started
  if (!testStarted) {
    return (
      <div className="flex flex-col min-h-screen">
        <main className="flex-1 container py-8">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-3xl font-bold mb-6">Aptitude Test</h1>

            <Card>
              <CardHeader>
                <CardTitle>Select Your Domain</CardTitle>
                <CardDescription>Choose the domain for which you want to take the aptitude test</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="domain">Domain</Label>
                  <Select value={selectedDomain} onValueChange={(value: string) => setSelectedDomain(value as Domain)}>
                    <SelectTrigger id="domain" aria-label="Select domain">
                      <SelectValue placeholder="Select domain" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="frontend">Frontend Development</SelectItem>
                      <SelectItem value="backend">Backend Development</SelectItem>
                      <SelectItem value="fullstack">Full Stack Development</SelectItem>
                      <SelectItem value="data-science">Data Science</SelectItem>
                      <SelectItem value="software-engineering">General Software Engineering</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <h3 className="font-medium">Test Information:</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                    <li>The test consists of 10 multiple-choice questions</li>
                    <li>Each question has one correct answer</li>
                    <li>You'll receive immediate feedback after each answer</li>
                    <li>Your final score will be shown at the end of the test</li>
                    <li>The test is tailored to your selected domain</li>
                    <li className="font-medium text-primary">
                      Questions are AI-generated and unique for each test attempt
                    </li>
                  </ul>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={startTest} disabled={isGeneratingQuestions}>
                  {isGeneratingQuestions ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Questions...
                    </>
                  ) : (
                    "Start Aptitude Test"
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            {isGeneratingQuestions ? "Generating unique questions for your test..." : "Loading questions..."}
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <p className="text-destructive text-lg font-medium mb-4">{error}</p>
          <div className="flex gap-4 justify-center">
            <Button onClick={() => window.location.reload()} className="mt-4">
              Reload Page
            </Button>
            <Button onClick={regenerateQuestions} variant="outline" className="mt-4">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
          <p className="text-lg font-medium mb-4">No questions available. Please try again.</p>
          <Button onClick={regenerateQuestions} className="mt-4">
            Generate Questions
          </Button>
        </div>
      </div>
    )
  }

  if (isTestComplete) {
    return (
      <div className="flex flex-col min-h-screen">
        <main className="flex-1 container py-8">
          <div className="mx-auto max-w-2xl">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-center mb-4">
                  <Brain className="h-12 w-12 text-primary" />
                </div>
                <h1 className="text-3xl font-bold text-center">Test Complete!</h1>
                <p className="text-center text-muted-foreground">
                  You've completed the aptitude test. Here's your performance:
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2">
                    {Math.round((score / questions.length) * 100)}%
                  </div>
                  <p className="text-muted-foreground">
                    You scored {score} out of {questions.length} questions correctly
                  </p>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Performance Analysis:</h3>
                  <p className="text-muted-foreground">
                    {score >= questions.length * 0.8
                      ? "Excellent performance! You have a strong understanding of the core concepts."
                      : score >= questions.length * 0.6
                        ? "Good performance! You have a solid foundation but there's room for improvement."
                        : "Keep practicing! Focus on strengthening your fundamentals."}
                  </p>
                </div>

                <div className="flex justify-center gap-4">
                  <Button asChild>
                    <Link href="/virtual-interview">
                      Continue to Interview
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" onClick={regenerateQuestions} disabled={isGeneratingQuestions}>
                    {isGeneratingQuestions ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating New Questions...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Retry with New Questions
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  // Function to get fallback questions based on domain
  const getFallbackQuestions = (domain: string): Question[] => {
    switch (domain) {
      case "frontend":
        return [
          {
            id: 1,
            question: "What is the virtual DOM in React?",
            options: [
              "A direct copy of the browser's DOM",
              "A lightweight JavaScript representation of the DOM",
              "A virtual machine that runs JavaScript",
              "A DOM implementation for server-side rendering",
            ],
            correctAnswer: 1,
            explanation:
              "The virtual DOM is a lightweight JavaScript representation of the actual DOM that React uses to optimize rendering performance.",
          },
          {
            id: 2,
            question: "Which CSS property is used to control the space between elements?",
            options: ["margin", "padding", "border", "position"],
            correctAnswer: 0,
            explanation:
              "The margin property controls the space outside an element, between the element and adjacent elements.",
          },
          // Add more questions as needed
          {
            id: 3,
            question: "What is the purpose of the useEffect hook in React?",
            options: [
              "To handle form submissions",
              "To perform side effects in function components",
              "To create new components",
              "To style components",
            ],
            correctAnswer: 1,
            explanation:
              "The useEffect hook allows you to perform side effects in function components, such as data fetching, subscriptions, or manually changing the DOM.",
          },
          {
            id: 4,
            question: "What does the 'key' prop do in React lists?",
            options: [
              "It's optional and has no specific purpose",
              "It helps React identify which items have changed, been added, or removed",
              "It defines the CSS styles for list items",
              "It determines the order of elements in the list",
            ],
            correctAnswer: 1,
            explanation:
              "Keys help React identify which items have changed, been added, or removed, which helps in efficient rendering of lists.",
          },
          {
            id: 5,
            question: "Which of the following is NOT a React hook?",
            options: ["useEffect", "useState", "useHistory", "useCallback"],
            correctAnswer: 2,
            explanation: "useHistory is not a built-in React hook. It's from React Router, not React core.",
          },
          {
            id: 6,
            question: "What is the correct way to conditionally render a component in React?",
            options: [
              "Using if-else statements inside the render method",
              "Using the conditional (ternary) operator or && operator",
              "Using switch statements only",
              "Using try-catch blocks",
            ],
            correctAnswer: 1,
            explanation:
              "In React, you can conditionally render elements using JavaScript operators like the ternary operator (condition ? true : false) or the logical && operator.",
          },
          {
            id: 7,
            question: "What is the purpose of React.memo?",
            options: [
              "To create a memoized version of a component that only re-renders when its props change",
              "To memorize the state of a component",
              "To create a new component instance",
              "To optimize database queries in React",
            ],
            correctAnswer: 0,
            explanation:
              "React.memo is a higher-order component that memoizes a component, preventing unnecessary re-renders if the props haven't changed.",
          },
          {
            id: 8,
            question: "Which CSS layout model is designed for complex applications with a more predictable layout?",
            options: ["Flexbox", "Grid", "Float", "Positioning"],
            correctAnswer: 1,
            explanation:
              "CSS Grid is designed for two-dimensional layouts (rows and columns simultaneously), making it ideal for complex applications with more predictable layouts.",
          },
          {
            id: 9,
            question: "What is the purpose of the 'alt' attribute in an img tag?",
            options: [
              "To display alternative text when the image cannot be loaded",
              "To provide a tooltip when hovering over the image",
              "To specify the image source",
              "To define the image width and height",
            ],
            correctAnswer: 0,
            explanation:
              "The 'alt' attribute provides alternative text for an image if it cannot be displayed, and it helps with accessibility for screen readers.",
          },
          {
            id: 10,
            question: "Which of the following is true about React components?",
            options: [
              "They must always have a render method",
              "They can only be created using class syntax",
              "They can be created using functions or classes",
              "They cannot have state",
            ],
            correctAnswer: 2,
            explanation:
              "React components can be created using either function components or class components. Function components are simpler and now support all features with hooks.",
          },
        ]
      case "backend":
        return [
          {
            id: 1,
            question: "What is the difference between PUT and PATCH HTTP methods?",
            options: [
              "PUT is for creating resources, PATCH is for updating",
              "PUT updates the entire resource, PATCH updates part of it",
              "PUT is secure, PATCH is not",
              "They are identical in functionality",
            ],
            correctAnswer: 1,
            explanation:
              "PUT is used to update an entire resource, while PATCH is used to apply partial modifications to a resource.",
          },
          // Add more backend questions
          {
            id: 2,
            question: "Which database type is best suited for hierarchical data?",
            options: ["Relational", "Document", "Graph", "Key-value"],
            correctAnswer: 2,
            explanation:
              "Graph databases are designed to store and navigate relationships, making them ideal for hierarchical and interconnected data.",
          },
          {
            id: 3,
            question: "What is the purpose of database indexing?",
            options: [
              "To encrypt sensitive data",
              "To speed up data retrieval operations",
              "To normalize database schema",
              "To prevent SQL injection attacks",
            ],
            correctAnswer: 1,
            explanation:
              "Database indexing improves the speed of data retrieval operations by creating pointers to data locations, similar to an index in a book.",
          },
          {
            id: 4,
            question: "What is a microservice architecture?",
            options: [
              "A monolithic application broken into smaller pieces",
              "An architectural style that structures an application as a collection of loosely coupled services",
              "A type of database design",
              "A frontend development pattern",
            ],
            correctAnswer: 1,
            explanation:
              "Microservice architecture is an architectural style that structures an application as a collection of small, loosely coupled services that can be developed, deployed, and scaled independently.",
          },
          {
            id: 5,
            question: "What is the purpose of a load balancer in a backend architecture?",
            options: [
              "To optimize database queries",
              "To distribute network traffic across multiple servers",
              "To cache frequently accessed data",
              "To encrypt data transmissions",
            ],
            correctAnswer: 1,
            explanation:
              "A load balancer distributes incoming network traffic across multiple servers to ensure no single server becomes overwhelmed, improving reliability and availability.",
          },
          {
            id: 6,
            question: "What is the CAP theorem in distributed systems?",
            options: [
              "Consistency, Availability, Partition tolerance - you can only guarantee two out of three",
              "Caching, Authentication, Performance - the three pillars of backend development",
              "A theorem about cryptographic security",
              "A theorem about algorithm complexity",
            ],
            correctAnswer: 0,
            explanation:
              "The CAP theorem states that a distributed database system can only guarantee two out of these three properties simultaneously: Consistency, Availability, and Partition tolerance.",
          },
          {
            id: 7,
            question: "What is the purpose of an ORM (Object-Relational Mapping)?",
            options: [
              "To convert between different database types",
              "To map object-oriented programming concepts to relational database concepts",
              "To optimize REST API calls",
              "To manage server resources",
            ],
            correctAnswer: 1,
            explanation:
              "ORM tools map object-oriented programming concepts to relational database concepts, allowing developers to work with databases using object-oriented paradigms instead of SQL queries.",
          },
          {
            id: 8,
            question: "What is the main purpose of Redis?",
            options: [
              "As a primary relational database",
              "As an in-memory data structure store, used as a database, cache, and message broker",
              "As a document database similar to MongoDB",
              "As a graph database for complex relationships",
            ],
            correctAnswer: 1,
            explanation:
              "Redis is an in-memory data structure store that can be used as a database, cache, and message broker, known for its high performance and versatility.",
          },
          {
            id: 9,
            question: "What is the purpose of JWT (JSON Web Tokens)?",
            options: [
              "To encrypt database connections",
              "To securely transmit information between parties as a JSON object",
              "To format JSON data for frontend consumption",
              "To compress JSON data for efficient storage",
            ],
            correctAnswer: 1,
            explanation:
              "JWT is used to securely transmit information between parties as a JSON object. This information can be verified and trusted because it is digitally signed.",
          },
          {
            id: 10,
            question: "What is the N+1 query problem?",
            options: [
              "A mathematical formula for calculating server capacity",
              "A performance issue where an application makes N+1 database queries instead of just 1",
              "A network latency calculation",
              "A security vulnerability in SQL databases",
            ],
            correctAnswer: 1,
            explanation:
              "The N+1 query problem occurs when an application makes one query to fetch N items, and then N additional queries to fetch related data for each item, resulting in N+1 total queries instead of using a more efficient approach like joins.",
          },
        ]
      default:
        return getGenericFallbackQuestions()
    }
  }

  // Function to get generic fallback questions
  const getGenericFallbackQuestions = (): Question[] => {
    return [
      {
        id: 1,
        question: "Which data structure operates on a LIFO (Last In First Out) principle?",
        options: ["Queue", "Stack", "Linked List", "Tree"],
        correctAnswer: 1,
        explanation:
          "A stack follows the Last In First Out (LIFO) principle, where the last element added is the first one to be removed.",
      },
      {
        id: 2,
        question: "What is the time complexity of binary search?",
        options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
        correctAnswer: 2,
        explanation:
          "Binary search has a time complexity of O(log n) because it divides the search interval in half with each step.",
      },
      {
        id: 3,
        question: "Which of the following is NOT a JavaScript data type?",
        options: ["String", "Boolean", "Character", "Number"],
        correctAnswer: 2,
        explanation:
          "JavaScript does not have a Character data type. Characters are represented as single-character strings.",
      },
      // Add more generic questions
      {
        id: 4,
        question: "What is the purpose of version control systems like Git?",
        options: [
          "To compile code into executable files",
          "To track changes to files and coordinate work among multiple people",
          "To automatically test code for bugs",
          "To deploy applications to production servers",
        ],
        correctAnswer: 1,
        explanation:
          "Version control systems like Git track changes to files over time, allowing multiple developers to collaborate on projects without overwriting each other's changes.",
      },
      {
        id: 5,
        question: "What is the difference between == and === in JavaScript?",
        options: [
          "They are identical in functionality",
          "== compares values, === compares values and types",
          "== is used for strings, === is used for numbers",
          "== is deprecated, === is the modern version",
        ],
        correctAnswer: 1,
        explanation:
          "The == operator performs type coercion before comparison, while === compares both value and type without coercion.",
      },
      {
        id: 6,
        question: "What is a RESTful API?",
        options: [
          "A type of database",
          "An architectural style for designing networked applications",
          "A programming language for web development",
          "A testing framework for APIs",
        ],
        correctAnswer: 1,
        explanation:
          "REST (Representational State Transfer) is an architectural style for designing networked applications that use HTTP requests to access and manipulate data.",
      },
      {
        id: 7,
        question: "What is the purpose of the 'this' keyword in JavaScript?",
        options: [
          "To refer to the current function",
          "To refer to the current file",
          "To refer to the current object",
          "To refer to the parent function",
        ],
        correctAnswer: 2,
        explanation:
          "The 'this' keyword in JavaScript refers to the object it belongs to, with its value determined by how a function is called.",
      },
      {
        id: 8,
        question: "What is the difference between synchronous and asynchronous code execution?",
        options: [
          "Synchronous is faster, asynchronous is slower",
          "Synchronous blocks execution until complete, asynchronous allows other code to run while waiting",
          "Synchronous is for frontend, asynchronous is for backend",
          "Synchronous uses less memory, asynchronous uses more",
        ],
        correctAnswer: 1,
        explanation:
          "Synchronous code executes line by line and blocks until each operation completes, while asynchronous code allows other operations to execute while waiting for long-running operations to complete.",
      },
      {
        id: 9,
        question: "What is the purpose of a constructor in object-oriented programming?",
        options: [
          "To destroy objects when they are no longer needed",
          "To initialize objects when they are created",
          "To copy objects from one variable to another",
          "To convert objects to different data types",
        ],
        correctAnswer: 1,
        explanation:
          "A constructor is a special method used to initialize objects when they are created, setting up their initial state and allocating necessary resources.",
      },
      {
        id: 10,
        question: "What is the purpose of the MVC (Model-View-Controller) pattern?",
        options: [
          "To organize database tables",
          "To separate an application into three interconnected components for better organization",
          "To manage memory allocation in applications",
          "To optimize network requests",
        ],
        correctAnswer: 1,
        explanation:
          "The MVC pattern separates an application into three interconnected components: Model (data), View (user interface), and Controller (business logic), promoting separation of concerns and code organization.",
      },
    ]
  }

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 container py-8">
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Brain className="h-6 w-6 text-primary" />
                  <h1 className="text-2xl font-bold">
                    Aptitude Test: {selectedDomain.charAt(0).toUpperCase() + selectedDomain.slice(1).replace("-", " ")}
                  </h1>
                </div>
                <div className="text-sm text-muted-foreground">
                  Question {currentQuestion + 1} of {questions.length}
                </div>
              </div>
              <Progress value={progress} className="h-2" />
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {questions.length > 0 && currentQuestion < questions.length ? (
                  <>
                    <h2 className="text-xl font-semibold">{questions[currentQuestion].question}</h2>
                    <div className="space-y-3">
                      {questions[currentQuestion].options.map((option, index) => (
                        <button
                          key={`${instanceId}-${questions[currentQuestion].uniqueId || questions[currentQuestion].id}-${index}`}
                          onClick={() => handleAnswerSelect(index)}
                          disabled={showExplanation}
                          className={cn(
                            "w-full text-left px-4 py-3 rounded-lg border transition-colors",
                            showExplanation
                              ? index === questions[currentQuestion].correctAnswer
                                ? "bg-green-50 border-green-300 dark:bg-green-900/20 dark:border-green-800"
                                : selectedAnswer === index
                                  ? "bg-red-50 border-red-300 dark:bg-red-900/20 dark:border-red-800"
                                  : "bg-gray-50 border-gray-200 dark:bg-gray-800/50 dark:border-gray-700"
                              : "hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:border-gray-300 dark:hover:border-gray-600",
                            "flex items-center justify-between",
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "flex items-center justify-center w-6 h-6 rounded-full border text-sm font-medium",
                                selectedAnswer === index
                                  ? "bg-primary text-white border-primary"
                                  : "border-gray-300 dark:border-gray-600",
                              )}
                            >
                              {String.fromCharCode(65 + index)}
                            </div>
                            <span>{option}</span>
                          </div>
                          {showExplanation && (
                            <div>
                              {index === questions[currentQuestion].correctAnswer ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : selectedAnswer === index ? (
                                <XCircle className="h-5 w-5 text-red-500" />
                              ) : null}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="ml-2">Loading questions...</p>
                  </div>
                )}
              </div>

              {showExplanation && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold mb-2">Explanation:</h3>
                  <p className="text-muted-foreground">{questions[currentQuestion].explanation}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
