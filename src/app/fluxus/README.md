# Fluxus - Personal Wellness Tracker

Fluxus is a comprehensive personal wellness tracking application integrated into your portfolio website. It provides users with tools to track their daily mood, steps, habits, and tasks in a beautiful, modern interface.

## ✨ Features

- **User Authentication**: Secure registration with whitelist approval system
- **Mood Tracking**: Daily mood logging with 1-10 scale and notes
- **Step Counting**: Daily step tracking with progress visualization
- **Habit Management**: Create and track daily habits with streak counting
- **Task Organization**: Manage daily tasks with difficulty levels and grading
- **Admin Panel**: User approval system for account management

## 🚀 Getting Started

1. **Install Dependencies**: Run `npm install` in your project root
2. **Environment Setup**: Create `.env.local` with database and security credentials
3. **Database Setup**: Configure MariaDB/MySQL database connection
4. **Run Development**: Execute `npm run dev` to start the application

## 🌐 Access Points

- **Main App**: `/fluxus` - Authentication and registration
- **Dashboard**: `/fluxus/dashboard` - Main tracking interface
- **Admin Panel**: `/fluxus/admin` - User approval management

## 🏗️ Architecture

Built with Next.js 15, TypeScript, and TailwindCSS. Features a responsive design with smooth animations powered by Framer Motion.

## 🔐 Security

- JWT-based authentication with secure cookies
- Password hashing using bcrypt
- Admin-only access to user approval system
- Environment variable configuration for sensitive data

## 📱 Responsive Design

Optimized for all device sizes with a mobile-first approach and intuitive user experience.

---

For detailed setup instructions, see `FLUXUS_SETUP_GUIDE.md` in your project root.
