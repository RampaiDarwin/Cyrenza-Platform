# Cyrenza Platform

Next-generation AI Employee platform for modern organizations. Cyrenza provides a unified dashboard where users can interact with specialized AI Employees, assign tasks, and receive expert-level outputs in real time.

## 🚀 Features

- **AI Employees**: Specialized virtual experts with unique personas and capabilities
- **Unified Dashboard**: Central hub for all AI interactions and analytics
- **Task Management**: Assign and track tasks across AI Employees
- **Real-time Chat**: Conversational interface with AI Employees
- **Analytics**: Comprehensive metrics and performance tracking
- **Modern UI/UX**: Beautiful, responsive design built with React and Tailwind CSS

## 🛠 Tech Stack

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **Routing**: React Router DOM
- **UI Components**: Radix UI + Headless UI
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React + Heroicons
- **Charts**: Recharts
- **Animation**: Framer Motion

## 🏗 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Basic UI components
│   ├── layout/         # Layout components
│   └── ai-employees/   # AI Employee specific components
├── pages/              # Page components
├── hooks/              # Custom React hooks
├── store/              # Zustand state management
├── types/              # TypeScript type definitions
├── utils/              # Utility functions and constants
└── assets/             # Static assets
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cyrenza-platform-vite
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📜 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint and fix issues
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript type checking

## 🎨 Design System

The project uses a custom design system built on Tailwind CSS with:

- **Color Palette**: Primary (blue), Secondary (gray), Accent (purple)
- **Typography**: Inter font family with custom font weights
- **Components**: Consistent styling using Tailwind utilities
- **Dark Mode**: Built-in support for light/dark themes
- **Responsive**: Mobile-first design approach

## 🧩 Key Components

### AI Employees
- Cy Strategic Analyst (Strategic Analyst)
- Cy Marketing Specialist (Marketing Specialist)
- Cy Operations (Operations Manager)
- Cy Data Analyst (Data Analyst)
- Cy Innovations (Innovation Consultant)

### Core Features
- Dashboard with real-time metrics
- AI Employee directory and profiles
- Task assignment and tracking
- Conversation interface
- Analytics and reporting

## 🔧 Development

### Code Style
- ESLint for code linting
- Prettier for code formatting
- TypeScript for type safety
- Conventional commit messages

### State Management
Using Zustand for lightweight state management:
- Auth store for user authentication
- AI Employees store for employee data
- Tasks store for task management
- UI store for interface state

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (320px - 767px)

## 🔒 Security

- Type-safe development with TypeScript
- Input validation with Zod schemas
- Secure state management
- Environment-based configuration

## 🚀 Deployment

The application can be deployed to any static hosting service:

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder** to your hosting service

Popular options:
- Vercel
- Netlify
- AWS S3 + CloudFront
- GitHub Pages

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is proprietary software. All rights reserved.

---

**Built with ❤️ for the future of work**
# Last updated: Thu Aug  7 23:10:52 SAST 2025
