import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

const initialState = {
    items: [],
    totalItems: 0,
    totalPrice: 0,
    loading: false,
    error: null
};

const cartReducer = (state, action) => {
    switch (action.type) {
        case 'CART_LOADING':
            return {
                ...state,
                loading: true,
                error: null
            };
        case 'CART_SUCCESS':
            return {
                ...state,
                items: action.payload.items || [],
                totalItems: action.payload.totalItems || 0,
                totalPrice: action.payload.totalPrice || 0,
                loading: false,
                error: null
            };
        case 'CART_ERROR':
            return {
                ...state,
                loading: false,
                error: action.payload
            };
        case 'ADD_ITEM':
            return {
                ...state,
                items: action.payload.items,
                totalItems: action.payload.totalItems,
                totalPrice: action.payload.totalPrice
            };
        case 'UPDATE_ITEM':
            return {
                ...state,
                items: action.payload.items,
                totalItems: action.payload.totalItems,
                totalPrice: action.payload.totalPrice
            };
        case 'REMOVE_ITEM':
            return {
                ...state,
                items: action.payload.items,
                totalItems: action.payload.totalItems,
                totalPrice: action.payload.totalPrice
            };
        case 'CLEAR_CART':
            return {
                ...state,
                items: [],
                totalItems: 0,
                totalPrice: 0
            };
        default:
            return state;
    }
};

export const CartProvider = ({ children }) => {
    const [state, dispatch] = useReducer(cartReducer, initialState);
    const { isAuthenticated } = useAuth();

    // Load cart when user is authenticated
    useEffect(() => {
        if (isAuthenticated) {
            loadCart();
        } else {
            dispatch({ type: 'CLEAR_CART' });
        }
    }, [isAuthenticated]);

    const loadCart = async () => {
        dispatch({ type: 'CART_LOADING' });
        try {
            const response = await cartAPI.getCart();
            dispatch({
                type: 'CART_SUCCESS',
                payload: response.data
            });
        } catch (error) {
            dispatch({ type: 'CART_ERROR', payload: 'Failed to load cart' });
        }
    };

    const addToCart = async (productId, quantity = 1) => {
        if (!isAuthenticated) {
            toast.error('Please login to add items to cart');
            return { success: false, error: 'Not authenticated' };
        }

        try {
            const response = await cartAPI.addToCart(productId, quantity);
            dispatch({
                type: 'ADD_ITEM',
                payload: response.data.cart
            });
            toast.success('Item added to cart');
            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to add item to cart';
            toast.error(message);
            return { success: false, error: message };
        }
    };

    const updateCartItem = async (productId, quantity) => {
        if (!isAuthenticated) {
            toast.error('Please login to update cart');
            return { success: false, error: 'Not authenticated' };
        }

        try {
            const response = await cartAPI.updateCartItem(productId, quantity);
            dispatch({
                type: 'UPDATE_ITEM',
                payload: response.data.cart
            });

            if (quantity === 0) {
                toast.success('Item removed from cart');
            } else {
                toast.success('Cart updated');
            }
            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to update cart';
            toast.error(message);
            return { success: false, error: message };
        }
    };

    const removeFromCart = async (productId) => {
        if (!isAuthenticated) {
            toast.error('Please login to remove items from cart');
            return { success: false, error: 'Not authenticated' };
        }

        try {
            const response = await cartAPI.removeFromCart(productId);
            dispatch({
                type: 'REMOVE_ITEM',
                payload: response.data.cart
            });
            toast.success('Item removed from cart');
            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to remove item from cart';
            toast.error(message);
            return { success: false, error: message };
        }
    };

    const clearCart = async () => {
        if (!isAuthenticated) {
            return { success: false, error: 'Not authenticated' };
        }

        try {
            await cartAPI.clearCart();
            dispatch({ type: 'CLEAR_CART' });
            toast.success('Cart cleared');
            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to clear cart';
            toast.error(message);
            return { success: false, error: message };
        }
    };

    const getCartCount = () => {
        return state.totalItems;
    };

    const getCartTotal = () => {
        return state.totalPrice;
    };

    const isInCart = (productId) => {
        return state.items.some(item => item.product._id === productId);
    };

    const getItemQuantity = (productId) => {
        const item = state.items.find(item => item.product._id === productId);
        return item ? item.quantity : 0;
    };

    const value = {
        ...state,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        loadCart,
        getCartCount,
        getCartTotal,
        isInCart,
        getItemQuantity
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
