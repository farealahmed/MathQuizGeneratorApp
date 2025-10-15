import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const attemptSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string(),
    selectedAnswer: z.string(),
  }))
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    const resolvedParams = await params
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { answers } = attemptSchema.parse(body)

    // Get quiz with questions
    const quiz = await prisma.quiz.findUnique({
      where: {
        id: resolvedParams.id,
      },
      include: {
        questions: true,
      }
    })

    if (!quiz) {
      return NextResponse.json(
        { error: 'Quiz not found' },
        { status: 404 }
      )
    }

    // Calculate score
    let correctAnswers = 0
    const totalQuestions = quiz.questions.length
    
    const detailedResults = answers.map(answer => {
      const question = quiz.questions.find((q: any) => q.id === answer.questionId)
      if (!question) {
        return {
          questionId: answer.questionId,
          isCorrect: false,
          selectedAnswer: answer.selectedAnswer,
          correctAnswer: '',
          explanation: ''
        }
      }

      // Mathematical verification function
      function verifyMathAnswer(question: string, userAnswer: string): boolean {
        // Extract math expression from question
        const mathPattern = /(\d+(?:\.\d+)?)\s*([+\-×÷*/])\s*(\d+(?:\.\d+)?)\s*=\s*\?/
        const match = question.match(mathPattern)
        
        if (!match) {
          return true // Not a simple math question, skip verification
        }
        
        const [, num1Str, operator, num2Str] = match
        const num1 = parseFloat(num1Str)
        const num2 = parseFloat(num2Str)
        const userNum = parseFloat(userAnswer.replace(/^[A-D]\.\s*/, '').trim())
        
        if (isNaN(num1) || isNaN(num2) || isNaN(userNum)) {
          return true // Can't verify, allow through
        }
        
        let correctResult: number
        switch (operator) {
          case '+':
            correctResult = num1 + num2
            break
          case '-':
            correctResult = num1 - num2
            break
          case '×':
          case '*':
            correctResult = num1 * num2
            break
          case '÷':
          case '/':
            correctResult = num1 / num2
            break
          default:
            return true // Unknown operator, allow through
        }
        
        // Allow small floating point differences
        const tolerance = 0.0001
        return Math.abs(userNum - correctResult) < tolerance
      }

      // Enhanced validation for AI-generated questions
      const isCorrect = validateAnswer(question, answer.selectedAnswer)
      
      function validateAnswer(question: any, userAnswer: string): boolean {
        const userAnswerTrimmed = userAnswer.trim()
        const correctAnswerTrimmed = question.correctAnswer.trim()
        
        // First, verify if this is a math question and the user's answer is mathematically correct
        if (!verifyMathAnswer(question.question, userAnswerTrimmed)) {
          return false // User's answer is mathematically incorrect
        }
        
        // Method 1: Direct exact match
        if (correctAnswerTrimmed === userAnswerTrimmed) {
          return true
        }
        
        // Method 2: Check if correctAnswer is a letter index (A, B, C, D)
        if (/^[A-D]$/i.test(correctAnswerTrimmed)) {
          const correctIndex = correctAnswerTrimmed.toUpperCase().charCodeAt(0) - 'A'.charCodeAt(0)
          if (correctIndex >= 0 && correctIndex < question.options.length) {
            const correctOptionValue = question.options[correctIndex].trim()
            
            // Compare with option value directly
            if (correctOptionValue === userAnswerTrimmed) {
              return true
            }
            
            // Compare with extracted answer (remove "A. " prefix)
            const extractedUserAnswer = userAnswerTrimmed.replace(/^[A-D]\.\s*/, '').trim()
            if (correctOptionValue === extractedUserAnswer) {
              return true
            }
          }
        }
        
        // Method 3: Check if user selected a formatted option (e.g., "A. 42")
        const extractedUserAnswer = userAnswerTrimmed.replace(/^[A-D]\.\s*/, '').trim()
        if (extractedUserAnswer !== userAnswerTrimmed) {
          // User selected a formatted option, compare extracted value
          if (correctAnswerTrimmed === extractedUserAnswer) {
            return true
          }
          
          // Try to find matching option
          for (const option of question.options) {
            const optionValue = option.replace(/^[A-D]\.\s*/, '').trim()
            if (optionValue === correctAnswerTrimmed && option.trim() === userAnswerTrimmed) {
              return true
            }
          }
        }
        
        // Method 4: Numeric comparison for math questions
        const userNum = parseFloat(extractedUserAnswer || userAnswerTrimmed)
        const correctNum = parseFloat(correctAnswerTrimmed)
        
        if (!isNaN(userNum) && !isNaN(correctNum)) {
          // For math questions, allow small floating point differences
          const tolerance = 0.0001
          if (Math.abs(userNum - correctNum) < tolerance) {
            return true
          }
        }
        
        // Method 5: Case-insensitive text comparison for non-numeric answers
        if (isNaN(userNum) && isNaN(correctNum)) {
          if (correctAnswerTrimmed.toLowerCase() === userAnswerTrimmed.toLowerCase() ||
              correctAnswerTrimmed.toLowerCase() === extractedUserAnswer.toLowerCase()) {
            return true
          }
        }
        
        return false
      }
      
      // Debug logging to identify comparison issues
      console.log('Answer comparison debug:', {
        questionId: answer.questionId,
        question: question.question,
        options: question.options,
        storedCorrectAnswer: question.correctAnswer,
        userSelectedAnswer: answer.selectedAnswer,
        extractedUserAnswer: answer.selectedAnswer.replace(/^[A-D]\.\s*/, '').trim(),
        isCorrect: isCorrect,
        exactMatch: question.correctAnswer === answer.selectedAnswer,
        trimmedMatch: question.correctAnswer.trim() === answer.selectedAnswer.trim()
      })
      
      if (isCorrect) correctAnswers++

      return {
        questionId: answer.questionId,
        isCorrect,
        selectedAnswer: answer.selectedAnswer,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation || ''
      }
    })

    const score = Math.round((correctAnswers / totalQuestions) * 100)

    // Save attempt to database
    const attempt = await prisma.quizAttempt.create({
      data: {
        userId: session.user.id,
        quizId: resolvedParams.id,
        score,
        totalQuestions,
        answers: detailedResults,
      },
      include: {
        quiz: {
          select: {
            title: true,
            topic: true,
            difficulty: true,
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Math quiz attempt submitted successfully',
      attempt: {
        id: attempt.id,
        score: attempt.score,
        correctAnswers,
        totalQuestions,
        results: detailedResults,
        quiz: attempt.quiz,
        createdAt: attempt.completedAt,
      }
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Math quiz attempt error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}