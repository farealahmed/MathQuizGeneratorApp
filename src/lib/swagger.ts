import swaggerJSDoc from 'swagger-jsdoc'

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Math Quiz Generator API',
      version: '1.0.0',
      description: 'API documentation for the Math Quiz Generator application',
      contact: {
        name: 'API Support',
        email: 'support@mathquizgenerator.com',
      },
    },
    servers: [
      {
        url: process.env.NODE_ENV === 'production' 
          ? 'https://your-domain.com' 
          : 'http://localhost:3000',
        description: process.env.NODE_ENV === 'production' 
          ? 'Production server' 
          : 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        sessionAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'next-auth.session-token',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'User ID',
            },
            name: {
              type: 'string',
              description: 'User full name',
            },
            username: {
              type: 'string',
              description: 'Unique username',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation date',
            },
          },
        },
        Quiz: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Quiz ID',
            },
            title: {
              type: 'string',
              description: 'Quiz title',
            },
            description: {
              type: 'string',
              description: 'Quiz description',
            },
            topic: {
              type: 'string',
              description: 'Quiz topic/subject',
            },
            difficulty: {
              type: 'string',
              enum: ['easy', 'medium', 'hard'],
              description: 'Quiz difficulty level',
            },
            questions: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Question',
              },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Quiz creation date',
            },
            userId: {
              type: 'string',
              description: 'ID of the user who created the quiz',
            },
          },
        },
        Question: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Question ID',
            },
            question: {
              type: 'string',
              description: 'The question text',
            },
            options: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Multiple choice options',
            },
            correctAnswer: {
              type: 'string',
              description: 'The correct answer',
            },
            explanation: {
              type: 'string',
              description: 'Explanation for the correct answer',
            },
          },
        },
        QuizAttempt: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Attempt ID',
            },
            quizId: {
              type: 'string',
              description: 'Quiz ID',
            },
            userId: {
              type: 'string',
              description: 'User ID',
            },
            answers: {
              type: 'object',
              description: 'User answers (questionId -> answer)',
            },
            score: {
              type: 'number',
              description: 'Score percentage (0-100)',
            },
            completedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Completion timestamp',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message',
            },
            code: {
              type: 'string',
              description: 'Error code',
            },
          },
        },
        Success: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Success message',
            },
          },
        },
      },
    },
    security: [
      {
        sessionAuth: [],
      },
    ],
  },
  apis: [
    './src/app/api/**/*.ts', // Path to the API files
  ],
}

export const swaggerSpec = swaggerJSDoc(options)