import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlusIcon,
  CubeIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../hooks/useAuth';
import { indentService } from '../../services/indentService';
import { itemService } from '../../services/itemService';
import { userService } from '../../services/userService';
import { getStatusColor } from '../../utils/helpers';

const Dashboard = () => {
  const { user, canApprove, canManageItems, canManageUsers } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentIndents, setRecentIndents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load statistics
      const statsPromises = [];
      
      // Always load indent statistics
      statsPromises.push(indentService.getStatistics());
      
      // Load item and user statistics if user has permissions
      if (canManageItems) {
        statsPromises.push(itemService.getStatistics());
      }
      if (canManageUsers) {
        statsPromises.push(userService.getStatistics());
      }

      const results = await Promise.allSettled(statsPromises);
      
      const indentStats = results[0]?.status === 'fulfilled' ? results[0].value.data : null;
      const itemStats = canManageItems && results[1]?.status === 'fulfilled' ? results[1].value.data : null;
      const userStats = canManageUsers && results[results.length - 1]?.status === 'fulfilled' ? results[results.length - 1].value.data : null;

      setStats({
        indents: indentStats,
        items: itemStats,
        users: userStats
      });

      // Load recent indents
      const indentsResponse = await indentService.getMyIndents({ limit: 5 });
      setRecentIndents(indentsResponse.data || []);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
        <div className="h-64 bg-gray-200 rounded-lg"></div>
      </div>
    );
  }

  const quickActions = [
    {
      name: 'Create Indent',
      href: '/indents/create',
      icon: PlusIcon,
      color: 'bg-primary-500',
      description: 'Request new items'
    },
    canApprove && {
      name: 'Pending Approvals',
      href: '/indents/pending-approvals',
      icon: ClockIcon,
      color: 'bg-orange-500',
      description: 'Review pending requests',
      badge: stats?.indents?.userSpecific?.pendingForMyApproval
    },
    canManageItems && {
      name: 'Add Item',
      href: '/items/create',
      icon: CubeIcon,
      color: 'bg-green-500',
      description: 'Add new items to inventory'
    },
    canManageUsers && {
      name: 'Manage Users',
      href: '/users',
      icon: UsersIcon,
      color: 'bg-purple-500',
      description: 'User management'
    }
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Here's what's happening in your indent portal today.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Indents */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DocumentTextIcon className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">My Indents</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats?.indents?.userSpecific?.myIndents || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Pending Approvals */}
        {canApprove && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClockIcon className="h-6 w-6 text-orange-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Pending Approvals</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats?.indents?.userSpecific?.pendingForMyApproval || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Approved Indents */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Approved</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats?.indents?.overview?.approved || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Items (if can manage) */}
        {canManageItems ? (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CubeIcon className="h-6 w-6 text-blue-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Items</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats?.items?.totalItems || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <XCircleIcon className="h-6 w-6 text-red-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Rejected</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats?.indents?.overview?.rejected || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              to={action.href}
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <div>
                <span className={`rounded-lg inline-flex p-3 ${action.color} text-white`}>
                  <action.icon className="h-6 w-6" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium text-gray-900 group-hover:text-primary-600">
                  {action.name}
                  {action.badge && (
                    <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      {action.badge}
                    </span>
                  )}
                </h3>
                <p className="mt-1 text-sm text-gray-500">{action.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Indents */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-900">Recent Indents</h2>
          <Link
            to="/indents/my-indents"
            className="text-sm font-medium text-primary-600 hover:text-primary-500"
          >
            View all
          </Link>
        </div>
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {Array.isArray(recentIndents) && recentIndents.length > 0 ? (
              recentIndents.map((indent) => (
                <li key={indent._id}>
                  <Link
                    to={`/indents/${indent._id}`}
                    className="block hover:bg-gray-50 px-4 py-4 sm:px-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <DocumentTextIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {indent.item?.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            Quantity: {indent.quantity} • {indent.createdAt && new Date(indent.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(indent.status)}`}>
                          {indent.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))
            ) : (
              <li className="px-4 py-6 text-center text-sm text-gray-500">
                No indents found. <Link to="/indents/create" className="text-primary-600 hover:text-primary-500">Create your first indent</Link>.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;