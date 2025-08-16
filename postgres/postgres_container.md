# PostgreSQL Docker Container Guide
*Everything you need to know about running PostgreSQL in Docker with persistence, web interface, and pro tips*

## 🚀 Quick Start (TL;DR)

```bash
# 1. Start PostgreSQL + pgAdmin
cd /home/harshank/docker-images/postgres
docker compose up -d

# 2. Access Database
# CLI: docker exec -it postgres_db psql -U postgres
# Web: http://localhost:8080 (admin@example.com / admin123)

# 3. Stop when done
docker compose down
```

**Connection Info:**
- PostgreSQL: `localhost:5432` (postgres/password123)
- pgAdmin: `http://localhost:8080` (admin@example.com/admin123)

---

## 📋 What We Built

This setup provides:
- **PostgreSQL 15** database with persistent storage
- **pgAdmin** web interface for easy database management
- **Volume persistence** - data survives container restarts/removal
- **Health checks** to ensure database is ready
- **Network isolation** - containers can communicate internally

### Project Structure
```
docker-images/
├── CLAUDE.md                          # Project guidelines
├── postgres/
│   └── docker-compose.yml             # Container configuration
├── PostgreSQL_Docker_Tutorial.md      # Complete tutorial
└── postgres_container.md              # This guide
```

---

## 🛠️ Detailed Setup

### 1. Docker Compose Configuration

Our `docker-compose.yml` file:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    container_name: postgres_db
    restart: unless-stopped
    environment:
      POSTGRES_DB: postgres
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password123
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data    # 🔑 DATA PERSISTENCE
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 30s
      timeout: 10s
      retries: 3

  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: pgadmin
    restart: unless-stopped
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@example.com
      PGADMIN_DEFAULT_PASSWORD: admin123
    ports:
      - "8080:80"
    volumes:
      - pgadmin_data:/var/lib/pgadmin           # 🔑 SETTINGS PERSISTENCE
    depends_on:
      - postgres

volumes:
  postgres_data:    # 🔑 CRITICAL: Without this, data is lost on container removal
  pgadmin_data:
```

### 2. Why Volumes Matter

**Without Volumes (BAD):**
```bash
docker run postgres:15  # Data stored in container
docker rm container     # 💥 ALL DATA LOST!
```

**With Volumes (GOOD):**
```bash
docker run -v postgres_data:/var/lib/postgresql/data postgres:15
docker rm container     # ✅ Data safe in volume
```

**Check Your Volumes:**
```bash
docker volume ls
# Should show: postgres_postgres_data and postgres_pgadmin_data
```

---

## 🗄️ Database Operations

### Starting the Environment

```bash
# Navigate to project directory
cd /home/harshank/docker-images/postgres

# Start all services (detached mode)
docker compose up -d

# Verify containers are running
docker ps

# Check PostgreSQL is ready (wait ~30 seconds after start)
docker exec postgres_db pg_isready -U postgres
```

### Connecting to PostgreSQL

**Method 1: Interactive CLI**
```bash
# Connect to default postgres database
docker exec -it postgres_db psql -U postgres -d postgres

# Inside PostgreSQL prompt:
postgres=# \l                    # List databases
postgres=# \q                    # Quit
```

**Method 2: Single Commands**
```bash
# Run single SQL command
docker exec postgres_db psql -U postgres -c "SELECT version();"

# Connect to specific database
docker exec postgres_db psql -U postgres -d users -c "SELECT * FROM users;"
```

### Real Example: Creating Users Database

**Step 1: Create Database**
```bash
docker exec postgres_db psql -U postgres -c "CREATE DATABASE users;"
```

**Step 2: Create Table**
```bash
docker exec postgres_db psql -U postgres -d users -c "
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    age INTEGER,
    city VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);"
