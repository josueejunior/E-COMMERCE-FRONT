import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { adminAPI } from '../../services/api';
import { FiEye, FiTruck, FiCheck, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

const AdminOrders = () => {
    const [statusFilter, setStatusFilter] = useState('');
    const [paidFilter, setPaidFilter] = useState('');
    const queryClient = useQueryClient();

    const { data: ordersData, isLoading } = useQuery(
        ['admin-orders', { status: statusFilter, isPaid: paidFilter }],
        () => adminAPI.getAllOrders({
            status: statusFilter || undefined,
            isPaid: paidFilter || undefined
        }),
        {
            select: (response) => response.data
        }
    );

    const orders = ordersData?.orders || [];

    const updateOrderStatusMutation = useMutation(
        ({ orderId, status, trackingNumber }) =>
            adminAPI.updateOrderStatus(orderId, status, trackingNumber),
        {
            onSuccess: () => {
                queryClient.invalidateQueries('admin-orders');
                toast.success('Order status updated successfully');
            },
            onError: (error) => {
                toast.error(error.response?.data?.message || 'Failed to update order status');
            }
        }
    );

    const markAsDeliveredMutation = useMutation(adminAPI.markAsDelivered, {
        onSuccess: () => {
            queryClient.invalidateQueries('admin-orders');
            toast.success('Order marked as delivered');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to mark order as delivered');
        }
    });

    const handleStatusUpdate = (orderId, status) => {
        updateOrderStatusMutation.mutate({ orderId, status });
    };

    const handleMarkAsDelivered = (orderId) => {
        if (window.confirm('Mark this order as delivered?')) {
            markAsDeliveredMutation.mutate(orderId);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return 'badge-warning';
            case 'processing':
                return 'badge-primary';
            case 'shipped':
                return 'badge-primary';
            case 'delivered':
                return 'badge-success';
            case 'cancelled':
                return 'badge-danger';
            default:
                return 'badge-secondary';
        }
    };

    const getStatusText = (status) => {
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    return (
        <>
            <Helmet>
                <title>Manage Orders - Admin Panel</title>
                <meta name="description" content="Manage orders in the admin panel" />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Manage Orders</h1>
                        <p className="text-gray-600">View and manage customer orders</p>
                    </div>

                    {/* Filters */}
                    <div className="card p-6 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Status
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="input"
                                >
                                    <option value="">All Statuses</option>
                                    <option value="pending">Pending</option>
                                    <option value="processing">Processing</option>
                                    <option value="shipped">Shipped</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Payment Status
                                </label>
                                <select
                                    value={paidFilter}
                                    onChange={(e) => setPaidFilter(e.target.value)}
                                    className="input"
                                >
                                    <option value="">All Payments</option>
                                    <option value="true">Paid</option>
                                    <option value="false">Unpaid</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Orders Table */}
                    <div className="card overflow-hidden">
                        {isLoading ? (
                            <div className="p-8 text-center">
                                <div className="loading-spinner mx-auto"></div>
                                <p className="text-gray-500 mt-2">Loading orders...</p>
                            </div>
                        ) : orders.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="text-gray-500">No orders found</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Order
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Customer
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Items
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Total
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Payment
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {orders.map((order) => (
                                            <tr key={order._id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            #{order.orderNumber}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {new Date(order.createdAt).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {order.user?.name || 'Unknown'}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {order.user?.email || 'No email'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {order.items.length} items
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    ${order.totalPrice.toFixed(2)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`badge ${getStatusColor(order.status)}`}>
                                                        {getStatusText(order.status)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`}>
                                                        {order.isPaid ? 'Paid' : 'Pending'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <div className="flex items-center space-x-2">
                                                        <button
                                                            onClick={() => window.open(`/orders/${order._id}`, '_blank')}
                                                            className="text-primary-600 hover:text-primary-900"
                                                            title="View Order"
                                                        >
                                                            <FiEye className="w-4 h-4" />
                                                        </button>

                                                        {order.status === 'processing' && (
                                                            <button
                                                                onClick={() => handleStatusUpdate(order._id, 'shipped')}
                                                                className="text-blue-600 hover:text-blue-900"
                                                                title="Mark as Shipped"
                                                            >
                                                                <FiTruck className="w-4 h-4" />
                                                            </button>
                                                        )}

                                                        {order.status === 'shipped' && (
                                                            <button
                                                                onClick={() => handleMarkAsDelivered(order._id)}
                                                                className="text-green-600 hover:text-green-900"
                                                                title="Mark as Delivered"
                                                            >
                                                                <FiCheck className="w-4 h-4" />
                                                            </button>
                                                        )}

                                                        {order.status === 'pending' && (
                                                            <button
                                                                onClick={() => handleStatusUpdate(order._id, 'cancelled')}
                                                                className="text-red-600 hover:text-red-900"
                                                                title="Cancel Order"
                                                            >
                                                                <FiX className="w-4 h-4" />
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

export default AdminOrders;
