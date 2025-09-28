# BKBIET Indent Portal - Frontend

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**
   - Update `.env` file with backend API URL if needed
   - Default configuration points to `http://localhost:3000/api`

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Build for Production**
   ```bash
   npm run build
   ```

## Default Admin Login

Use these credentials for first login:
- **Email:** admin@bkbiet.ac.in  
- **Password:** admin123

## Key Changes

### User Management
- **Registration removed** - No public user registration
- **Admin-only user creation** - Only admin can create accounts
- **Enhanced user management** - Complete CRUD operations for users
- **Unique role enforcement** - Admin, Director, Principal, Accountant roles are unique

### Authentication
- Login-only authentication system
- Contact admin message for account creation
- Role-based access control throughout the app

### Features
- **User Creation Modal** - Admin can create users with all details
- **User Editing** - Update user information and roles
- **Password Reset** - Admin can reset any user's password
- **Unique Role Validation** - Prevents duplicate unique roles
- **Enhanced filtering** - Filter users by role and department

## User Roles & Permissions

### Admin (Unique)
- Full system access
- User management (create, edit, delete, reset passwords)
- Item management (create, edit, delete items)
- All indent and item operations

### Director (Unique)  
- Highest approval authority
- View all indents and items
- Approve high-value requests

### Principal (Unique)
- High-level approval authority
- Department oversight
- Approve significant requests

### Accountant (Unique)
- Financial approval and oversight
- Budget-related operations
- Approve financial aspects

### HOD (Multiple allowed)
- Department head responsibilities  
- Approve departmental requests
- Manage department indents

### Teacher (Multiple allowed)
- Create and manage own indents
- View departmental items
- Basic user operations

### Staff (Multiple allowed)
- View items (read-only)
- Basic operations support
- No item creation or modification

## Component Structure

```
src/
├── components/
│   ├── Auth/ProtectedRoute.jsx
│   ├── Layout/
│   └── UI/
├── pages/
│   ├── Auth/LoginPage.jsx (RegisterPage removed)
│   ├── Users/UsersList.jsx (Enhanced)
│   ├── Dashboard/
│   ├── Indents/
│   └── Items/
├── services/
│   ├── authService.js (register function removed)
│   ├── userService.js (enhanced with CRUD)
│   └── ...
└── hooks/
    └── useAuth.jsx (register function removed)
```

## Key Features

### User Management Interface
- **Create User Modal** - Complete form with validation
- **Edit User Modal** - Update user details and roles
- **Password Reset Modal** - Admin can reset passwords
- **Delete Confirmation** - Safe user deletion
- **Role Indicators** - Visual unique role indicators
- **Search & Filter** - Find users by name, email, role, department

### Security
- Role-based route protection
- Admin-only user management pages
- Secure password handling
- JWT token management

### UI/UX
- Responsive design
- Loading states
- Error handling
- Toast notifications
- Modal interfaces
- Clean, professional layout

## Environment Variables

```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=BKBIET Indent Portal
VITE_APP_VERSION=1.0.0
```

## Development Notes

- Uses React Router for navigation
- Tailwind CSS for styling
- React Hook Form for form handling
- React Hot Toast for notifications
- Heroicons for icons
- Responsive and mobile-friendly design+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
