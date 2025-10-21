import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useMutation } from 'react-query';
import { ordersAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import {
    FiCreditCard,
    FiTruck,
    FiLock,
    FiArrowLeft,
    FiCheck
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const Checkout = () => {
    const [formData, setFormData] = useState({
        shippingAddress: {
            name: '',
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: 'United States',
            phone: ''
        },
        paymentMethod: 'card',
        notes: ''
    });
    const [errors, setErrors] = useState({});

    const { items, totalPrice, clearCart } = useCart();
    const navigate = useNavigate();

    // Calculate totals
    const shippingCost = totalPrice > 100 ? 0 : 10;
    const taxAmount = totalPrice * 0.1;
    const finalTotal = totalPrice + shippingCost + taxAmount;

    const createOrderMutation = useMutation(ordersAPI.createOrder, {
        onSuccess: (response) => {
            toast.success('Order created successfully!');
            clearCart();
            navigate(`/orders/${response.data.order._id}`);
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to create order');
        }
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name.startsWith('shippingAddress.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                shippingAddress: {
                    ...prev.shippingAddress,
                    [field]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        // Validate shipping address
        const requiredFields = ['name', 'street', 'city', 'state', 'zipCode', 'phone'];
        requiredFields.forEach(field => {
            if (!formData.shippingAddress[field]) {
                newErrors[`shippingAddress.${field}`] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
            }
        });

        // Validate phone number
        if (formData.shippingAddress.phone && !/^\+?[\d\s\-()]+$/.test(formData.shippingAddress.phone)) {
            newErrors['shippingAddress.phone'] = 'Please enter a valid phone number';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const orderData = {
            ...formData,
            items: items.map(item => ({
                product: item.product._id,
                name: item.product.name,
                image: item.product.images[0]?.url || '',
                price: item.price,
                quantity: item.quantity
            }))
        };

        createOrderMutation.mutate(orderData);
    };

    if (items.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
                    <p className="text-gray-600 mb-8">Add some items to your cart before checkout.</p>
                    <button
                        onClick={() => navigate('/products')}
                        className="btn btn-primary"
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <Helmet>
                <title>Checkout - E-Store</title>
                <meta name="description" content="Complete your order" />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <button
                            onClick={() => navigate('/cart')}
                            className="flex items-center text-gray-600 hover:text-primary-600 mb-4"
                        >
                            <FiArrowLeft className="w-4 h-4 mr-2" />
                            Back to Cart
                        </button>
                        <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Checkout Form */}
                            <div className="space-y-8">
                                {/* Shipping Address */}
                                <div className="card p-6">
                                    <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                                        <FiTruck className="w-5 h-5 mr-2" />
                                        Shipping Address
                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Full Name *
                                            </label>
                                            <input
                                                type="text"
                                                name="shippingAddress.name"
                                                value={formData.shippingAddress.name}
                                                onChange={handleChange}
                                                className={`input ${errors['shippingAddress.name'] ? 'input-error' : ''}`}
                                                placeholder="Enter your full name"
                                            />
                                            {errors['shippingAddress.name'] && (
                                                <p className="mt-1 text-sm text-red-600">{errors['shippingAddress.name']}</p>
                                            )}
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Street Address *
                                            </label>
                                            <input
                                                type="text"
                                                name="shippingAddress.street"
                                                value={formData.shippingAddress.street}
                                                onChange={handleChange}
                                                className={`input ${errors['shippingAddress.street'] ? 'input-error' : ''}`}
                                                placeholder="Enter your street address"
                                            />
                                            {errors['shippingAddress.street'] && (
                                                <p className="mt-1 text-sm text-red-600">{errors['shippingAddress.street']}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                City *
                                            </label>
                                            <input
                                                type="text"
                                                name="shippingAddress.city"
                                                value={formData.shippingAddress.city}
                                                onChange={handleChange}
                                                className={`input ${errors['shippingAddress.city'] ? 'input-error' : ''}`}
                                                placeholder="Enter your city"
                                            />
                                            {errors['shippingAddress.city'] && (
                                                <p className="mt-1 text-sm text-red-600">{errors['shippingAddress.city']}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                State *
                                            </label>
                                            <input
                                                type="text"
                                                name="shippingAddress.state"
                                                value={formData.shippingAddress.state}
                                                onChange={handleChange}
                                                className={`input ${errors['shippingAddress.state'] ? 'input-error' : ''}`}
                                                placeholder="Enter your state"
                                            />
                                            {errors['shippingAddress.state'] && (
                                                <p className="mt-1 text-sm text-red-600">{errors['shippingAddress.state']}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                ZIP Code *
                                            </label>
                                            <input
                                                type="text"
                                                name="shippingAddress.zipCode"
                                                value={formData.shippingAddress.zipCode}
                                                onChange={handleChange}
                                                className={`input ${errors['shippingAddress.zipCode'] ? 'input-error' : ''}`}
                                                placeholder="Enter your ZIP code"
                                            />
                                            {errors['shippingAddress.zipCode'] && (
                                                <p className="mt-1 text-sm text-red-600">{errors['shippingAddress.zipCode']}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Phone Number *
                                            </label>
                                            <input
                                                type="tel"
                                                name="shippingAddress.phone"
                                                value={formData.shippingAddress.phone}
                                                onChange={handleChange}
                                                className={`input ${errors['shippingAddress.phone'] ? 'input-error' : ''}`}
                                                placeholder="Enter your phone number"
                                            />
                                            {errors['shippingAddress.phone'] && (
                                                <p className="mt-1 text-sm text-red-600">{errors['shippingAddress.phone']}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Method */}
                                <div className="card p-6">
                                    <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                                        <FiCreditCard className="w-5 h-5 mr-2" />
                                        Payment Method
                                    </h2>

                                    <div className="space-y-4">
                                        {[
                                            { value: 'card', label: 'Credit/Debit Card', description: 'Pay securely with your card' },
                                            { value: 'paypal', label: 'PayPal', description: 'Pay with your PayPal account' }
                                        ].map((method) => (
                                            <label key={method.value} className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value={method.value}
                                                    checked={formData.paymentMethod === method.value}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                                                />
                                                <div className="ml-3">
                                                    <div className="font-medium text-gray-900">{method.label}</div>
                                                    <div className="text-sm text-gray-500">{method.description}</div>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Order Notes */}
                                <div className="card p-6">
                                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Notes</h2>
                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        rows={4}
                                        className="input"
                                        placeholder="Any special instructions for your order?"
                                    />
                                </div>
                            </div>

                            {/* Order Summary */}
                            <div className="lg:col-span-1">
                                <div className="card p-6 sticky top-8">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-6">Order Summary</h3>

                                    {/* Order Items */}
                                    <div className="space-y-4 mb-6">
                                        {items.map((item) => (
                                            <div key={item.product._id} className="flex items-center space-x-3">
                                                <img
                                                    src={item.product.images[0]?.url || '/api/placeholder/60/60'}
                                                    alt={item.product.name}
                                                    className="w-12 h-12 object-cover rounded"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-gray-900 truncate">
                                                        {item.product.name}
                                                    </p>
                                                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                                </div>
                                                <p className="text-sm font-medium text-gray-900">
                                                    ${(item.price * item.quantity).toFixed(2)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <hr className="border-gray-200 mb-6" />

                                    {/* Totals */}
                                    <div className="space-y-3 mb-6">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Subtotal</span>
                                            <span className="font-medium">${totalPrice.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Shipping</span>
                                            <span className="font-medium">
                                                {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Tax</span>
                                            <span className="font-medium">${taxAmount.toFixed(2)}</span>
                                        </div>
                                        <hr className="border-gray-200" />
                                        <div className="flex justify-between text-lg font-bold">
                                            <span>Total</span>
                                            <span>${finalTotal.toFixed(2)}</span>
                                        </div>
                                    </div>

                                    {/* Security Notice */}
                                    <div className="flex items-center text-sm text-gray-500 mb-6">
                                        <FiLock className="w-4 h-4 mr-2" />
                                        Your payment information is secure and encrypted
                                    </div>

                                    {/* Place Order Button */}
                                    <button
                                        type="submit"
                                        disabled={createOrderMutation.isLoading}
                                        className="btn btn-primary btn-lg w-full flex items-center justify-center"
                                    >
                                        {createOrderMutation.isLoading ? (
                                            <div className="loading-spinner"></div>
                                        ) : (
                                            <>
                                                <FiCheck className="w-5 h-5 mr-2" />
                                                Place Order
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};

export default Checkout;
