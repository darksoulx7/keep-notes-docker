# MongoDB Docker Container Guide
*Complete guide to running MongoDB in Docker with web interface and data persistence*

## 🚀 Quick Start (TL;DR)

```bash
# 1. Start MongoDB + Mongo Express
cd /home/harshank/docker-images/mongodb
docker compose up -d

# 2. Access Database
# CLI: docker exec -it mongodb_db mongosh
# Web: http://localhost:8081 (admin/admin123)

# 3. Stop when done
docker compose down
```

**Connection Info:**
- MongoDB: `localhost:27017` (admin/password123)
- Mongo Express: `http://localhost:8081` (admin/admin123)

---

## 📋 What We Built

This setup provides:
- **MongoDB 7.0** database with persistent storage
- **Mongo Express** web interface for database management
- **Volume persistence** - data survives container restarts/removal
- **Health checks** to ensure database is ready
- **Authentication** enabled for security

### Project Structure
```
docker-images/
├── postgres/                          # PostgreSQL setup
├── mongodb/                           # MongoDB setup
│   └── docker-compose.yml             # Container configuration
└── mongodb_container.md               # This guide
```

---

## 🛠️ Detailed Setup

### 1. Docker Compose Configuration

Our `docker-compose.yml` file:
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:7.0
    container_name: mongodb_db
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password123
      MONGO_INITDB_DATABASE: admin
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db              # 🔑 DATABASE PERSISTENCE
      - mongodb_config:/data/configdb      # 🔑 CONFIG PERSISTENCE
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 30s
      timeout: 10s
      retries: 3

  mongo-express:
    image: mongo-express:latest
    container_name: mongo_express
    restart: unless-stopped
    environment:
      ME_CONFIG_MONGODB_ADMINUSERNAME: admin
      ME_CONFIG_MONGODB_ADMINPASSWORD: password123
      ME_CONFIG_MONGODB_URL: mongodb://admin:password123@mongodb:27017/
      ME_CONFIG_BASICAUTH_USERNAME: admin
      ME_CONFIG_BASICAUTH_PASSWORD: admin123
    ports:
      - "8081:8081"
    depends_on:
      - mongodb
    volumes:
      - mongoexpress_data:/data            # 🔑 WEB INTERFACE PERSISTENCE

volumes:
  mongodb_data:       # 🔑 CRITICAL: Database files
  mongodb_config:     # 🔑 CRITICAL: Configuration files
  mongoexpress_data:  # 🔑 Web interface settings
```

### 2. Key Differences from PostgreSQL

| Feature | PostgreSQL | MongoDB |
|---------|------------|---------|
| **Data Model** | Tables & Rows | Collections & Documents |
| **Query Language** | SQL | MongoDB Query Language (MQL) |
| **Schema** | Fixed schema | Flexible schema |
| **Data Format** | Relational | JSON-like (BSON) |
| **Web Interface** | pgAdmin | Mongo Express |
| **Default Port** | 5432 | 27017 |

---

## 🗄️ Database Operations

### Starting the Environment

```bash
# Navigate to MongoDB directory
cd /home/harshank/docker-images/mongodb

# Start all services (detached mode)
docker compose up -d

# Verify containers are running
docker ps | grep mongo

# Check MongoDB is ready (wait ~30 seconds after start)
docker exec mongodb_db mongosh --eval "db.adminCommand('ping')"
```

### Connecting to MongoDB

**⚠️ IMPORTANT: Authentication Required**
Our MongoDB setup has authentication enabled for security.

**Method 1: Interactive CLI (Recommended)**
```bash
# Connect to MongoDB shell with authentication
docker exec -it mongodb_db mongosh -u admin -p password123

# Inside MongoDB shell (run these commands one by one):
use ecommerce                 // Switch to ecommerce database
show collections              // List collections
db.users.find()               // Find all users
exit                          // Quit
```

**Method 2: Single Commands**
```bash
# Run single command with authentication
docker exec mongodb_db mongosh -u admin -p password123 --eval "show dbs"

# Connect to specific database
docker exec mongodb_db mongosh -u admin -p password123 --eval "use ecommerce; db.users.find()"
```

**Method 3: Connection String**
```bash
# Alternative: Use full connection string
docker exec -it mongodb_db mongosh "mongodb://admin:password123@localhost:27017/admin"
```

### 🚨 Common Issue: "Command requires authentication"
If you see this error, you forgot to include the authentication:
```bash
# ❌ Wrong (will fail)
docker exec mongodb_db mongosh --eval "show dbs"

