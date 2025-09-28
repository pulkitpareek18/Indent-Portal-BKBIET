import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckIcon, XMarkIcon, EyeIcon } from '@heroicons/react/24/outline';
import { indentService } from '../../services/indentService';
import { LoadingSpinner } from '../../components/UI/LoadingSpinner';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const PendingApprovals = () => {
  const [pendingIndents, setPendingIndents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      setLoading(true);
      const response = await indentService.getPendingApprovals();
      setPendingIndents(response.data || []);
    } catch (err) {
      setError('Failed to fetch pending approvals');
      console.error('Fetch pending approvals error:', err);
      setPendingIndents([]); // Ensure pendingIndents is always an array
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (indentId) => {
    try {
      setActionLoading(indentId);
      await indentService.approveIndent(indentId, { 
        action: 'approve',
        comments: 'Approved'
      });
      toast.success('Indent approved successfully');
      await fetchPendingApprovals(); // Refresh the list
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve indent');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (indentId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;

    try {
      setActionLoading(indentId);
      await indentService.approveIndent(indentId, {
        action: 'reject',
        comments: reason
      });
      toast.success('Indent rejected');
      await fetchPendingApprovals(); // Refresh the list
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject indent');
    } finally {
      setActionLoading(null);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'low': 'bg-gray-100 text-gray-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'high': 'bg-orange-100 text-orange-800',
      'urgent': 'bg-red-100 text-red-800'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const getApprovalLevelName = (level) => {
    const levels = {
      1: 'Teacher Review',
      2: 'HOD Approval',
      3: 'Principal Approval',
      4: 'Accountant Approval',
      5: 'Director Approval'
    };
    return levels[level] || `Level ${level}`;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold leading-6 text-gray-900">Pending Approvals</h1>
          <p className="mt-2 text-sm text-gray-700">
            Review and approve indent requests waiting for your approval.
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
          <div className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-sm font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20">
            {pendingIndents.length} pending
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}

      {pendingIndents.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 text-gray-400">
            <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No pending approvals</h3>
          <p className="mt-1 text-sm text-gray-500">All indents requiring your approval have been processed.</p>
        </div>
      ) : (
        <div className="mt-8 flow-root">
          <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 sm:pl-6">
                        Indent Details
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                        Requester
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                        Priority
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                        Approval Level
                      </th>
                      <th scope="col" className="px-3 py-3.5 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                        Submitted
                      </th>
                      <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {Array.isArray(pendingIndents) ? pendingIndents.map((indent) => (
                      <tr key={indent._id} className="hover:bg-gray-50">
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                          <div className="flex flex-col">
                            <div className="text-sm font-medium text-gray-900">{indent.title}</div>
                            <div className="text-sm text-gray-500 truncate max-w-xs">
                              {indent.description}
                            </div>
                            <div className="text-xs text-gray-400 mt-1">
                              {indent.items?.length || 0} item(s) • {indent.department}
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          <div className="text-gray-900">{indent.requester?.name}</div>
                          <div className="text-gray-500">{indent.requester?.email}</div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${getPriorityColor(indent.priority)}`}>
                            {indent.priority}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <div className="h-2 w-2 bg-orange-400 rounded-full mr-2"></div>
                            {getApprovalLevelName(indent.currentApprovalLevel)}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {formatDate(indent.createdAt)}
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                          <div className="flex items-center space-x-2 justify-end">
                            <Link
                              to={`/indents/${indent._id}`}
                              className="text-primary-600 hover:text-primary-900 p-1"
                              title="View Details"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </Link>
                            <button
                              onClick={() => handleApprove(indent._id)}
                              disabled={actionLoading === indent._id}
                              className="text-green-600 hover:text-green-900 p-1 disabled:opacity-50"
                              title="Approve"
                            >
                              <CheckIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleReject(indent._id)}
                              disabled={actionLoading === indent._id}
                              className="text-red-600 hover:text-red-900 p-1 disabled:opacity-50"
                              title="Reject"
                            >
                              <XMarkIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="7" className="text-center py-4 text-gray-500">
                          No pending approvals available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingApprovals;