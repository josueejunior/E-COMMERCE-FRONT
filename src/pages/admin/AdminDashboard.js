import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { adminAPI } from '../../services/api';
import {
    FiUsers,
    FiPackage,
    FiShoppingCart,
    FiDollarSign,
    FiTrendingUp
} from 'react-icons/fi';

const AdminDashboard = () => {
    const { data: userStats } = useQuery(
        'admin-user-stats',
        adminAPI.getUserStats,
        {
            select: (response) => response.data
        }
    );

    const { data: ordersData } = useQuery(
        'admin-recent-orders',
        () => adminAPI.getAllOrders({ limit: 5 }),
        {
            select: (response) => response.data
        }
    );

    const recentOrders = ordersData?.orders || [];

    const stats = [
        {
            name: 'Total Users',
            value: userStats?.totalUsers || 0,
            icon: FiUsers,
            color: 'text-blue-600',
            bgColor: 'bg-blue-100'
        },
        {
            name: 'Total Orders',
            value: userStats?.totalOrders || 0,
            icon: FiShoppingCart,
            color: 'text-green-600',
            bgColor: 'bg-green-100'
        },
        {
            name: 'Total Revenue',
            value: `$${userStats?.totalRevenue?.toFixed(2) || '0.00'}`,
            icon: FiDollarSign,
            color: 'text-purple-600',
            bgColor: 'bg-purple-100'
        },
        {
            name: 'New Users This Month',
            value: userStats?.newUsersThisMonth || 0,
            icon: FiTrendingUp,
            color: 'text-orange-600',
            bgColor: 'bg-orange-100'
        }
    ];

    return (
        <>
            <Helmet>
                <title>Admin Dashboard - E-Store</title>
                <meta name="description" content="Admin dashboard for managing the e-commerce platform" />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                        <p className="text-gray-600">Welcome to the admin panel</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {stats.map((stat, index) => (
                            <div key={index} className="card p-6">
                                <div className="flex items-center">
                                    <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                                        <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Recent Orders */}
                        <div className="card p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
                                <a
                                    href="/admin/orders"
                                    className="text-primary-600 hover:text-primary-500 text-sm font-medium"
                                >
                                    View all
                                </a>
                            </div>

                            {recentOrders.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">No recent orders</p>
                            ) : (
                                <div className="space-y-4">
                                    {recentOrders.map((order) => (
                                        <div key={order._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                            <div>
                                                <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                                                <p className="text-sm text-gray-500">
                                                    {order.user?.name || 'Unknown User'}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-medium text-gray-900">
                                                    ${order.totalPrice.toFixed(2)}
                                                </p>
                                                <span className={`badge ${order.status === 'pending' ? 'badge-warning' :
                                                    order.status === 'processing' ? 'badge-primary' :
                                                        order.status === 'shipped' ? 'badge-primary' :
                                                            order.status === 'delivered' ? 'badge-success' :
                                                                'badge-danger'
                                                    }`}>
                                                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Quick Actions */}
                        <div className="card p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <a
                                    href="/admin/products"
                                    className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="p-2 bg-blue-100 rounded-lg mr-3">
                                        <FiPackage className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">Manage Products</p>
                                        <p className="text-sm text-gray-500">Add, edit, or remove products</p>
                                    </div>
                                </a>

                                <a
                                    href="/admin/orders"
                                    className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="p-2 bg-green-100 rounded-lg mr-3">
                                        <FiShoppingCart className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">Manage Orders</p>
                                        <p className="text-sm text-gray-500">View and update orders</p>
                                    </div>
                                </a>

                                <a
                                    href="/admin/users"
                                    className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="p-2 bg-purple-100 rounded-lg mr-3">
                                        <FiUsers className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">Manage Users</p>
                                        <p className="text-sm text-gray-500">View and manage user accounts</p>
                                    </div>
                                </a>

                                <a
                                    href="/admin/analytics"
                                    className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="p-2 bg-orange-100 rounded-lg mr-3">
                                        <FiTrendingUp className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">Analytics</p>
                                        <p className="text-sm text-gray-500">View sales and performance data</p>
                                    </div>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminDashboard;
