# Docker Images Project

This project contains Docker configurations for database services and a complete full-stack notes application.

## Project Structure
```
docker-images/
├── keep-notes/                        # Full-stack notes application
│   ├── frontend/                      # React frontend (port 3000)
│   ├── backend/                       # Node.js API (port 3001)
│   └── docker-compose.yml            # Multi-service orchestration
├── postgres/                          # Standalone PostgreSQL setup
└── mongodb/                           # Standalone MongoDB setup
```

## Available Services

### Keep Notes Application (Full Stack)
- **Frontend**: React app at http://localhost:3000
- **Backend API**: Node.js at http://localhost:3001
- **PostgreSQL**: User authentication (port 5432)
- **MongoDB**: Notes storage (port 27017)
- **pgAdmin**: http://localhost:8080 (admin@example.com/admin123)
- **Mongo Express**: http://localhost:8081 (admin/admin123)

### Standalone Database Services
- **PostgreSQL**: Port 5432, pgAdmin at http://localhost:8080
- **MongoDB**: Port 27017, Mongo Express at http://localhost:8081

## Development Commands

### Keep Notes Application
```bash
# Navigate to main application
cd keep-notes/

# Start all services (frontend, backend, databases)
docker compose up -d

# Rebuild and restart after code changes
docker compose up -d --build

# View running containers
docker ps

# Check logs
docker logs keep_notes_frontend
docker logs keep_notes_backend

# Stop all services
docker compose down
```

### Frontend Development (React)
```bash
cd keep-notes/frontend/

# Install dependencies
npm install

# Start development server (port 3000)
npm start

# Build for production
npm run build

# Run tests
npm test
```

### Backend Development (Node.js)
```bash
cd keep-notes/backend/

# Install dependencies
npm install

# Start development server with auto-reload
npm run dev

# Start production server
npm start
```

### Standalone Database Services

#### PostgreSQL
```bash
cd postgres/
docker compose up -d

# Connect to CLI
docker exec -it postgres_db psql -U postgres
```

#### MongoDB
```bash
cd mongodb/
docker compose up -d

# Connect to CLI
docker exec -it mongodb_db mongosh -u admin -p password123
```

## Architecture Overview

### Keep Notes Application Architecture
The Keep Notes app uses a **multi-database architecture**:

**Frontend (React)**
- Modern UI with shadcn/ui components
- JWT token-based authentication
- Real-time updates with optimistic UI
- Responsive design with Tailwind CSS

**Backend (Node.js/Express)**  
- RESTful API with JWT authentication middleware
- Dual database connections:
  - PostgreSQL for user authentication (`/auth` routes)
  - MongoDB for notes storage (`/todos` routes)
- Environment-based configuration

**Key Files:**
- `keep-notes/backend/models/User.js` - PostgreSQL user operations
- `keep-notes/backend/models/Todo.js` - MongoDB notes operations  
- `keep-notes/backend/routes/auth.js` - Authentication endpoints
- `keep-notes/backend/routes/todos.js` - Notes CRUD endpoints
- `keep-notes/frontend/src/hooks/useAuth.js` - Authentication logic
- `keep-notes/frontend/src/hooks/useTodos.js` - Notes data management

### Database Schema
**PostgreSQL (Users table)**
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**MongoDB (todos collection)**
```javascript
{
  _id: ObjectId,
  title: String,
  content: String,
  completed: Boolean,
  userId: Number, // References PostgreSQL users.id
  createdAt: Date,
  updatedAt: Date
}
```

## Container Services

### Keep Notes Containers
- `keep_notes_frontend` - React app (nginx)
- `keep_notes_backend` - Node.js API server  
- `keep_notes_postgres_db` - PostgreSQL database
- `keep_notes_mongodb_db` - MongoDB database
- `keep_notes_pgadmin` - PostgreSQL web admin
- `keep_notes_mongo_express` - MongoDB web admin

### Health Checks
```bash
# Keep Notes application health
curl http://localhost:3001/api/health

# Database health checks
docker exec keep_notes_postgres_db pg_isready -U postgres
docker exec keep_notes_mongodb_db mongosh -u admin -p password123 --eval "db.adminCommand('ping')"
```

## Debugging Common Issues

### Frontend Issues
- Check browser console for JavaScript errors
- Verify API endpoints are accessible: `curl http://localhost:3001/api/health`
- Check if JWT token is valid in localStorage

### Backend Issues  
- Check logs: `docker logs keep_notes_backend`
- Verify database connections in backend startup logs
- Test API endpoints with curl or Postman

### Database Connection Issues
- Ensure databases are healthy (see health checks above)
- Check container network connectivity
- Verify environment variables match docker-compose.yml

## Production Considerations

**Security Updates Required:**
- Change `JWT_SECRET` in docker-compose.yml
- Update database passwords
- Use HTTPS in production
- Set `NODE_ENV=production`

**Performance:**
- Enable connection pooling for databases
- Add Redis caching for frequently accessed data
- Use CDN for static assets
- Monitor with health endpoints

## Documentation
- **Keep Notes**: Read `keep-notes/DOCUMENTATION.md` for comprehensive guide
- **PostgreSQL**: Read `postgres/postgres_container.md` 
- **MongoDB**: Read `mongodb/mongodb_container.md`