# ✅ Correct (will work)
docker exec mongodb_db mongosh -u admin -p password123 --eval "show dbs"
```

---

## 🎯 Real Example: E-commerce Database

Let's create a complete e-commerce database with realistic data:

### Step 1: Connect and Create Database

**Interactive Method (Recommended):**
```bash
# 1. Connect to MongoDB shell
docker exec -it mongodb_db mongosh -u admin -p password123

# 2. Inside the shell, run these commands one by one:
use ecommerce

db.users.insertMany([
  { 
    name: 'John Doe', 
    email: 'john@example.com', 
    age: 28, 
    city: 'New York', 
    role: 'customer',
    createdAt: new Date(),
    preferences: { newsletter: true, theme: 'dark' }
  },
  { 
    name: 'Jane Smith', 
    email: 'jane@example.com', 
    age: 32, 
    city: 'Los Angeles', 
    role: 'admin',
    createdAt: new Date(),
    preferences: { newsletter: false, theme: 'light' }
  },
  { 
    name: 'Mike Johnson', 
    email: 'mike@example.com', 
    age: 25, 
    city: 'Chicago', 
    role: 'customer',
    createdAt: new Date(),
    preferences: { newsletter: true, theme: 'auto' }
  },
  { 
    name: 'Sarah Wilson', 
    email: 'sarah@example.com', 
    age: 29, 
    city: 'Houston', 
    role: 'customer',
    createdAt: new Date(),
    preferences: { newsletter: true, theme: 'light' }
  },
  { 
    name: 'David Brown', 
    email: 'david@example.com', 
    age: 35, 
    city: 'Miami', 
    role: 'manager',
    createdAt: new Date(),
    preferences: { newsletter: false, theme: 'dark' }
  }
])

# Verify data was inserted
db.users.find()

# 3. Exit the shell
exit
```

**Alternative: Single Command Method:**
```bash
docker exec mongodb_db mongosh -u admin -p password123 --eval "
use ecommerce;
db.users.insertMany([
  {name: 'John Doe', email: 'john@example.com', age: 28, city: 'New York', role: 'customer'},
  {name: 'Jane Smith', email: 'jane@example.com', age: 32, city: 'Los Angeles', role: 'admin'},
  {name: 'Mike Johnson', email: 'mike@example.com', age: 25, city: 'Chicago', role: 'customer'}
]);"
```

### Step 2: Create Products Collection

**Interactive Method:**
```bash
# 1. Connect again
docker exec -it mongodb_db mongosh -u admin -p password123

# 2. Inside the shell:
use ecommerce

db.products.insertMany([
  { 
    name: 'Gaming Laptop', 
    price: 1299.99, 
    category: 'Electronics', 
    inStock: true, 
    quantity: 15,
    tags: ['computer', 'gaming', 'portable'],
    specs: { cpu: 'Intel i7', ram: '16GB', storage: '512GB SSD' },
    ratings: { average: 4.5, count: 128 }
  },
  { 
    name: 'Smartphone Pro', 
    price: 899.99, 
    category: 'Electronics', 
    inStock: true, 
    quantity: 42,
    tags: ['phone', 'mobile', 'camera'],
    specs: { screen: '6.7 inch', camera: '108MP', battery: '4500mAh' },
    ratings: { average: 4.3, count: 256 }
  },
  { 
    name: 'Smart Coffee Maker', 
    price: 149.99, 
    category: 'Kitchen', 
    inStock: false, 
    quantity: 0,
    tags: ['appliance', 'coffee', 'smart'],
    specs: { capacity: '12 cups', features: ['WiFi', 'Timer', 'Auto-clean'] },
    ratings: { average: 4.1, count: 89 }
  },
  { 
    name: 'Running Shoes Elite', 
    price: 179.99, 
    category: 'Sports', 
    inStock: true, 
    quantity: 28,
    tags: ['shoes', 'running', 'athletic'],
    specs: { material: 'Mesh', sole: 'Cushioned', weight: '280g' },
    ratings: { average: 4.7, count: 342 }
  },
  { 
    name: 'MongoDB Complete Guide', 
    price: 39.99, 
    category: 'Books', 
    inStock: true, 
    quantity: 100,
    tags: ['education', 'database', 'programming'],
    specs: { pages: 450, format: 'Digital + Print', level: 'Beginner to Advanced' },
    ratings: { average: 4.8, count: 156 }
  }
]);
"
```

### Step 3: Create Orders Collection

```bash
# Create orders with embedded order items
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.orders.insertMany([
  { 
    orderNumber: 'ORD-001',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    items: [
      { productName: 'Gaming Laptop', price: 1299.99, quantity: 1 },
      { productName: 'Running Shoes Elite', price: 179.99, quantity: 1 }
    ],
    total: 1479.98,
    status: 'shipped',
    orderDate: new Date('2024-01-15'),
    shippingAddress: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001'
    }
  },
  { 
    orderNumber: 'ORD-002',
    customerName: 'Jane Smith',
    customerEmail: 'jane@example.com',
    items: [
      { productName: 'Smartphone Pro', price: 899.99, quantity: 1 }
    ],
    total: 899.99,
    status: 'pending',
    orderDate: new Date('2024-01-16'),
    shippingAddress: {
      street: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210'
    }
  },
  { 
    orderNumber: 'ORD-003',
    customerName: 'Mike Johnson',
    customerEmail: 'mike@example.com',
    items: [
      { productName: 'MongoDB Complete Guide', price: 39.99, quantity: 2 },
      { productName: 'Smart Coffee Maker', price: 149.99, quantity: 1 }
    ],
    total: 229.97,
    status: 'delivered',
    orderDate: new Date('2024-01-14'),
    shippingAddress: {
      street: '789 Pine Rd',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601'
    }
  }
]);
"
```

---

## 🔍 MongoDB Query Examples

### Basic Queries

```bash
# Find all users
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.users.find().pretty();
"

