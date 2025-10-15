import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import Groq from 'groq-sdk'

const generateQuizSchema = z.object({
  topic: z.string().min(1, 'Topic is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  questionCount: z.number().min(1).max(20).default(5),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
})

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

// AI-powered math quiz generation function using Groq
async function generateQuizQuestions(topic: string, difficulty: string, count: number, title: string, description?: string) {
  try {
    const prompt = `Generate ${count} multiple choice math quiz questions about "${topic}" with ${difficulty} difficulty level.

Quiz Title: ${title}
${description ? `Description: ${description}` : ''}

Requirements:
- Each question should have exactly 4 options (A, B, C, D)
- Only one correct answer per question
- Include a brief explanation for the correct answer
- Focus on mathematical concepts, calculations, and problem-solving
- For topics like algebra, geometry, calculus, statistics, generate appropriate math problems
- Make questions appropriate for ${difficulty} difficulty level

Return the response as a valid JSON array with this exact structure:
[
  {
    "question": "Question text here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A",
    "explanation": "Explanation of why this is correct"
  }
]

Important: Return ONLY the JSON array, no additional text or formatting.`

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.7,
      max_tokens: 2048,
    })

    const response = completion.choices[0]?.message?.content
    if (!response) {
      throw new Error('No response from Groq API')
    }

    // Parse the JSON response
    let questions
    try {
      questions = JSON.parse(response)
    } catch (parseError) {
      console.error('Failed to parse Groq response:', response)
      throw new Error('Invalid JSON response from AI')
    }

    // Validate the response structure
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error('Invalid questions format from AI')
    }

    // Ensure each question has the required fields
    const validatedQuestions = questions.map((q, index) => {
      if (!q.question || !Array.isArray(q.options) || q.options.length !== 4 || !q.correctAnswer || !q.explanation) {
        throw new Error(`Invalid question format at index ${index}`)
      }
      return {
        question: String(q.question),
        options: q.options.map(String),
        correctAnswer: String(q.correctAnswer),
        explanation: String(q.explanation)
      }
    })

    return validatedQuestions.slice(0, count)

  } catch (error) {
    console.error('Error generating questions with Groq:', error)
    
    // Fallback to simple math questions for math topics
    if (topic.toLowerCase().includes('math') || topic.toLowerCase().includes('algebra') || topic.toLowerCase().includes('geometry') || topic.toLowerCase().includes('calculus') || topic.toLowerCase().includes('statistics') || topic.toLowerCase().includes('addition')) {
      return generateFallbackMathQuestions(difficulty, count)
    }
    
    // Fallback to generic questions for other topics
    return generateFallbackQuestions(topic, difficulty, count)
  }
}

// Fallback math questions generator
function generateFallbackMathQuestions(difficulty: string, count: number) {
  const questions = []
  const operations = ['+', '-', '×', '÷']
  
  for (let i = 0; i < count; i++) {
    let num1: number = 1, num2: number = 1, correctAnswer: number = 0, operation: string, questionText: string = '', explanationText: string = ''
    
    // Choose random operation
    operation = operations[Math.floor(Math.random() * operations.length)]
    
    // Generate numbers based on difficulty and operation
    switch (difficulty.toLowerCase()) {
      case 'easy':
        if (operation === '÷') {
          // For division, ensure clean division
          correctAnswer = Math.floor(Math.random() * 10) + 1 // 1-10
          num2 = Math.floor(Math.random() * 9) + 1 // 1-9
          num1 = correctAnswer * num2
        } else {
          num1 = Math.floor(Math.random() * 10) + 1 // 1-10
          num2 = Math.floor(Math.random() * 10) + 1 // 1-10
        }
        break
      case 'medium':
        if (operation === '÷') {
          correctAnswer = Math.floor(Math.random() * 20) + 5 // 5-24
          num2 = Math.floor(Math.random() * 9) + 2 // 2-10
          num1 = correctAnswer * num2
        } else {
          num1 = Math.floor(Math.random() * 50) + 10 // 10-59
          num2 = Math.floor(Math.random() * 50) + 10 // 10-59
        }
        break
      case 'hard':
        if (operation === '÷') {
          correctAnswer = Math.floor(Math.random() * 50) + 10 // 10-59
          num2 = Math.floor(Math.random() * 12) + 3 // 3-14
          num1 = correctAnswer * num2
        } else {
          num1 = Math.floor(Math.random() * 100) + 50 // 50-149
          num2 = Math.floor(Math.random() * 100) + 50 // 50-149
        }
        break
      default:
        num1 = Math.floor(Math.random() * 10) + 1
        num2 = Math.floor(Math.random() * 10) + 1
    }
    
    // Calculate correct answer based on operation
    switch (operation) {
      case '+':
        correctAnswer = num1 + num2
        questionText = `${num1} + ${num2} = ?`
        explanationText = `${num1} + ${num2} = ${correctAnswer}`
        break
      case '-':
        // Ensure positive result for subtraction
        if (num1 < num2) [num1, num2] = [num2, num1]
        correctAnswer = num1 - num2
        questionText = `${num1} - ${num2} = ?`
        explanationText = `${num1} - ${num2} = ${correctAnswer}`
        break
      case '×':
        correctAnswer = num1 * num2
        questionText = `${num1} × ${num2} = ?`
        explanationText = `${num1} × ${num2} = ${correctAnswer}`
        break
      case '÷':
        // correctAnswer and num1 already calculated above for clean division
        questionText = `${num1} ÷ ${num2} = ?`
        explanationText = `${num1} ÷ ${num2} = ${correctAnswer}`
        break
      default:
        // Fallback to addition
        correctAnswer = num1 + num2
        questionText = `${num1} + ${num2} = ?`
        explanationText = `${num1} + ${num2} = ${correctAnswer}`
    }
    
    // Generate wrong options
    const wrongOptions: number[] = []
    while (wrongOptions.length < 3) {
      let wrongAnswer
      if (difficulty === 'easy') {
        wrongAnswer = correctAnswer + Math.floor(Math.random() * 10) - 5
      } else {
        wrongAnswer = correctAnswer + Math.floor(Math.random() * 20) - 10
      }
      
      if (wrongAnswer !== correctAnswer && wrongAnswer > 0 && !wrongOptions.includes(wrongAnswer)) {
        wrongOptions.push(wrongAnswer)
      }
    }
    
    // Shuffle options
    const allOptions = [correctAnswer, ...wrongOptions]
    const shuffledOptions = allOptions.sort(() => Math.random() - 0.5)
    
    questions.push({
      question: questionText,
      options: shuffledOptions.map(String),
      correctAnswer: String(correctAnswer),
      explanation: explanationText
    })
  }
  
  return questions
}

