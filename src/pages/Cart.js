import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useCart } from '../contexts/CartContext';
import {
    FiShoppingCart,
    FiPlus,
    FiMinus,
    FiTrash2,
    FiArrowRight,
    FiPackage
} from 'react-icons/fi';

const Cart = () => {
    const {
        items,
        totalItems,
        totalPrice,
        loading,
        updateCartItem,
        removeFromCart,
        clearCart
    } = useCart();

    const handleQuantityChange = async (productId, newQuantity) => {
        await updateCartItem(productId, newQuantity);
    };

    const handleRemoveItem = async (productId) => {
        await removeFromCart(productId);
    };

    const handleClearCart = async () => {
        if (window.confirm('Are you sure you want to clear your cart?')) {
            await clearCart();
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    return (
        <>
            <Helmet>
                <title>Shopping Cart - E-Store</title>
                <meta name="description" content="Review your cart items and proceed to checkout" />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
                        <p className="text-gray-600">
                            {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
                        </p>
                    </div>

                    {items.length === 0 ? (
                        /* Empty Cart */
                        <div className="text-center py-16">
                            <div className="mx-auto w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-6">
                                <FiShoppingCart className="w-12 h-12 text-gray-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
                            <p className="text-gray-600 mb-8">
                                Looks like you haven't added any items to your cart yet.
                            </p>
                            <Link
                                to="/products"
                                className="btn btn-primary btn-lg inline-flex items-center"
                            >
                                <FiPackage className="w-5 h-5 mr-2" />
                                Start Shopping
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Cart Items */}
                            <div className="lg:col-span-2 space-y-4">
                                {items.map((item) => (
                                    <div key={item.product._id} className="card p-6">
                                        <div className="flex items-center space-x-4">
                                            {/* Product Image */}
                                            <Link
                                                to={`/products/${item.product._id}`}
                                                className="flex-shrink-0 w-20 h-20 bg-gray-200 rounded-lg overflow-hidden"
                                            >
                                                <img
                                                    src={item.product.images[0]?.url || '/api/placeholder/80/80'}
                                                    alt={item.product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </Link>

                                            {/* Product Info */}
                                            <div className="flex-1 min-w-0">
                                                <Link
                                                    to={`/products/${item.product._id}`}
                                                    className="text-lg font-semibold text-gray-900 hover:text-primary-600 line-clamp-2"
                                                >
                                                    {item.product.name}
                                                </Link>
                                                <p className="text-sm text-gray-500 capitalize">
                                                    {item.product.category}
                                                </p>
                                                <p className="text-lg font-bold text-primary-600 mt-1">
                                                    ${item.price}
                                                </p>
                                            </div>

                                            {/* Quantity Controls */}
                                            <div className="flex items-center space-x-3">
                                                <div className="flex items-center border border-gray-300 rounded-lg">
                                                    <button
                                                        onClick={() => handleQuantityChange(item.product._id, item.quantity - 1)}
                                                        disabled={item.quantity <= 1}
                                                        className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <FiMinus className="w-4 h-4" />
                                                    </button>
                                                    <span className="px-4 py-2 border-x border-gray-300 min-w-[3rem] text-center">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => handleQuantityChange(item.product._id, item.quantity + 1)}
                                                        disabled={item.quantity >= item.product.stock}
                                                        className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <FiPlus className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                {/* Remove Button */}
                                                <button
                                                    onClick={() => handleRemoveItem(item.product._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Remove item"
                                                >
                                                    <FiTrash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            {/* Item Total */}
                                            <div className="text-right">
                                                <p className="text-lg font-bold text-gray-900">
                                                    ${(item.price * item.quantity).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {/* Clear Cart Button */}
                                <div className="flex justify-end">
                                    <button
                                        onClick={handleClearCart}
                                        className="btn btn-outline text-red-600 border-red-600 hover:bg-red-50"
                                    >
                                        Clear Cart
                                    </button>
                                </div>
                            </div>

                            {/* Order Summary */}
                            <div className="lg:col-span-1">
                                <div className="card p-6 sticky top-8">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>

                                    <div className="space-y-3 mb-6">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Subtotal ({totalItems} items)</span>
                                            <span className="font-medium">${totalPrice.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Shipping</span>
                                            <span className="font-medium">
                                                {totalPrice > 100 ? 'Free' : '$10.00'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Tax</span>
                                            <span className="font-medium">
                                                ${(totalPrice * 0.1).toFixed(2)}
                                            </span>
                                        </div>
                                        <hr className="border-gray-200" />
                                        <div className="flex justify-between text-lg font-bold">
                                            <span>Total</span>
                                            <span>
                                                ${(totalPrice + (totalPrice > 100 ? 0 : 10) + (totalPrice * 0.1)).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>

                                    <Link
                                        to="/checkout"
                                        className="btn btn-primary btn-lg w-full flex items-center justify-center"
                                    >
                                        Proceed to Checkout
                                        <FiArrowRight className="w-5 h-5 ml-2" />
                                    </Link>

                                    <div className="mt-4 text-center">
                                        <Link
                                            to="/products"
                                            className="text-sm text-primary-600 hover:text-primary-500"
                                        >
                                            Continue Shopping
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Cart;
