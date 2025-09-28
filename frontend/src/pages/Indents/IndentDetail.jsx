import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  CheckIcon, 
  XMarkIcon, 
  ClockIcon,
  ArrowLeftIcon,
  DocumentTextIcon,
  UserIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';
import { indentService } from '../../services/indentService';
import { LoadingSpinner } from '../../components/UI/LoadingSpinner';
import { formatDate } from '../../utils/helpers';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const IndentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canApprove } = useAuth();
  const [indent, setIndent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchIndentDetail();
  }, [id]);

  const fetchIndentDetail = async () => {
    try {
      setLoading(true);
      const data = await indentService.getIndentById(id);
      setIndent(data);
    } catch (err) {
      setError('Failed to fetch indent details');
      console.error('Fetch indent detail error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    const comments = prompt('Enter approval comments (optional):') || 'Approved';
    try {
      setActionLoading(true);
      await indentService.approveIndent(id, {
        action: 'approve',
        comments
      });
      toast.success('Indent approved successfully');
      await fetchIndentDetail(); // Refresh details
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve indent');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;

    try {
      setActionLoading(true);
      await indentService.approveIndent(id, {
        action: 'reject',
        comments: reason
      });
      toast.success('Indent rejected');
      await fetchIndentDetail(); // Refresh details
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject indent');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'approved': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800',
      'partially_approved': 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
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

  const getApprovalStatusIcon = (action) => {
    if (action === 'approve') return <CheckIcon className="h-4 w-4 text-green-600" />;
    if (action === 'reject') return <XMarkIcon className="h-4 w-4 text-red-600" />;
    return <ClockIcon className="h-4 w-4 text-gray-400" />;
  };

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      </div>
    );
  }

  if (!indent) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="text-center py-12">
          <p className="text-sm text-gray-500">Indent not found</p>
        </div>
      </div>
    );
  }

  const canUserApprove = canApprove && indent.status === 'pending';
  const isCurrentApprover = indent.currentApprover && indent.currentApprover._id;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back
        </button>
      </div>

      <div className="lg:flex lg:items-start lg:space-x-8">
        {/* Main Content */}
        <div className="lg:flex-1">
          {/* Header */}
          <div className="bg-white shadow sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{indent.title}</h1>
                  <p className="text-gray-600 mb-4">{indent.description}</p>
                  
                  <div className="flex flex-wrap gap-3 mb-4">
                    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${getStatusColor(indent.status)}`}>
                      {indent.status.replace('_', ' ')}
                    </span>
                    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${getPriorityColor(indent.priority)}`}>
                      Priority: {indent.priority}
                    </span>
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20">
                      {indent.department}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center text-gray-500">
                      <UserIcon className="h-4 w-4 mr-2" />
                      <span>By {indent.requester?.name}</span>
                    </div>
                    <div className="flex items-center text-gray-500">
                      <CalendarDaysIcon className="h-4 w-4 mr-2" />
                      <span>Created {formatDate(indent.createdAt)}</span>
                    </div>
                    <div className="flex items-center text-gray-500">
                      <DocumentTextIcon className="h-4 w-4 mr-2" />
                      <span>{indent.items?.length || 0} items</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                {canUserApprove && (
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={handleApprove}
                      disabled={actionLoading}
                      className="inline-flex items-center rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:opacity-50"
                    >
                      <CheckIcon className="h-4 w-4 mr-1" />
                      Approve
                    </button>
                    <button
                      onClick={handleReject}
                      disabled={actionLoading}
                      className="inline-flex items-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50"
                    >
                      <XMarkIcon className="h-4 w-4 mr-1" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Justification */}
          <div className="bg-white shadow sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Justification</h3>
              <p className="text-gray-700">{indent.justification}</p>
            </div>
          </div>

          {/* Items */}
          <div className="bg-white shadow sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Requested Items</h3>
              
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Item
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Quantity
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {indent.items?.map((item, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.item?.name || 'Unknown Item'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.item?.category || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {item.notes || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Approval History */}
        <div className="lg:w-80">
          <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Approval Progress</h3>
              
              <div className="flow-root">
                <ul className="-mb-8">
                  {indent.approvalHistory?.map((approval, index) => (
                    <li key={index}>
                      <div className="relative pb-8">
                        {index !== indent.approvalHistory.length - 1 && (
                          <span
                            className={`absolute left-4 top-4 -ml-px h-full w-0.5 ${
                              approval.action ? 'bg-gray-300' : 'bg-gray-200'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <div className="relative flex space-x-3">
                          <div>
                            <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                              approval.action === 'approve' ? 'bg-green-500' :
                              approval.action === 'reject' ? 'bg-red-500' :
                              'bg-gray-400'
                            }`}>
                              {getApprovalStatusIcon(approval.action)}
                            </span>
                          </div>
                          <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                            <div>
                              <p className="text-sm text-gray-500">
                                {getApprovalLevelName(approval.level)}
                                {approval.approver && (
                                  <span className="font-medium text-gray-900">
                                    {' '}by {approval.approver.name}
                                  </span>
                                )}
                              </p>
                              {approval.comments && (
                                <p className="mt-1 text-sm text-gray-600">
                                  "{approval.comments}"
                                </p>
                              )}
                            </div>
                            <div className="whitespace-nowrap text-right text-sm text-gray-500">
                              {approval.timestamp && formatDate(approval.timestamp)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {indent.status === 'pending' && (
                <div className="mt-4 p-3 bg-yellow-50 rounded-md">
                  <p className="text-sm text-yellow-700">
                    Currently waiting for approval at: {getApprovalLevelName(indent.currentApprovalLevel)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IndentDetail;