// Fallback generic questions generator
function generateFallbackQuestions(topic: string, difficulty: string, count: number) {
  const sampleQuestions = [
    {
      question: `What is a fundamental concept in ${topic}?`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswer: 'Option A',
      explanation: `This is the correct answer because it represents a key principle in ${topic}.`
    },
    {
      question: `Which of the following is most important when studying ${topic}?`,
      options: ['Understanding basics', 'Memorizing facts', 'Skipping theory', 'Avoiding practice'],
      correctAnswer: 'Understanding basics',
      explanation: 'Understanding the fundamentals is crucial for mastering any subject.'
    },
    {
      question: `In ${topic}, what should you focus on first?`,
      options: ['Advanced topics', 'Core concepts', 'Random facts', 'Complex problems'],
      correctAnswer: 'Core concepts',
      explanation: 'Starting with core concepts provides a solid foundation for learning.'
    },
    {
      question: `What is the best approach to learning ${topic}?`,
      options: ['Practice regularly', 'Study once', 'Avoid questions', 'Skip fundamentals'],
      correctAnswer: 'Practice regularly',
      explanation: 'Regular practice helps reinforce learning and improve understanding.'
    },
    {
      question: `Why is ${topic} important to study?`,
      options: ['It builds knowledge', 'It is easy', 'It is boring', 'It is optional'],
      correctAnswer: 'It builds knowledge',
      explanation: 'Studying any subject helps build knowledge and critical thinking skills.'
    }
  ]

  return sampleQuestions.slice(0, count)
}

/**
 * @swagger
 * /api/quiz/generate:
 *   post:
 *     summary: Generate a new quiz
 *     description: Creates a new quiz with AI-generated questions based on the specified topic and difficulty
 *     tags:
 *       - Quiz
 *     security:
 *       - bearerAuth: []
 *       - sessionAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - topic
 *               - title
 *             properties:
 *               topic:
 *                 type: string
 *                 minLength: 1
 *                 description: The topic for the quiz questions
 *                 example: "Algebra"
 *               title:
 *                 type: string
 *                 minLength: 1
 *                 description: The title of the quiz
 *                 example: "Basic Algebra Quiz"
 *               description:
 *                 type: string
 *                 description: Optional description of the quiz
 *                 example: "A quiz covering basic algebraic concepts"
 *               difficulty:
 *                 type: string
 *                 enum: [easy, medium, hard]
 *                 default: medium
 *                 description: Difficulty level of the quiz
 *               questionCount:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 20
 *                 default: 5
 *                 description: Number of questions to generate
 *     responses:
 *       201:
 *         description: Quiz generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Math quiz generated successfully"
 *                 quiz:
 *                   $ref: '#/components/schemas/Quiz'
 *       400:
 *         description: Bad request - validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid input"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Unauthorized - user not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { topic, difficulty, questionCount, title, description } = generateQuizSchema.parse(body)

    // Generate quiz questions
    const questions = await generateQuizQuestions(topic, difficulty, questionCount, title, description)

    // Create quiz in database
    const quiz = await prisma.quiz.create({
      data: {
        title,
        description,
        topic,
        difficulty,
        userId: session.user.id,
        questions: {
          create: questions.map(q => ({
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
          }))
        }
      },
      include: {
        questions: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Math quiz generated successfully',
      quiz
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Math quiz generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}