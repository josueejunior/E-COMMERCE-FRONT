import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { ordersAPI } from '../services/api';
import { FiPackage, FiEye, FiCalendar } from 'react-icons/fi';

const Orders = () => {
    const { data: ordersData, isLoading, error } = useQuery(
        'user-orders',
        () => ordersAPI.getOrders(),
        {
            select: (response) => response.data
        }
    );

    const orders = ordersData?.orders || [];
    const pagination = ordersData?.pagination || {};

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

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Orders</h2>
                    <p className="text-gray-600 mb-8">There was a problem loading your orders.</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="btn btn-primary"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <Helmet>
                <title>My Orders - E-Store</title>
                <meta name="description" content="View your order history" />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
                        <p className="text-gray-600">
                            Track and manage your orders
                        </p>
                    </div>

                    {orders.length === 0 ? (
                        /* Empty State */
                        <div className="text-center py-16">
                            <div className="mx-auto w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-6">
                                <FiPackage className="w-12 h-12 text-gray-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">No orders yet</h2>
                            <p className="text-gray-600 mb-8">
                                You haven't placed any orders yet. Start shopping to see your orders here.
                            </p>
                            <Link
                                to="/products"
                                className="btn btn-primary btn-lg"
                            >
                                Start Shopping
                            </Link>
                        </div>
                    ) : (
                        /* Orders List */
                        <div className="space-y-6">
                            {orders.map((order) => (
                                <div key={order._id} className="card p-6">
                                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                                        {/* Order Info */}
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-4">
                                                <div>
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        Order #{order.orderNumber}
                                                    </h3>
                                                    <div className="flex items-center space-x-4 mt-1">
                                                        <span className={`badge ${getStatusColor(order.status)}`}>
                                                            {getStatusText(order.status)}
                                                        </span>
                                                        <span className="text-sm text-gray-500">
                                                            {order.isPaid ? 'Paid' : 'Payment Pending'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-lg font-bold text-gray-900">
                                                        ${order.totalPrice.toFixed(2)}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Order Items */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                                                {order.items.slice(0, 3).map((item, index) => (
                                                    <div key={index} className="flex items-center space-x-3">
                                                        <img
                                                            src={item.image || '/api/placeholder/60/60'}
                                                            alt={item.name}
                                                            className="w-12 h-12 object-cover rounded"
                                                        />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                                {item.name}
                                                            </p>
                                                            <p className="text-sm text-gray-500">
                                                                Qty: {item.quantity} × ${item.price}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                                {order.items.length > 3 && (
                                                    <div className="flex items-center justify-center text-sm text-gray-500">
                                                        +{order.items.length - 3} more items
                                                    </div>
                                                )}
                                            </div>

                                            {/* Order Details */}
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm text-gray-600">
                                                <div className="flex items-center space-x-4">
                                                    <div className="flex items-center">
                                                        <FiCalendar className="w-4 h-4 mr-1" />
                                                        <span>
                                                            Ordered on {new Date(order.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    {order.deliveredAt && (
                                                        <div className="flex items-center">
                                                            <FiPackage className="w-4 h-4 mr-1" />
                                                            <span>
                                                                Delivered on {new Date(order.deliveredAt).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                                {order.trackingNumber && (
                                                    <div className="mt-2 sm:mt-0">
                                                        <span className="text-gray-500">Tracking: </span>
                                                        <span className="font-medium">{order.trackingNumber}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="mt-6 lg:mt-0 lg:ml-6">
                                            <Link
                                                to={`/orders/${order._id}`}
                                                className="btn btn-outline flex items-center"
                                            >
                                                <FiEye className="w-4 h-4 mr-2" />
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Pagination */}
                            {pagination.totalPages > 1 && (
                                <div className="flex justify-center mt-8">
                                    <nav className="flex items-center space-x-2">
                                        <button
                                            disabled={!pagination.hasPrev}
                                            className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Previous
                                        </button>

                                        {[...Array(pagination.totalPages)].map((_, index) => {
                                            const page = index + 1;
                                            const isCurrentPage = page === pagination.currentPage;

                                            return (
                                                <button
                                                    key={page}
                                                    className={`btn btn-sm ${isCurrentPage ? 'btn-primary' : 'btn-outline'
                                                        }`}
                                                >
                                                    {page}
                                                </button>
                                            );
                                        })}

                                        <button
                                            disabled={!pagination.hasNext}
                                            className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Next
                                        </button>
                                    </nav>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Orders;
