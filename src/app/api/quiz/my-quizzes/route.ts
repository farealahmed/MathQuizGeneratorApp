import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * @swagger
 * /api/quiz/my-quizzes:
 *   get:
 *     summary: Get user's quizzes
 *     description: Retrieves all quizzes created by the authenticated user with pagination
 *     tags:
 *       - Quiz
 *     security:
 *       - bearerAuth: []
 *       - sessionAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of quizzes per page
 *     responses:
 *       200:
 *         description: User's quizzes retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 quizzes:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         description: Quiz ID
 *                       title:
 *                         type: string
 *                         description: Quiz title
 *                       description:
 *                         type: string
 *                         description: Quiz description
 *                       topic:
 *                         type: string
 *                         description: Quiz topic
 *                       difficulty:
 *                         type: string
 *                         enum: [easy, medium, hard]
 *                         description: Quiz difficulty
 *                       questionCount:
 *                         type: integer
 *                         description: Number of questions in the quiz
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         description: Quiz creation timestamp
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         description: Quiz last update timestamp
 *                       latestAttempt:
 *                         type: object
 *                         nullable: true
 *                         properties:
 *                           id:
 *                             type: string
 *                           score:
 *                             type: integer
 *                           completedAt:
 *                             type: string
 *                             format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     totalCount:
 *                       type: integer
 *                     hasNextPage:
 *                       type: boolean
 *                     hasPreviousPage:
 *                       type: boolean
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
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    // Get user's quizzes with pagination
    const [quizzes, totalCount] = await Promise.all([
      prisma.quiz.findMany({
        where: {
          userId: session.user.id,
        },
        include: {
          questions: {
            select: {
              id: true,
            }
          },
          attempts: {
            where: {
              userId: session.user.id
            },
            select: {
              id: true,
              score: true,
              completedAt: true,
            },
            orderBy: {
              completedAt: 'desc'
            },
            take: 1, // Get only the latest attempt
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit,
      }),
      prisma.quiz.count({
        where: {
          userId: session.user.id,
        }
      })
    ])

    // Format the response
    const formattedQuizzes = quizzes.map((quiz: any) => ({
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      topic: quiz.topic,
      difficulty: quiz.difficulty,
      questionCount: quiz.questions.length,
      createdAt: quiz.createdAt,
      updatedAt: quiz.updatedAt,
      latestAttempt: quiz.attempts[0] || null,
    }))

    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json({
      quizzes: formattedQuizzes,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      }
    })

  } catch (error) {
    console.error('My math quizzes fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}