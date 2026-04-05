# Task Management System

A full-stack task management application built with Node.js, TypeScript, Next.js, and MySQL. This system allows users to register, login, and manage their tasks efficiently.

## Features

- User authentication (register/login) with JWT tokens
- Task CRUD operations (Create, Read, Update, Delete)
- Secure password hashing with bcrypt
- MySQL database with Prisma ORM
- TypeScript for type safety
- Responsive frontend with Next.js
- Theme context for UI customization
- Toast notifications for user feedback

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Prisma** - ORM for database management
- **MySQL** - Database
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **Zod** - Input validation

### Frontend
- **Next.js** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Context API** - State management

## Project Structure

```
task-management-system/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── config.ts          # Centralized configuration
│   │   ├── index.ts           # Main server file
│   │   ├── controllers/       # Route handlers
│   │   ├── lib/               # Database client
│   │   ├── middleware/        # Express middleware
│   │   ├── routes/            # API routes
│   │   └── utils/             # Utility functions
│   ├── package.json
│   ├── tsconfig.json
│   └── prisma.config.ts
├── frontend/
│   ├── src/
│   │   ├── app/               # Next.js app router
│   │   ├── components/        # React components
│   │   ├── context/           # React contexts
│   │   ├── types/             # TypeScript types
│   │   └── utils/             # Utility functions
│   ├── package.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   └── postcss.config.mjs
└── README.md
```

## Prerequisites

- Node.js (v18 or higher)
- MySQL (v8 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd task-management-system
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

## Configuration

### Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
# Server Configuration
PORT=3000

# Database Configuration
DATABASE_URL="mysql://username:password@localhost:3306/task_management"

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_REFRESH_SECRET=your_super_secret_refresh_jwt_key_here
```

### Database Setup

1. **Create MySQL Database**
   ```sql
   CREATE DATABASE task_management;
   ```

2. **Run Prisma Migrations**
   ```bash
   cd backend
   npx prisma migrate dev --name init
   ```

3. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

## Running the Application

### Development Mode

1. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Server will run on `http://localhost:3000`

2. **Start Frontend Server**
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend will run on `http://localhost:3001`

### Production Build

1. **Build Backend**
   ```bash
   cd backend
   npm run build
   npm start
   ```

2. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tasks
- `GET /api/tasks` - Get all tasks for authenticated user
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

## Database Schema

### User
- `id` (Primary Key)
- `email` (Unique)
- `password` (Hashed)
- `refreshToken`
- `createdAt`
- `updatedAt`

### Task
- `id` (Primary Key)
- `title`
- `description`
- `status` (PENDING, IN_PROGRESS, COMPLETED)
- `userId` (Foreign Key)
- `createdAt`
- `updatedAt`

## Scripts

### Backend Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run prisma:studio` - Open Prisma Studio

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Prisma](https://www.prisma.io/) for the excellent ORM
- [Next.js](https://nextjs.org/) for the React framework
- [Express.js](https://expressjs.com/) for the backend framework
- [Tailwind CSS](https://tailwindcss.com/) for styling