# Find specific user
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.users.findOne({ email: 'john@example.com' });
"

# Find users by age range
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.users.find({ age: { \$gte: 25, \$lte: 30 } }).pretty();
"

# Find products in stock
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.products.find({ inStock: true }, { name: 1, price: 1, quantity: 1 }).pretty();
"
```

### Advanced Queries

```bash
# Find products by price range and category
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.products.find({ 
  price: { \$lt: 200 }, 
  category: 'Electronics' 
}).pretty();
"

# Find products with specific tags
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.products.find({ tags: { \$in: ['gaming', 'smart'] } }).pretty();
"

# Find orders by status with projection
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.orders.find(
  { status: 'shipped' }, 
  { orderNumber: 1, customerName: 1, total: 1, _id: 0 }
).pretty();
"
```

### Aggregation Queries

```bash
# Count users by city
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.users.aggregate([
  { \$group: { _id: '\$city', count: { \$sum: 1 } } },
  { \$sort: { count: -1 } }
]).pretty();
"

# Average product price by category
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.products.aggregate([
  { \$group: { 
    _id: '\$category', 
    avgPrice: { \$avg: '\$price' },
    count: { \$sum: 1 }
  }},
  { \$sort: { avgPrice: -1 } }
]).pretty();
"

# Total revenue by order status
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.orders.aggregate([
  { \$group: { 
    _id: '\$status', 
    totalRevenue: { \$sum: '\$total' },
    orderCount: { \$sum: 1 }
  }}
]).pretty();
"
```

---

## 🎛️ Container Management

### Starting/Stopping Containers
```bash
# Start all services
docker compose up -d

# Stop all services (KEEPS DATA)
docker compose down

# Stop specific service
docker compose stop mongodb
docker compose stop mongo-express

# Restart services
docker compose restart

# Force stop unresponsive containers
docker compose kill
```

### Monitoring
```bash
# List running containers
docker ps | grep mongo

# Check container status
docker compose ps

# View MongoDB logs
docker compose logs mongodb

# View Mongo Express logs
docker compose logs mongo-express

# Follow logs in real-time
docker compose logs -f mongodb
```

---

## ✨ Magic Tips & Pro Features

### 🎯 Tip 1: Database Indexes for Performance
```bash
# Create index on email field
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.users.createIndex({ email: 1 }, { unique: true });
"

# Create compound index
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.products.createIndex({ category: 1, price: -1 });
"

# View all indexes
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.users.getIndexes();
"
```

### 🎯 Tip 2: Text Search Capabilities
```bash
# Create text index for search
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.products.createIndex({ name: 'text', tags: 'text' });
"

# Search products
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.products.find({ \$text: { \$search: 'gaming computer' } }).pretty();
"
```

### 🎯 Tip 3: Data Validation with JSON Schema
```bash
# Add validation rules
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.createCollection('customers', {
  validator: {
    \$jsonSchema: {
      bsonType: 'object',
      required: ['name', 'email'],
      properties: {
        name: { bsonType: 'string', minLength: 2 },
        email: { bsonType: 'string', pattern: '^.+@.+\..+$' },
        age: { bsonType: 'int', minimum: 0, maximum: 120 }
      }
    }
  }
});
"
```

### 🎯 Tip 4: Backup and Restore
```bash
# Create backup
docker exec mongodb_db mongodump --out /data/backup --db ecommerce

# Copy backup to host
docker cp mongodb_db:/data/backup ./mongodb_backup

# Restore from backup
docker exec -i mongodb_db mongorestore /data/backup

