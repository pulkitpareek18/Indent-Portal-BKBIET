import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import ProtectedRoute from '../components/Auth/ProtectedRoute';

// Auth Pages
import LoginPage from '../pages/Auth/LoginPage';

// Main Pages
import Dashboard from '../pages/Dashboard/Dashboard';
import Profile from '../pages/Profile/Profile';

// Indent Pages
import IndentList from '../pages/Indents/IndentList';
import CreateIndent from '../pages/Indents/CreateIndent';
import MyIndents from '../pages/Indents/MyIndents';
import PendingApprovals from '../pages/Indents/PendingApprovals';
import IndentDetail from '../pages/Indents/IndentDetail';

// Item Pages
import ItemsList from '../pages/Items/ItemsList';
import CreateItem from '../pages/Items/CreateItem';

// User Pages
import UsersList from '../pages/Users/UsersList';

const router = createBrowserRouter([
  // Public routes
  {
    path: '/login',
    element: <LoginPage />
  },
  
  // Protected routes
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />
      },
      {
        path: 'dashboard',
        element: <Dashboard />
      },
      {
        path: 'profile',
        element: <Profile />
      },
      
      // Indent routes
      {
        path: 'indents',
        children: [
          {
            index: true,
            element: <IndentList />
          },
          {
            path: 'create',
            element: <CreateIndent />
          },
          {
            path: 'my-indents',
            element: <MyIndents />
          },
          {
            path: 'pending-approvals',
            element: <PendingApprovals />
          },
          {
            path: ':id',
            element: <IndentDetail />
          }
        ]
      },
      
      // Item routes
      {
        path: 'items',
        children: [
          {
            index: true,
            element: <ItemsList />
          },
          {
            path: 'create',
            element: <CreateItem />
          }
        ]
      },
      
      // User routes (admin only)
      {
        path: 'users',
        element: <UsersList />
      }
    ]
  }
]);

export default router;