# 📝 Keep Notes - Modern Notes Application

A beautiful, modern notes application inspired by Google Keep with Netflix-style authentication. Built with React, Node.js, PostgreSQL, and MongoDB using Docker.

![Keep Notes](https://img.shields.io/badge/Keep-Notes-blue?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.0.0-green?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-purple?style=for-the-badge)

## ✨ Features

### 🎨 **Modern UI Design**
- **shadcn/ui-inspired** components with professional design system
- **Netflix-style authentication** pages with glass morphism effects
- **Google Keep-style notes** interface with masonry grid layout
- **Dark theme** with HSL color system for perfect theming
- **Smooth animations** using Framer Motion
- **Responsive design** that works on all devices

### 🔧 **Technical Features**
- **Real-time updates** with optimistic UI updates
- **Skeleton loading** states for better user experience
- **Toast notifications** for user feedback
- **Modern form validation** with error handling
- **JWT authentication** with secure token management
- **RESTful API** with proper error handling
- **Docker containerization** for easy deployment

### 📱 **User Experience**
- **Create, edit, and delete** notes seamlessly
- **Mark notes as complete** with visual feedback
- **Search through notes** with real-time filtering
- **Filter by status** (All, Active, Completed)
- **Auto-save** functionality while editing
- **Keyboard shortcuts** for power users

## 🏗️ Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   React     │    │   Node.js   │    │ PostgreSQL  │
│  Frontend   │◄──►│   Backend   │◄──►│    Auth     │
│    :3000    │    │    :3001    │    │    :5432    │
└─────────────┘    └─────────────┘    └─────────────┘
                           │
                           ▼
                   ┌─────────────┐
                   │   MongoDB   │
                   │    Todos    │
                   │   :27017    │
                   └─────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd todo-app
```

2. **Start all services**
```bash
docker-compose up --build
```

3. **Access the application**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **pgAdmin**: http://localhost:8080 (admin@example.com / admin123)
- **Mongo Express**: http://localhost:8081 (admin / admin123)

## 📱 Usage

1. **Sign Up**: Create a new account with username and password
2. **Sign In**: Login to your account
3. **Add Todos**: Click the "Add New Todo" button to create tasks
4. **Manage Todos**: Edit, complete, or delete your todos
5. **Filter**: View all, pending, or completed todos

## 🛠️ Development

### Backend Development
```bash
cd backend
npm install
npm run dev
```

### Frontend Development
```bash
cd frontend
npm install
npm start
```

## 🔧 Environment Variables

### Backend (.env)
```env
POSTGRES_HOST=postgres_db
POSTGRES_DB=postgres
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password123
POSTGRES_PORT=5432

MONGODB_URI=mongodb://admin:password123@mongodb_db:27017/todoapp?authSource=admin

JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## 🐳 Docker Services

| Service | Port | Purpose | Credentials |
|---------|------|---------|-------------|
| **Frontend** | 3000 | React App | - |
| **Backend** | 3001 | API Server | - |
| **PostgreSQL** | 5432 | User Auth DB | postgres/password123 |
| **pgAdmin** | 8080 | DB Management | admin@example.com/admin123 |
| **MongoDB** | 27017 | Todo Storage | admin/password123 |
| **Mongo Express** | 8081 | DB Management | admin/admin123 |

## 🎨 UI Features

- **3D Background**: Animated spheres and particle effects
- **Glassmorphism**: Modern glass-like UI elements
- **Smooth Animations**: Page transitions and micro-interactions
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Anime Aesthetics**: Inspired by modern anime visual styles

## 📚 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login user
- `GET /api/auth/profile` - Get user profile

### Todos
- `GET /api/todos` - Get all user todos
- `POST /api/todos` - Create new todo
- `GET /api/todos/:id` - Get specific todo
- `PUT /api/todos/:id` - Update todo
- `PATCH /api/todos/:id/toggle` - Toggle todo completion
- `DELETE /api/todos/:id` - Delete todo

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- Rate limiting
- CORS protection
- Helmet security headers

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📦 Production Deployment

1. **Update environment variables** for production
2. **Change default passwords** and JWT secrets
3. **Configure reverse proxy** (nginx recommended)
4. **Set up SSL certificates**
5. **Monitor logs and performance**

## 🎯 Future Enhancements

- [ ] Real-time collaboration
- [ ] File attachments
- [ ] Todo categories/tags
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Dark/light theme toggle
- [ ] Todo search and filtering
- [ ] Data export functionality

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ and lots of ☕**

*Happy Todo Management! 🎌✨*