```

**Step 3: Insert Sample Data**
```bash
docker exec postgres_db psql -U postgres -d users -c "
INSERT INTO users (name, email, age, city) VALUES 
    ('John Doe', 'john.doe@email.com', 28, 'New York'),
    ('Jane Smith', 'jane.smith@email.com', 32, 'Los Angeles'),
    ('Mike Johnson', 'mike.johnson@email.com', 25, 'Chicago'),
    ('Sarah Wilson', 'sarah.wilson@email.com', 29, 'Houston'),
    ('David Brown', 'david.brown@email.com', 35, 'Miami'),
    ('Emily Davis', 'emily.davis@email.com', 27, 'Seattle'),
    ('Chris Garcia', 'chris.garcia@email.com', 31, 'Boston'),
    ('Lisa Miller', 'lisa.miller@email.com', 26, 'Denver');"
```

**Step 4: Query Data**
```bash
# Select all users
docker exec postgres_db psql -U postgres -d users -c "SELECT * FROM users;"

# Filter by age (users older than 30)
docker exec postgres_db psql -U postgres -d users -c "
SELECT name, email, city FROM users 
WHERE age > 30 
ORDER BY age DESC;"

# Group by city
docker exec postgres_db psql -U postgres -d users -c "
SELECT city, COUNT(*) as user_count 
FROM users 
GROUP BY city 
ORDER BY user_count DESC;"
```

---

## 🎛️ Container Management

### Starting Containers
```bash
# Start all services
docker compose up -d

# Start specific service
docker compose up -d postgres

# Start with logs visible
docker compose up
```

### Stopping Containers
```bash
# Stop all services (KEEPS DATA)
docker compose down

# Stop specific service
docker compose stop postgres
docker compose stop pgadmin

# Force stop unresponsive containers
docker compose kill
```

### Monitoring
```bash
# List running containers
docker ps

# Check container status
docker compose ps

# View logs
docker compose logs postgres
docker compose logs pgadmin

# Follow logs in real-time
docker compose logs -f postgres

# View last 50 log lines
docker compose logs --tail=50 postgres
```

### Restarting
```bash
# Restart all services
docker compose restart

# Restart specific service
docker compose restart postgres

# Restart using docker command
docker restart postgres_db
```

---

## ✨ Magic Tips & Pro Features

### 🎯 Tip 1: Environment Variables for Security
Instead of hardcoding passwords:

**Create `.env` file:**
```bash
POSTGRES_PASSWORD=your_secure_password
PGADMIN_PASSWORD=your_admin_password
```

**Update docker-compose.yml:**
```yaml
environment:
  POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
  PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD}
```

### 🎯 Tip 2: Database Backups Made Easy
```bash
# Create backup
docker exec postgres_db pg_dump -U postgres users > backup_$(date +%Y%m%d).sql

# Restore backup
docker exec -i postgres_db psql -U postgres users < backup_20250816.sql

# Automated daily backup script
echo "0 2 * * * docker exec postgres_db pg_dump -U postgres users > /backups/users_\$(date +\%Y\%m\%d).sql" | crontab -
```

### 🎯 Tip 3: Multiple Database Setup
```bash
# Create multiple databases at startup
docker exec postgres_db psql -U postgres -c "
CREATE DATABASE app_production;
CREATE DATABASE app_staging;
CREATE DATABASE app_development;"
```

### 🎯 Tip 4: Performance Monitoring
```bash
# Check active connections
docker exec postgres_db psql -U postgres -c "
SELECT datname, usename, application_name, state 
FROM pg_stat_activity 
WHERE state = 'active';"

# Check database sizes
docker exec postgres_db psql -U postgres -c "
SELECT datname, pg_size_pretty(pg_database_size(datname)) as size 
FROM pg_database 
ORDER BY pg_database_size(datname) DESC;"
```

### 🎯 Tip 5: Quick Data Reset
```bash
# Nuclear option: Reset all data (CAREFUL!)
docker compose down -v  # Removes volumes = DELETES ALL DATA
docker compose up -d    # Fresh start

# Safer option: Drop and recreate specific database
docker exec postgres_db psql -U postgres -c "DROP DATABASE IF EXISTS users;"
docker exec postgres_db psql -U postgres -c "CREATE DATABASE users;"
```

### 🎯 Tip 6: pgAdmin Server Registration
When accessing pgAdmin at `http://localhost:8080`:

