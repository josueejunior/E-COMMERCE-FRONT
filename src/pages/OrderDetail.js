import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { ordersAPI } from '../services/api';
import { FiMapPin, FiArrowLeft } from 'react-icons/fi';

const OrderDetail = () => {
    const { id } = useParams();

    const { data: order, isLoading, error } = useQuery(
        ['order', id],
        () => ordersAPI.getOrder(id),
        {
            select: (response) => response.data
        }
    );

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

    if (error || !order) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h2>
                    <p className="text-gray-600 mb-8">The order you're looking for doesn't exist.</p>
                    <Link to="/orders" className="btn btn-primary">
                        Back to Orders
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <>
            <Helmet>
                <title>Order #{order.orderNumber} - E-Store</title>
                <meta name="description" content="Order details and tracking information" />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <button
                            onClick={() => window.history.back()}
                            className="flex items-center text-gray-600 hover:text-primary-600 mb-4"
                        >
                            <FiArrowLeft className="w-4 h-4 mr-2" />
                            Back
                        </button>
                        <h1 className="text-3xl font-bold text-gray-900">Order Details</h1>
                        <p className="text-gray-600">Order #{order.orderNumber}</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Order Information */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Order Status */}
                            <div className="card p-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Status</h2>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <span className={`badge ${getStatusColor(order.status)}`}>
                                            {getStatusText(order.status)}
                                        </span>
                                        <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`}>
                                            {order.isPaid ? 'Paid' : 'Payment Pending'}
                                        </span>
                                    </div>
                                    {order.trackingNumber && (
                                        <div className="text-right">
                                            <p className="text-sm text-gray-500">Tracking Number</p>
                                            <p className="font-medium text-gray-900">{order.trackingNumber}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Order Items */}
                            <div className="card p-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Items</h2>
                                <div className="space-y-4">
                                    {order.items.map((item, index) => (
                                        <div key={index} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                                            <img
                                                src={item.image || '/api/placeholder/80/80'}
                                                alt={item.name}
                                                className="w-16 h-16 object-cover rounded"
                                            />
                                            <div className="flex-1">
                                                <h3 className="font-medium text-gray-900">{item.name}</h3>
                                                <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-medium text-gray-900">
                                                    ${(item.price * item.quantity).toFixed(2)}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    ${item.price} each
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Shipping Address */}
                            <div className="card p-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                                    <FiMapPin className="w-5 h-5 mr-2" />
                                    Shipping Address
                                </h2>
                                <div className="text-gray-700">
                                    <p className="font-medium">{order.shippingAddress.name}</p>
                                    <p>{order.shippingAddress.street}</p>
                                    <p>
                                        {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                                    </p>
                                    <p>{order.shippingAddress.country}</p>
                                    <p className="mt-2">Phone: {order.shippingAddress.phone}</p>
                                </div>
                            </div>

                            {/* Order Notes */}
                            {order.notes && (
                                <div className="card p-6">
                                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Notes</h2>
                                    <p className="text-gray-700">{order.notes}</p>
                                </div>
                            )}
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <div className="card p-6 sticky top-8">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>

                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Subtotal</span>
                                        <span className="font-medium">${order.itemsPrice.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Shipping</span>
                                        <span className="font-medium">
                                            {order.shippingPrice === 0 ? 'Free' : `$${order.shippingPrice.toFixed(2)}`}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Tax</span>
                                        <span className="font-medium">${order.taxPrice.toFixed(2)}</span>
                                    </div>
                                    <hr className="border-gray-200" />
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total</span>
                                        <span>${order.totalPrice.toFixed(2)}</span>
                                    </div>
                                </div>

                                {/* Order Timeline */}
                                <div className="space-y-4">
                                    <h4 className="font-medium text-gray-900">Order Timeline</h4>

                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-3 h-3 bg-primary-600 rounded-full"></div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Order Placed</p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(order.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>

                                        {order.isPaid && (
                                            <div className="flex items-center space-x-3">
                                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">Payment Confirmed</p>
                                                    <p className="text-xs text-gray-500">
                                                        {order.paidAt ? new Date(order.paidAt).toLocaleString() : 'N/A'}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {order.status === 'processing' && (
                                            <div className="flex items-center space-x-3">
                                                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">Processing</p>
                                                    <p className="text-xs text-gray-500">Your order is being prepared</p>
                                                </div>
                                            </div>
                                        )}

                                        {order.status === 'shipped' && (
                                            <div className="flex items-center space-x-3">
                                                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">Shipped</p>
                                                    <p className="text-xs text-gray-500">Your order is on its way</p>
                                                </div>
                                            </div>
                                        )}

                                        {order.isDelivered && (
                                            <div className="flex items-center space-x-3">
                                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">Delivered</p>
                                                    <p className="text-xs text-gray-500">
                                                        {order.deliveredAt ? new Date(order.deliveredAt).toLocaleString() : 'N/A'}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="mt-6 space-y-3">
                                    {!order.isPaid && (
                                        <button className="btn btn-primary w-full">
                                            Complete Payment
                                        </button>
                                    )}

                                    <Link
                                        to="/orders"
                                        className="btn btn-outline w-full"
                                    >
                                        Back to Orders
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default OrderDetail;
