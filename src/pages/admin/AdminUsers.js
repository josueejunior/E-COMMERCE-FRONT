import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { adminAPI } from '../../services/api';
import { FiEye, FiEdit, FiTrash2, FiUser, FiMail, FiCalendar } from 'react-icons/fi';
import toast from 'react-hot-toast';

const AdminUsers = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const queryClient = useQueryClient();

    const { data: usersData, isLoading } = useQuery(
        ['admin-users', { search: searchTerm, role: roleFilter }],
        () => adminAPI.getUsers({
            search: searchTerm || undefined,
            role: roleFilter || undefined
        }),
        {
            select: (response) => response.data
        }
    );

    const users = usersData?.users || [];

    const deleteUserMutation = useMutation(adminAPI.deleteUser, {
        onSuccess: () => {
            queryClient.invalidateQueries('admin-users');
            toast.success('User deleted successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to delete user');
        }
    });

    const handleDeleteUser = (userId) => {
        if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            deleteUserMutation.mutate(userId);
        }
    };

    return (
        <>
            <Helmet>
                <title>Manage Users - Admin Panel</title>
                <meta name="description" content="Manage users in the admin panel" />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
                        <p className="text-gray-600">View and manage user accounts</p>
                    </div>

                    {/* Search and Filters */}
                    <div className="card p-6 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Search Users
                                </label>
                                <input
                                    type="text"
                                    placeholder="Search by name or email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="input"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Role
                                </label>
                                <select
                                    value={roleFilter}
                                    onChange={(e) => setRoleFilter(e.target.value)}
                                    className="input"
                                >
                                    <option value="">All Roles</option>
                                    <option value="user">Customer</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Users Table */}
                    <div className="card overflow-hidden">
                        {isLoading ? (
                            <div className="p-8 text-center">
                                <div className="loading-spinner mx-auto"></div>
                                <p className="text-gray-500 mt-2">Loading users...</p>
                            </div>
                        ) : users.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="text-gray-500">No users found</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                User
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Contact
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Role
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Joined
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {users.map((user) => (
                                            <tr key={user._id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                                            <FiUser className="w-5 h-5 text-gray-500" />
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {user.name}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                ID: {user._id.slice(-8)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center text-sm text-gray-900">
                                                        <FiMail className="w-4 h-4 mr-2 text-gray-400" />
                                                        {user.email}
                                                    </div>
                                                    {user.phone && (
                                                        <div className="flex items-center text-sm text-gray-500 mt-1">
                                                            <FiUser className="w-4 h-4 mr-2 text-gray-400" />
                                                            {user.phone}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`badge ${user.role === 'admin' ? 'badge-primary' : 'badge-secondary'
                                                        }`}>
                                                        {user.role === 'admin' ? 'Admin' : 'Customer'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`badge ${user.isEmailVerified ? 'badge-success' : 'badge-warning'
                                                        }`}>
                                                        {user.isEmailVerified ? 'Verified' : 'Unverified'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center text-sm text-gray-500">
                                                        <FiCalendar className="w-4 h-4 mr-2" />
                                                        {new Date(user.createdAt).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <div className="flex items-center space-x-2">
                                                        <button
                                                            onClick={() => window.open(`/admin/users/${user._id}`, '_blank')}
                                                            className="text-primary-600 hover:text-primary-900"
                                                            title="View User Details"
                                                        >
                                                            <FiEye className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                // Handle edit user
                                                                toast.info('Edit user functionality coming soon');
                                                            }}
                                                            className="text-blue-600 hover:text-blue-900"
                                                            title="Edit User"
                                                        >
                                                            <FiEdit className="w-4 h-4" />
                                                        </button>
                                                        {user.role !== 'admin' && (
                                                            <button
                                                                onClick={() => handleDeleteUser(user._id)}
                                                                className="text-red-600 hover:text-red-900"
                                                                title="Delete User"
                                                            >
                                                                <FiTrash2 className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminUsers;