1. Login: `admin@example.com` / `admin123`
2. Right-click "Servers" → "Register" → "Server"
3. **General**: Name = `Local PostgreSQL`
4. **Connection**: 
   - Host: `postgres` (container name, NOT localhost)
   - Port: `5432`
   - Database: `postgres`
   - Username: `postgres`
   - Password: `password123`

### 🎯 Tip 7: Container Health Checks
```bash
# Check if PostgreSQL is healthy
docker exec postgres_db pg_isready -U postgres

# Get detailed health status
docker inspect postgres_db | grep -A 5 "Health"

# Wait for container to be healthy
while ! docker exec postgres_db pg_isready -U postgres; do sleep 1; done
echo "PostgreSQL is ready!"
```

### 🎯 Tip 8: Resource Limits
Add to docker-compose.yml for production:
```yaml
services:
  postgres:
    # ... other config
    deploy:
      resources:
        limits:
          memory: 1G
          cpus: '0.5'
        reservations:
          memory: 512M
```

---

## 🌍 Real-World Examples

### Example 1: Web App Development
```bash
# Start database for development
docker compose up -d postgres

# Your app connects to: localhost:5432
# No need for pgAdmin in development
```

### Example 2: Data Analysis
```bash
# Start full stack for data exploration
docker compose up -d

# Use pgAdmin for visual queries: http://localhost:8080
# Use CLI for scripted analysis
```

### Example 3: Testing Environment
```bash
# Start clean database for tests
docker compose up -d
# Run tests
npm test
# Clean up
docker compose down -v  # Remove test data
```

---

## 🔧 Troubleshooting

### Issue 1: Container Won't Start
```bash
# Check logs for errors
docker compose logs postgres

# Common fix: Port already in use
sudo lsof -i :5432  # Find what's using port 5432
sudo kill -9 <PID>  # Kill the process
```

### Issue 2: Can't Connect to Database
```bash
# Verify container is running
docker ps | grep postgres

# Check if PostgreSQL is ready
docker exec postgres_db pg_isready -U postgres

# Verify network connectivity
docker exec postgres_db netstat -ln | grep 5432
```

### Issue 3: Data Disappeared
```bash
# Check if volumes exist
docker volume ls | grep postgres

# Verify volume is mounted
docker inspect postgres_db | grep Mounts -A 10
```

### Issue 4: Permission Errors
```bash
# Fix volume permissions
docker exec -u root postgres_db chown -R postgres:postgres /var/lib/postgresql/data
```

### Issue 5: Out of Disk Space
```bash
# Clean up Docker system
docker system prune -a

# Remove unused volumes
docker volume prune
```

---

## 📊 Quick Reference Card

| Task | Command |
|------|---------|
| **Start everything** | `docker compose up -d` |
| **Stop everything** | `docker compose down` |
| **Connect CLI** | `docker exec -it postgres_db psql -U postgres` |
| **Run single query** | `docker exec postgres_db psql -U postgres -c "SELECT 1;"` |
| **View logs** | `docker compose logs postgres` |
| **Check status** | `docker ps` |
| **Backup database** | `docker exec postgres_db pg_dump -U postgres dbname > backup.sql` |
| **Access pgAdmin** | Open `http://localhost:8080` |
| **Check volumes** | `docker volume ls` |
| **Reset data** | `docker compose down -v && docker compose up -d` |

---

## 🎓 Summary

You now have a **production-ready PostgreSQL setup** with:
- ✅ **Data persistence** through Docker volumes
- ✅ **Web interface** with pgAdmin
- ✅ **Health monitoring** and automatic restarts
- ✅ **Easy backup/restore** procedures
- ✅ **Development-friendly** configuration

**Key Takeaway**: The magic is in the volumes - they ensure your data survives container restarts, updates, and even accidental deletions. Always verify your volumes are configured before storing important data!

**Next Steps**: 
1. Customize passwords in production
2. Set up automated backups
3. Configure resource limits
4. Implement monitoring

*Happy PostgreSQL-ing! 🐘*