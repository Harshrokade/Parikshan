import questionsData from '@/app/data/questions.json'

export interface Question {
  id: number
  type: 'multiple-choice' | 'text'
  question: string
  options?: string[]
  correctAnswer: string
  domain: string[]
}

// Cache for storing filtered questions by domain
const questionCache: Record<string, Question[]> = {}

/**
 * Get questions filtered by domain with caching for better performance
 */
export function getQuestionsByDomain(domain: string): Question[] {
  // If no domain is provided, return all questions
  if (!domain) {
    return questionsData as Question[]
  }
  
  // Check if we have cached results for this domain
  if (questionCache[domain]) {
    return questionCache[domain]
  }
  
  // Filter questions by domain
  const filteredQuestions = (questionsData as Question[]).filter(question => 
    question.domain.includes(domain.toLowerCase())
  )
  
  // Cache the results
  questionCache[domain] = filteredQuestions
  
  return filteredQuestions
}

/**
 * Extract domain from job description using keyword frequency analysis
 * This is a more sophisticated approach than simple keyword matching
 */
export function extractDomainFromJobDescription(jobDescription: string): string {
  if (!jobDescription) return 'software-engineering' // Default domain
  
  const jobDescLower = jobDescription.toLowerCase()
  
  // Define domain keywords with weights
  const domainKeywords: Record<string, { keywords: string[], weight: number }> = {
    'frontend': {
      keywords: ['frontend', 'front-end', 'react', 'vue', 'angular', 'javascript', 'typescript', 'html', 'css', 'ui', 'ux', 'web development', 'responsive', 'spa', 'single page application'],
      weight: 1
    },
    'backend': {
      keywords: ['backend', 'back-end', 'server', 'api', 'rest', 'graphql', 'node', 'express', 'django', 'flask', 'spring', 'java', 'php', 'ruby', 'python', 'microservices'],
      weight: 1
    },
    'fullstack': {
      keywords: ['fullstack', 'full-stack', 'full stack', 'end-to-end', 'frontend', 'backend'],
      weight: 1.2 // Slightly higher weight for fullstack
    },
    'devops': {
      keywords: ['devops', 'ci/cd', 'continuous integration', 'continuous deployment', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'cloud', 'infrastructure', 'terraform', 'ansible', 'jenkins', 'gitlab'],
      weight: 1
    },
    'mobile': {
      keywords: ['mobile', 'ios', 'android', 'swift', 'kotlin', 'react native', 'flutter', 'xamarin', 'app development', 'mobile app'],
      weight: 1
    },
    'database-manager': {
      keywords: ['database', 'sql', 'nosql', 'mysql', 'postgresql', 'mongodb', 'oracle', 'db2', 'database administration', 'dba', 'data modeling', 'schema', 'etl', 'data warehouse', 'data lake'],
      weight: 1.2
    },
    'cybersecurity': {
      keywords: ['cybersecurity', 'security', 'infosec', 'information security', 'network security', 'penetration testing', 'vulnerability', 'threat', 'encryption', 'firewall', 'compliance', 'audit', 'risk assessment'],
      weight: 1.2
    },
    'ai-engineer': {
      keywords: ['ai', 'artificial intelligence', 'machine learning', 'ml', 'deep learning', 'neural network', 'data science', 'nlp', 'natural language processing', 'computer vision', 'tensorflow', 'pytorch', 'keras'],
      weight: 1.2
    },
    'software-engineering': {
      keywords: ['software', 'engineering', 'development', 'programmer', 'coding', 'architecture', 'design patterns', 'agile', 'scrum', 'testing', 'quality assurance', 'qa', 'version control', 'git'],
      weight: 0.8 // Lower weight as this is a more general category
    }
  }
  
  // Calculate weighted scores for each domain
  const domainScores = Object.entries(domainKeywords).reduce((scores, [domain, { keywords, weight }]) => {
    // Count keyword occurrences with word boundary check for more accurate matching
    const score = keywords.reduce((sum, keyword) => {
      // Use regex with word boundaries for more accurate matching
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi')
      const matches = jobDescLower.match(regex)
      return sum + (matches ? matches.length * weight : 0)
    }, 0)
    
    return { ...scores, [domain]: score }
  }, {} as Record<string, number>)
  
  // Find the domain with the highest score
  const entries = Object.entries(domainScores)
  if (entries.length === 0) return 'software-engineering' // Default domain
  
  // Sort domains by score in descending order
  const sortedDomains = entries.sort((a, b) => b[1] - a[1])
  
  // If the top domain has a score of 0, return the default domain
  if (sortedDomains[0][1] === 0) return 'software-engineering'
  
  // Return the domain with the highest score
  return sortedDomains[0][0]
}

/**
 * Get a random subset of questions for a domain
 * This helps to provide variety in the questions presented to users
 */
export function getRandomQuestionsByDomain(domain: string, count: number = 10): Question[] {
  const allQuestions = getQuestionsByDomain(domain)
  
  // If we have fewer questions than requested, return all of them
  if (allQuestions.length <= count) {
    return allQuestions
  }
  
  // Shuffle the questions and take the first 'count' items
  return shuffleArray(allQuestions).slice(0, count)
}

/**
 * Shuffle an array using the Fisher-Yates algorithm
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

/**
 * Get questions by difficulty level within a domain
 * This allows for progressive difficulty in the test
 */
export function getQuestionsByDomainAndDifficulty(domain: string, difficulty: 'easy' | 'medium' | 'hard'): Question[] {
  // In a real implementation, questions would have a difficulty property
  // For now, we'll simulate this by using question ID ranges
  const allQuestions = getQuestionsByDomain(domain)
  
  // Simple simulation of difficulty based on question ID
  switch (difficulty) {
    case 'easy':
      return allQuestions.filter(q => q.id % 3 === 0)
    case 'medium':
      return allQuestions.filter(q => q.id % 3 === 1)
    case 'hard':
      return allQuestions.filter(q => q.id % 3 === 2)
    default:
      return allQuestions
  }
}
