# BKBIET Indent Portal - Backend

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   - Copy the `.env` file and update the values as needed
   - The default admin credentials are already configured

3. **Database Setup**
   - Make sure MongoDB is running
   - Create the admin user:
   ```bash
   npm run seed:admin
   ```

4. **Start the Server**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## Default Admin Credentials

**Email:** admin@bkbiet.ac.in  
**Password:** admin123

**Important:** Change the default password after first login.

## User Management

- Only admin can create new user accounts
- Unique roles (admin, director, principal, accountant) can only have one user each
- Only admin can create, edit, and manage items
- Admin can:
  - Create new users
  - Edit user details
  - Reset passwords
  - Delete users (except their own account)
  - Create and manage items
  - Full system administration

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login (registration removed)
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout

### Users (Admin Only)
- `POST /api/users` - Create user
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `PUT /api/users/:id/reset-password` - Reset user password
- `DELETE /api/users/:id` - Delete user

### Items (Admin Only)
- `POST /api/items` - Create item
- `GET /api/items` - Get all items
- `GET /api/items/:id` - Get item by ID
- `PUT /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item
- `POST /api/items/bulk` - Bulk create items

## Role-Based Access Control

### Roles
- **admin** - Full system access (unique)
- **director** - Highest approval authority (unique)
- **principal** - High-level approval (unique)
- **accountant** - Financial approval (unique)
- **hod** - Department head approval
- **teacher** - Create and manage indents
- **staff** - View items and basic operations (no item creation)

### Unique Roles
The following roles are unique and can only have one user each:
- Admin
- Director
- Principal  
- Accountant

## Database Schema

### User Model
```javascript
{
  name: String (required)
  email: String (required, unique)
  password: String (required, hashed)
  department: String (enum: CSE, ECE, AI, IT, ASH, EE, Other)
  role: String (enum: admin, teacher, hod, principal, accountant, director, staff)
  createdBy: ObjectId (reference to User)
  timestamps: true
}
```

## Security Features

- Password hashing with bcrypt
- JWT authentication
- Role-based route protection
- Unique role validation
- Admin-only user management
- Input validation and sanitization