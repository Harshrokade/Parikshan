import { create } from "zustand"
import { persist } from "zustand/middleware"

export type UserData = {
  resumeFile: File | null
  jobDescription: string
  domain: string
  aptitudeAnswers: Record<number, string>
  interviewMessages: Array<{ role: "user" | "assistant"; content: string }>
  resumeAnalysis: string | null
  aptitudeFeedback: string | null
  interviewFeedback: string | null
  currentStep: number
}

type UserStore = {
  userData: UserData
  setResumeData: (file: File | null, jobDescription: string) => void
  setDomain: (domain: string) => void
  setAptitudeAnswer: (questionId: number, answer: string) => void
  addInterviewMessage: (role: "user" | "assistant", content: string) => void
  setResumeAnalysis: (analysis: string) => void
  setAptitudeFeedback: (feedback: string) => void
  setInterviewFeedback: (feedback: string) => void
  setCurrentStep: (step: number) => void
  resetUserData: () => void
}

const initialUserData: UserData = {
  resumeFile: null,
  jobDescription: "",
  domain: "frontend",
  aptitudeAnswers: {},
  interviewMessages: [],
  resumeAnalysis: null,
  aptitudeFeedback: null,
  interviewFeedback: null,
  currentStep: 0,
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      userData: initialUserData,
      setResumeData: (file, jobDescription) =>
        set((state) => ({
          userData: {
            ...state.userData,
            resumeFile: file,
            jobDescription,
          },
        })),
      setDomain: (domain) =>
        set((state) => ({
          userData: {
            ...state.userData,
            domain,
          },
        })),
      setAptitudeAnswer: (questionId, answer) =>
        set((state) => ({
          userData: {
            ...state.userData,
            aptitudeAnswers: {
              ...state.userData.aptitudeAnswers,
              [questionId]: answer,
            },
          },
        })),
      addInterviewMessage: (role, content) =>
        set((state) => ({
          userData: {
            ...state.userData,
            interviewMessages: [...state.userData.interviewMessages, { role, content }],
          },
        })),
      setResumeAnalysis: (analysis) =>
        set((state) => ({
          userData: {
            ...state.userData,
            resumeAnalysis: analysis,
          },
        })),
      setAptitudeFeedback: (feedback) =>
        set((state) => ({
          userData: {
            ...state.userData,
            aptitudeFeedback: feedback,
          },
        })),
      setInterviewFeedback: (feedback) =>
        set((state) => ({
          userData: {
            ...state.userData,
            interviewFeedback: feedback,
          },
        })),
      setCurrentStep: (step) =>
        set((state) => ({
          userData: {
            ...state.userData,
            currentStep: step,
          },
        })),
      resetUserData: () => set({ userData: initialUserData }),
    }),
    {
      name: "parikshan-user-data",
    }
  )
)