# Export specific collection to JSON
docker exec mongodb_db mongoexport --db ecommerce --collection users --out /data/users.json

# Import JSON data
docker exec mongodb_db mongoimport --db ecommerce --collection users --file /data/users.json
```

### 🎯 Tip 5: MongoDB Compass (Alternative to Mongo Express)
```bash
# Add MongoDB Compass to docker-compose.yml (alternative approach)
# Connection string for external tools:
# mongodb://admin:password123@localhost:27017/admin
```

### 🎯 Tip 6: Environment Variables for Security
Create `.env` file:
```bash
MONGO_ROOT_USERNAME=admin
MONGO_ROOT_PASSWORD=your_secure_password
MONGO_EXPRESS_PASSWORD=your_admin_password
```

Update docker-compose.yml:
```yaml
environment:
  MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USERNAME}
  MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PASSWORD}
```

### 🎯 Tip 7: Performance Monitoring
```bash
# Check database stats
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.stats();
"

# Check collection stats
docker exec mongodb_db mongosh --eval "
use ecommerce;
db.users.stats();
"

# Monitor current operations
docker exec mongodb_db mongosh --eval "db.currentOp();"
```

---

## 🌍 Real-World Examples

### Example 1: E-commerce Application
```bash
# Product catalog with inventory management
# User profiles with preferences
# Order tracking with embedded items
# Perfect for web applications
```

### Example 2: Content Management
```bash
# Blog posts with tags and categories
# Comments as embedded documents
# User-generated content
# Media metadata storage
```

### Example 3: IoT Data Collection
```bash
# Sensor data with timestamps
# Device configurations
# Real-time analytics
# Flexible schema for different device types
```

---

## 🌐 Mongo Express Web Interface

### Accessing the Interface
1. Open browser: `http://localhost:8081`
2. Login: `admin` / `admin123`
3. Select database: `ecommerce`
4. Browse collections: `users`, `products`, `orders`

### Features Available:
- **Visual query builder**
- **Document editing** with JSON editor
- **Index management**
- **Import/Export** data
- **Database statistics**
- **User-friendly** document viewing

---

## 🔧 Troubleshooting

### Issue 1: Container Won't Start
```bash
# Check logs for errors
docker compose logs mongodb

# Common fix: Port already in use
sudo lsof -i :27017
sudo kill -9 <PID>
```

### Issue 2: Authentication Errors
```bash
# Verify credentials
docker exec mongodb_db mongosh -u admin -p password123

# Reset authentication (DANGER: Only for development)
docker compose down -v  # This removes all data!
docker compose up -d
```

### Issue 3: Connection Refused
```bash
# Check if MongoDB is ready
docker exec mongodb_db mongosh --eval "db.adminCommand('ping')"

# Verify network connectivity
docker network ls
docker network inspect mongodb_default
```

### Issue 4: Mongo Express Can't Connect
```bash
# Check environment variables
docker exec mongo_express env | grep MONGO

# Verify MongoDB container is running
docker ps | grep mongodb_db
```

---

## 📊 Quick Reference Card

| Task | Command |
|------|---------|
| **Start everything** | `docker compose up -d` |
| **Stop everything** | `docker compose down` |
| **Connect CLI** | `docker exec -it mongodb_db mongosh` |
| **Run single query** | `docker exec mongodb_db mongosh --eval "show dbs"` |
| **View logs** | `docker compose logs mongodb` |
| **Check status** | `docker ps \| grep mongo` |
| **Backup database** | `docker exec mongodb_db mongodump --db ecommerce` |
| **Access web interface** | Open `http://localhost:8081` |
| **Check volumes** | `docker volume ls \| grep mongodb` |
| **Reset data** | `docker compose down -v && docker compose up -d` |

---

## 🎓 Summary

You now have a **production-ready MongoDB setup** with:
- ✅ **Flexible document storage** with JSON-like data
- ✅ **Data persistence** through Docker volumes
- ✅ **Web interface** with Mongo Express
- ✅ **Authentication** enabled for security
- ✅ **Health monitoring** and automatic restarts
- ✅ **Rich query capabilities** with aggregation pipeline

**Key Advantages of MongoDB:**
- **Schema flexibility** - add fields without migrations
- **Nested documents** - store complex data structures
- **Horizontal scaling** - built for distributed systems
- **JSON-native** - perfect for web applications
- **Rich queries** - powerful aggregation framework

**When to Use MongoDB vs PostgreSQL:**
- **MongoDB**: Flexible schemas, rapid development, document-based data
- **PostgreSQL**: Complex relationships, ACID transactions, structured data

*Happy MongoDB-ing! 🍃*