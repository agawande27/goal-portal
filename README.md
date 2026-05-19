# 🎯 Goal Portal - In-House Goal Setting & Tracking System

A comprehensive web application for managing organizational goal-setting, approval workflows, and quarterly performance tracking.

## 📋 Features

### Phase 1: Goal Creation & Approval
- ✅ Employee goal sheet creation with custom goals
- ✅ Support for multiple UoM types (Numeric, Percentage, Timeline, Zero-based)
- ✅ Validation rules (weightage, minimum goals)
- ✅ Manager review and approval workflows
- ✅ Inline editing of targets and weightages
- ✅ Goal rejection with feedback
- ✅ Shared departmental KPI goals

### Phase 2: Quarterly Check-ins
- ✅ Quarterly achievement tracking
- ✅ Progress scoring logic
- ✅ Timeline-based progress tracking
- ✅ Structured check-in comments
- ✅ Automatic cycle management

### Admin Features
- ✅ User management (Employee, Manager, Admin roles)
- ✅ Cycle creation and management
- ✅ Goal sheet unlocking
- ✅ Comprehensive audit logging
- ✅ CSV export functionality
- ✅ Dashboard analytics

## 🏗️ Tech Stack

### Backend
- **Framework**: Node.js + Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT
- **Validation**: Joi
- **Password Hashing**: bcrypt

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Charts**: Recharts
- **Notifications**: React Toastify

## 📁 Project Structure

```
goal-portal/
├── backend/
│   ├── src/
│   │   ├── config/        # Configuration files
│   │   ├── controllers/   # Request handlers
│   │   ├── services/      # Business logic
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Authentication, error handling
│   │   ├── utils/         # Utility functions
│   │   ├── validators/    # Input validation
│   │   └── server.js      # Entry point
│   ├── prisma/
│   │   ├── schema.prisma  # Database schema
│   │   └── seed.js        # Database seeding
│   ├── .env.example       # Environment variables template
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── hooks/         # Custom hooks
│   │   ├── context/       # Context providers
│   │   ├── utils/         # Utility functions
│   │   ├── styles/        # CSS files
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL (v12+)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set your database URL and JWT secret:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/goal_portal?schema=public"
   JWT_SECRET="your_super_secret_key"
   PORT=5000
   FRONTEND_URL=http://localhost:5173
   ```

4. **Setup database**
   ```bash
   npm run prisma:push
   npm run prisma:seed
   ```

5. **Start backend server**
   ```bash
   npm run dev
   ```
   Backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start frontend server**
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

## 🔐 Default Credentials

After seeding the database, you can login with:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@goalportal.com | Admin@123 |
| Manager | manager@goalportal.com | Manager@123 |
| Employee | employee1@goalportal.com | Employee@123 |

## 📚 API Documentation

### Authentication Endpoints

#### Register
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "firstName": "John",
  "lastName": "Doe",
  "role": "EMPLOYEE",
  "department": "Engineering"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}

Response:
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "user": {...}
  }
}
```

### Goal Endpoints

#### Create Goal Sheet
```bash
POST /api/goals/sheets
Authorization: Bearer {token}

{
  "cycleId": "cycle_id"
}
```

#### Add Goal to Sheet
```bash
POST /api/goals/sheets/{sheetId}/goals
Authorization: Bearer {token}

{
  "thrustArea": "Development",
  "title": "Complete Feature X",
  "description": "Develop and test feature X",
  "uomType": "NUMERIC",
  "target": 5,
  "weightage": 30
}
```

#### Submit Goal Sheet
```bash
POST /api/goals/sheets/{sheetId}/submit
Authorization: Bearer {token}
```

### Approval Endpoints

#### Approve Goal
```bash
POST /api/approvals/{goalId}/approve
Authorization: Bearer {token}

{
  "target": 5,
  "weightage": 30,
  "comments": "Approved with minor adjustments"
}
```

#### Reject Goal
```bash
POST /api/approvals/{goalId}/reject
Authorization: Bearer {token}

