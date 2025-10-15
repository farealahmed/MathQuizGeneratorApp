'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/ui/ProtectedRoute'

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: string
  explanation?: string
}

interface Quiz {
  id: string
  title: string
  description?: string
  topic: string
  difficulty: string
  questions: Question[]
}

export default function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showResults, setShowResults] = useState(false)
  const [results, setResults] = useState<any>(null)

  const fetchQuiz = useCallback(async () => {
    try {
      const response = await fetch(`/api/quiz/${resolvedParams.id}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch quiz')
      }

      setQuiz(data.quiz)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }, [resolvedParams.id])

  useEffect(() => {
    fetchQuiz()
  }, [fetchQuiz])

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer,
    }))
  }

  const handleNext = () => {
    if (currentQuestionIndex < (quiz?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const handleSubmit = async () => {
    if (!quiz) return

    setIsSubmitting(true)
    try {
      const formattedAnswers = quiz.questions.map(question => ({
        questionId: question.id,
        selectedAnswer: answers[question.id] || '',
      }))

      const response = await fetch(`/api/quiz/${resolvedParams.id}/attempt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answers: formattedAnswers }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit quiz')
      }

      setResults(data.attempt)
      setShowResults(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading quiz...</p>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  if (error) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => router.push('/dashboard')}
              className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  if (showResults && results) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white shadow rounded-lg p-6">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Results</h1>
                <div className="text-6xl font-bold text-indigo-600 mb-2">{results.score}%</div>
                <p className="text-gray-600">
                  You got {results.correctAnswers} out of {results.totalQuestions} questions correct
                </p>
              </div>

              <div className="space-y-6">
                {results.results.map((result: any, index: number) => {
                  const question = quiz?.questions.find(q => q.id === result.questionId)
                  if (!question) return null

                  return (
                    <div key={result.questionId} className="border rounded-lg p-6 bg-white">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="font-semibold text-lg text-gray-900">
                          Question {index + 1}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          result.isCorrect 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {result.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                        </span>
                      </div>
                      
                      <p className="text-gray-800 mb-4 font-medium">{question.question}</p>
                      
                      <div className="space-y-2 mb-4">
                        {question.options.map((option: string, optionIndex: number) => {
                          // Enhanced comparison logic for better matching
                          const isUserAnswer = option === result.selectedAnswer || 
                                             option.trim() === result.selectedAnswer.trim()
                          
                          // Check if this option is the correct answer using multiple methods
                          const isCorrectAnswer = (() => {
                            const optionTrimmed = option.trim()
                            const correctAnswerTrimmed = result.correctAnswer.trim()
                            
                            // Direct match
                            if (optionTrimmed === correctAnswerTrimmed) return true
                            
                            // Check if correctAnswer is a letter index (A, B, C, D)
                            if (/^[A-D]$/i.test(correctAnswerTrimmed)) {
                              const correctIndex = correctAnswerTrimmed.toUpperCase().charCodeAt(0) - 'A'.charCodeAt(0)
                              if (correctIndex === optionIndex) return true
                            }
                            
                            // Check if option value matches (remove "A. " prefix)
                            const optionValue = optionTrimmed.replace(/^[A-D]\.\s*/, '').trim()
                            if (optionValue === correctAnswerTrimmed) return true
                            
                            // Numeric comparison for math answers
                            const optionNum = parseFloat(optionValue)
                            const correctNum = parseFloat(correctAnswerTrimmed)
                            if (!isNaN(optionNum) && !isNaN(correctNum)) {
                              return Math.abs(optionNum - correctNum) < 0.0001
                            }
                            
                            return false
                          })()
                          
                          let optionClass = "p-3 rounded-lg border "
                          if (isCorrectAnswer && isUserAnswer) {
                            // User selected correct answer
                            optionClass += "bg-green-50 border-green-300 text-green-800"
                          } else if (isCorrectAnswer) {
                            // Correct answer (not selected by user)
                            optionClass += "bg-green-50 border-green-300 text-green-700"
                          } else if (isUserAnswer) {
                            // User's incorrect answer
                            optionClass += "bg-red-50 border-red-300 text-red-800"
                          } else {
                            // Other options
                            optionClass += "bg-gray-50 border-gray-200 text-gray-600"
                          }
                          
                          return (
                            <div key={optionIndex} className={optionClass}>
                              <div className="flex items-center justify-between">
                                <span>{String.fromCharCode(65 + optionIndex)}. {option}</span>
                                <div className="flex space-x-2">
                                  {isUserAnswer && (
                                    <span className="text-xs font-medium px-2 py-1 rounded bg-blue-100 text-blue-800">
                                      Your Answer
                                    </span>
                                  )}
                                  {isCorrectAnswer && (
                                    <span className="text-xs font-medium px-2 py-1 rounded bg-green-100 text-green-800">
                                      Correct Answer
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                      
                      {result.explanation && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <h4 className="font-medium text-blue-900 mb-2">Explanation:</h4>
                          <p className="text-blue-800 text-sm">{result.explanation}</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-8 flex justify-center space-x-4">
                <button
                  onClick={() => router.push('/my-quizzes')}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700"
                >
                  View My Quizzes
                </button>
                <button
                  onClick={() => router.push('/dashboard')}
                  className="bg-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-400"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  if (!quiz) return null

  const currentQuestion = quiz.questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100
  const answeredQuestions = Object.keys(answers).length
  const allQuestionsAnswered = answeredQuestions === quiz.questions.length

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white shadow rounded-lg p-6">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
              {quiz.description && (
                <p className="text-gray-600 mb-4">{quiz.description}</p>
              )}
              
              {/* Progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div 
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-sm text-gray-600">
                <span>Question {currentQuestionIndex + 1} of {quiz.questions.length}</span>
                <span>{answeredQuestions} answered</span>
              </div>
            </div>

            {/* Question */}
            <div className="mb-8">
              <h2 className="text-xl font-medium text-gray-900 mb-6">
                {currentQuestion.question}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <label
                    key={index}
                    className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                      answers[currentQuestion.id] === option
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestion.id}`}
                      value={option}
                      checked={answers[currentQuestion.id] === option}
                      onChange={() => handleAnswerSelect(currentQuestion.id, option)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                    />
                    <span className="ml-3 text-gray-900">{option}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center">
              <button
                onClick={handlePrevious}
                disabled={currentQuestionIndex === 0}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <div className="flex space-x-3">
                {currentQuestionIndex < quiz.questions.length - 1 ? (
                  <button
                    onClick={handleNext}
                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={!allQuestionsAnswered || isSubmitting}
                    className="px-6 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
                  </button>
                )}
              </div>
            </div>

            {!allQuestionsAnswered && currentQuestionIndex === quiz.questions.length - 1 && (
              <p className="text-center text-sm text-red-600 mt-4">
                Please answer all questions before submitting
              </p>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}