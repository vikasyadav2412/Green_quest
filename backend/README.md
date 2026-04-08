# GreenQuest Edu Backend

A robust Node.js backend for the GreenQuest educational platform with automatic port management and development tools.

## 🚀 Features

- **Express.js API** with comprehensive routing
- **Socket.io** for real-time features
- **MySQL database** with connection pooling
- **JWT authentication** with bcrypt password hashing
- **Automatic port detection** and conflict resolution
- **Development tools** with nodemon and process management
- **Graceful shutdown** and error handling

## 📦 Installation

```bash
cd backend
npm install
```

## 🗄️ Database Setup

1. Create MySQL database:
```sql
CREATE DATABASE greenquest_edu CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Run schema:
```bash
# Windows PowerShell
Get-Content config/database.sql | mysql -u root

# Or use your preferred MySQL client
mysql -u root -p < config/database.sql
```

3. Seed initial data:
```bash
npm run seed
```

## 🔧 Development Scripts

### Start Development Server
```bash
npm run dev
```
- Uses nodemon for auto-restart
- Automatic port detection (starts at 5000, finds next available)
- Prevents duplicate server instances
- PID file management

### Clean Development Start
```bash
npm run dev:clean
```
- Kills existing processes on ports 5000-5004
- Starts fresh server instance

### Kill Port Processes
```bash
npm run kill:port
```
- Terminates any processes using ports 5000-5004

### Production Start
```bash
npm start
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Student registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Courses & Learning
- `GET /api/courses` - List all courses
- `GET /api/courses/:id` - Get course details
- `GET /api/learning/progress` - Get student learning progress

### Admin Routes
- `GET /api/admin/students` - List all students
- `PATCH /api/admin/students/:id` - Update student
- `DELETE /api/admin/students/:id` - Delete student

### Games & Progress
- `GET /api/games` - List games
- `GET /api/progress` - Get user progress
- `POST /api/progress/update` - Update progress

## 🔐 Environment Variables

Create `.env` file:

```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=greenquest_edu

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# Server
PORT=5000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
```

## 🛠️ Port Management

The server automatically handles port conflicts:

1. **Default Port**: 5000
2. **Auto-Detection**: If 5000 is busy, tries 5001, 5002, etc.
3. **PID Management**: Prevents multiple server instances
4. **Clean Shutdown**: Graceful termination with cleanup

### Troubleshooting Port Issues

```bash
# Check what's using port 5000
netstat -ano | findstr :5000

# Kill process (replace PID)
taskkill /PID <PID> /F

# Or use npm script
npm run kill:port
```

## 📁 Project Structure

```
backend/
├── config/
│   ├── database.js      # MySQL connection
│   ├── database.sql     # Schema
│   └── jwt.js          # JWT config
├── controllers/         # Route handlers
├── middleware/          # Auth middleware
├── routes/             # API routes
├── scripts/
│   └── seed.js         # Database seeding
├── utils/              # Helper functions
├── server.js           # Main server file
├── package.json
├── nodemon.json        # Development config
└── .gitignore
```

## 🔄 Development Workflow

1. **Start Database**: Ensure MySQL is running
2. **Install Dependencies**: `npm install`
3. **Setup Database**: Run schema and seed
4. **Start Server**: `npm run dev`
5. **Make Changes**: Server auto-restarts
6. **Test API**: Use tools like Postman or curl

## 🧪 Testing

```bash
# Health check
curl http://localhost:5000/health

# Test API endpoints
curl http://localhost:5000/api/courses
```

## 🚨 Error Handling

The server includes comprehensive error handling:

- **Port Conflicts**: Automatic fallback to available ports
- **Database Errors**: Proper error responses
- **Authentication**: JWT validation with clear error messages
- **Graceful Shutdown**: Cleanup on process termination
- **Uncaught Exceptions**: Logged and handled safely

## 📊 Monitoring

- **Server Logs**: Detailed startup and error logs
- **PID Tracking**: `.server.pid` file for process management
- **Health Endpoint**: `GET /health` for monitoring

## 🔒 Security

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure authentication
- **CORS**: Configured for frontend origins
- **Input Validation**: express-validator for all inputs
- **SQL Injection Protection**: Parameterized queries

## 🤝 Contributing

1. Follow the established code structure
2. Use proper error handling
3. Test port management features
4. Update documentation for new features

## 📝 License

This project is part of the GreenQuest Edu platform.