{
  "comments": "Please revise the target"
}
```

### Quarterly Update Endpoints

#### Record Achievement
```bash
POST /api/quarterly/{goalId}/record
Authorization: Bearer {token}

{
  "cycleId": "cycle_id",
  "achievement": 4.5,
  "status": "ON_TRACK"
}
```

#### Get Quarterly Update
```bash
GET /api/quarterly/{goalId}/{cycleId}
Authorization: Bearer {token}
```

### Admin Endpoints

#### Create Cycle
```bash
POST /api/admin/cycles
Authorization: Bearer {token}

{
  "type": "Q1",
  "name": "Q1 Check-in",
  "startDate": "2024-07-01",
  "endDate": "2024-09-30"
}
```

#### Get Completion Report
```bash
GET /api/admin/reports/completion?cycleId={cycleId}
Authorization: Bearer {token}
```

#### Export CSV
```bash
GET /api/admin/reports/export-csv?cycleId={cycleId}
Authorization: Bearer {token}
```

#### Get Audit Logs
```bash
GET /api/admin/audit-logs?skip=0&take=50
Authorization: Bearer {token}
```

## 🔄 Database Schema

### Key Tables

- **users**: System users with roles (EMPLOYEE, MANAGER, ADMIN)
- **cycles**: Goal-setting and check-in cycles
- **goal_sheets**: Collection of goals for a user in a cycle
- **goals**: Individual goal items
- **goal_approvals**: Approval workflow records
- **quarterly_updates**: Achievement tracking
- **audit_logs**: System activity logging

## 🎯 Progress Scoring Logic

### NUMERIC/PERCENTAGE
```
Progress = (Achievement / Target) × 100%
```

### ZERO_BASED
```
Progress = Achievement == 0 ? 100% : 0%
```

### TIMELINE
```
Progress = Deadline vs Completion Date comparison
```

## 🚢 Deployment

### Backend Deployment (Heroku Example)

1. Create Heroku app
2. Set environment variables
3. Connect PostgreSQL database
4. Deploy to Heroku

```bash
heroku create goal-portal-backend
heroku addons:create heroku-postgresql:hobby-dev
git push heroku main
```

### Frontend Deployment (Vercel Example)

1. Connect GitHub repo to Vercel
2. Set environment variables
3. Deploy automatically on push

```bash
npm run build
# Deploy dist/ folder to Vercel
```

## 📊 Performance Considerations

- Database indexing on frequently queried fields
- Pagination for large data sets
- Caching strategies for cycles and user data
- Optimized queries with Prisma select statements

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based authorization
- Input validation with Joi
- SQL injection prevention with Prisma ORM
- CORS configuration
- Error handling middleware

## 🧪 Testing APIs

Use Postman or similar tools to test APIs:

1. Create a cycle via `/api/admin/cycles`
2. Activate the cycle
3. Create goal sheets for employees
4. Add goals
5. Submit for approval
6. Manager approves goals
7. Record achievements
8. View reports

## 📈 Brainstorm/Bonus Features

- ✨ Email notifications on approvals
- ✨ Microsoft Teams integration
- ✨ Real-time notifications
- ✨ Advanced analytics dashboards
- ✨ Goal templates
- ✨ Multi-language support
- ✨ Mobile app
- ✨ Performance heatmaps
- ✨ Goal recommendations using AI

## 🤝 Contributing

This is a production-ready system. For modifications:

1. Follow the existing code structure
2. Add tests for new features
3. Update documentation
4. Maintain security practices

## 📝 License

This project is provided as-is for internal organizational use.

## 🆘 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists

### Authentication Failed
- Verify JWT_SECRET in .env
- Check token format and expiration
- Verify user exists in database

### Port Already in Use
- Change PORT in .env for backend
- Change port in vite.config.js for frontend

### CORS Errors
- Update FRONTEND_URL in backend .env
- Verify proxy settings in vite.config.js

## 📞 Support

For issues or questions, refer to the code documentation and API endpoints listed above.

---

**Built with ❤️ for organizational excellence**
