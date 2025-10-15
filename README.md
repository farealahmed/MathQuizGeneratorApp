# Math Quiz Generator App

A modern, AI-powered quiz generation application built with Next.js, featuring user authentication, dynamic quiz creation, and comprehensive API documentation.

## 🚀 Features

### Core Functionality
- **AI-Powered Quiz Generation**: Create custom math quizzes using Groq AI with configurable topics, difficulty levels, and question counts
- **User Authentication**: Secure registration and login system with NextAuth.js
- **Quiz Management**: Create, edit, delete, and attempt quizzes with progress tracking
- **Interactive UI**: Modern, responsive design with Tailwind CSS
- **API Documentation**: Complete Swagger/OpenAPI documentation for all endpoints

### Technical Features
- **Full-Stack TypeScript**: End-to-end type safety
- **Database Integration**: PostgreSQL with Prisma ORM
- **Comprehensive Testing**: Unit tests and integration tests with Jest
- **Input Validation**: Zod schema validation for all forms and APIs
- **Error Handling**: Robust error handling with user-friendly messages

## 🛠️ Technology Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, NextAuth.js
- **Database**: PostgreSQL with Prisma ORM
- **AI Integration**: Groq API for quiz generation
- **Testing**: Jest, React Testing Library
- **Documentation**: Swagger UI, OpenAPI 3.0
- **Validation**: Zod for schema validation
- **Styling**: Tailwind CSS with responsive design

## 📋 Development Timeline

### Phase 1: Project Setup & Authentication
1. **Initial Setup**
   - Created Next.js project with TypeScript
   - Configured Tailwind CSS for styling
   - Set up project structure and basic routing

2. **Authentication System**
   - Implemented user registration with validation
   - Added secure password hashing with bcrypt
   - Created sign-in/sign-up pages with form validation
   - Integrated NextAuth.js for session management

### Phase 2: Quiz Generation & Management
3. **AI-Powered Quiz Generation**
   - Integrated Groq AI API for dynamic question generation
   - Created quiz generation form with topic and difficulty selection
   - Implemented fallback question generation for reliability
   - Added quiz storage and retrieval system

4. **Quiz Management Features**
   - Built quiz listing page with pagination
   - Created quiz editing and deletion functionality
   - Implemented quiz attempt tracking and scoring
   - Added user-specific quiz access controls

### Phase 3: Testing & Quality Assurance
5. **Comprehensive Testing Suite**
   - Created validation utility functions for centralized logic
   - Implemented unit tests for all validation functions
   - Built integration tests for user registration flow
   - Configured Jest with proper TypeScript and DOM support
   - Added test coverage for error handling and edge cases

### Phase 4: API Documentation
6. **Swagger/OpenAPI Integration**
   - Installed and configured Swagger UI React
   - Created comprehensive API documentation
   - Documented all authentication and quiz endpoints
   - Added interactive API testing interface
   - Implemented proper schema definitions and error responses

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Groq API key for AI quiz generation

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd math-quiz-generator-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file with the following variables:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/quiz_db"
   
   # NextAuth
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"
   
   # Groq AI
   GROQ_API_KEY="your-groq-api-key"
   ```

4. **Database Setup**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Run database migrations
   npx prisma db push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Main app: http://localhost:3000
   - API documentation: http://localhost:3000/api-docs

## 🧪 Testing

Run the comprehensive test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Coverage
- **Unit Tests**: Validation functions, utility methods
- **Integration Tests**: User registration flow, API endpoints
- **Error Handling**: Network errors, validation failures
- **Edge Cases**: Invalid inputs, authentication states

## 📚 API Documentation

The application includes comprehensive API documentation accessible at `/api-docs`. The documentation covers:

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- Authentication handled by NextAuth.js

### Quiz Management Endpoints
- `POST /api/quiz/generate` - Generate new quiz with AI
- `GET /api/quiz/{id}` - Get specific quiz
- `PUT /api/quiz/{id}` - Update quiz details
- `DELETE /api/quiz/{id}` - Delete quiz
- `GET /api/quiz/my-quizzes` - Get user's quizzes with pagination

All endpoints include:
- Request/response schemas
- Authentication requirements
- Error response formats
- Interactive testing interface

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── quiz/          # Quiz management endpoints
│   │   └── docs/          # Swagger JSON endpoint
│   ├── auth/              # Authentication pages
│   ├── quiz/              # Quiz-related pages
│   └── api-docs/          # Swagger UI page
├── components/            # Reusable React components
├── lib/                   # Configuration and utilities
│   ├── auth.ts           # NextAuth configuration
│   ├── prisma.ts         # Database client
│   └── swagger.ts        # API documentation config
├── utils/                 # Utility functions
│   └── validation.ts     # Form validation logic
├── __tests__/            # Test files
│   ├── validation.unit.test.ts
│   └── signup.integration.test.tsx
└── types/                # TypeScript type definitions
```

## 🔧 Configuration Files

- **`jest.config.js`** - Jest testing configuration
- **`jest.setup.js`** - Test environment setup
- **`prisma/schema.prisma`** - Database schema
- **`tailwind.config.js`** - Tailwind CSS configuration
- **`next.config.js`** - Next.js configuration
- **`tsconfig.json`** - TypeScript configuration

## 🚀 Deployment

The application is ready for deployment on platforms like Vercel, Netlify, or any Node.js hosting service. Make sure to:

1. Set up environment variables in your hosting platform
2. Configure your PostgreSQL database
3. Update the `NEXTAUTH_URL` for production
4. Ensure your Groq API key is properly configured

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **Groq AI** for powerful quiz generation capabilities
- **Next.js** for the excellent full-stack framework
- **Prisma** for seamless database management
- **Tailwind CSS** for beautiful, responsive styling
- **Jest & React Testing Library** for comprehensive testing tools