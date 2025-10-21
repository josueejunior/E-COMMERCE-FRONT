import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { productsAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import {
    FiStar,
    FiShoppingCart,
    FiHeart,
    FiTruck,
    FiShield,
    FiRotateCcw,
    FiMinus,
    FiPlus,
    FiArrowLeft
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const ProductDetail = () => {
    const { id } = useParams();
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');
    const { addToCart, isInCart, getItemQuantity } = useCart();
    const { isAuthenticated } = useAuth();

    const { data: product, isLoading, error } = useQuery(
        ['product', id],
        () => productsAPI.getProduct(id),
        {
            select: (response) => response.data
        }
    );

    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to add items to cart');
            return;
        }

        if (product.stock < quantity) {
            toast.error(`Only ${product.stock} items available in stock`);
            return;
        }

        const result = await addToCart(product._id, quantity);
        if (result.success) {
            setQuantity(1);
        }
    };

    const handleQuantityChange = (newQuantity) => {
        if (newQuantity >= 1 && newQuantity <= product?.stock) {
            setQuantity(newQuantity);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
                    <p className="text-gray-600 mb-8">The product you're looking for doesn't exist.</p>
                    <Link to="/products" className="btn btn-primary">
                        Browse Products
                    </Link>
                </div>
            </div>
        );
    }

    const isInCartItem = isInCart(product._id);
    const cartQuantity = getItemQuantity(product._id);

    return (
        <>
            <Helmet>
                <title>{product.name} - E-Store</title>
                <meta name="description" content={product.description} />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Breadcrumb */}
                    <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-8">
                        <Link to="/" className="hover:text-primary-600">Home</Link>
                        <span>/</span>
                        <Link to="/products" className="hover:text-primary-600">Products</Link>
                        <span>/</span>
                        <Link
                            to={`/products?category=${product.category}`}
                            className="hover:text-primary-600 capitalize"
                        >
                            {product.category}
                        </Link>
                        <span>/</span>
                        <span className="text-gray-900">{product.name}</span>
                    </nav>

                    {/* Back Button */}
                    <button
                        onClick={() => window.history.back()}
                        className="flex items-center text-gray-600 hover:text-primary-600 mb-6"
                    >
                        <FiArrowLeft className="w-4 h-4 mr-2" />
                        Back
                    </button>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Product Images */}
                        <div className="space-y-4">
                            {/* Main Image */}
                            <div className="aspect-w-1 aspect-h-1 bg-white rounded-lg overflow-hidden">
                                <img
                                    src={product.images[selectedImage]?.url || '/api/placeholder/600/600'}
                                    alt={product.name}
                                    className="w-full h-96 object-cover"
                                />
                            </div>

                            {/* Thumbnail Images */}
                            {product.images.length > 1 && (
                                <div className="grid grid-cols-4 gap-4">
                                    {product.images.map((image, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setSelectedImage(index)}
                                            className={`aspect-w-1 aspect-h-1 rounded-lg overflow-hidden border-2 ${selectedImage === index ? 'border-primary-600' : 'border-gray-200'
                                                }`}
                                        >
                                            <img
                                                src={image.url}
                                                alt={`${product.name} ${index + 1}`}
                                                className="w-full h-20 object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product Info */}
                        <div className="space-y-6">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                                <div className="flex items-center mb-4">
                                    <div className="flex items-center">
                                        {[...Array(5)].map((_, i) => (
                                            <FiStar
                                                key={i}
                                                className={`w-5 h-5 ${i < Math.floor(product.rating.average)
                                                        ? 'text-yellow-400 fill-current'
                                                        : 'text-gray-300'
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="ml-2 text-sm text-gray-600">
                                        {product.rating.average} ({product.rating.count} reviews)
                                    </span>
                                </div>
                            </div>

                            {/* Price */}
                            <div className="flex items-center space-x-4">
                                <span className="text-3xl font-bold text-primary-600">
                                    ${product.price}
                                </span>
                                {product.originalPrice && product.originalPrice > product.price && (
                                    <>
                                        <span className="text-xl text-gray-500 line-through">
                                            ${product.originalPrice}
                                        </span>
                                        <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm font-medium">
                                            -{product.discountPercentage}% OFF
                                        </span>
                                    </>
                                )}
                            </div>

                            {/* Stock Status */}
                            <div className="flex items-center space-x-2">
                                {product.stock > 0 ? (
                                    <span className="text-green-600 font-medium">
                                        In Stock ({product.stock} available)
                                    </span>
                                ) : (
                                    <span className="text-red-600 font-medium">Out of Stock</span>
                                )}
                            </div>

                            {/* Quantity and Add to Cart */}
                            <div className="space-y-4">
                                <div className="flex items-center space-x-4">
                                    <label className="text-sm font-medium text-gray-700">Quantity:</label>
                                    <div className="flex items-center border border-gray-300 rounded-lg">
                                        <button
                                            onClick={() => handleQuantityChange(quantity - 1)}
                                            disabled={quantity <= 1}
                                            className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FiMinus className="w-4 h-4" />
                                        </button>
                                        <span className="px-4 py-2 border-x border-gray-300">{quantity}</span>
                                        <button
                                            onClick={() => handleQuantityChange(quantity + 1)}
                                            disabled={quantity >= product.stock}
                                            className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FiPlus className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex space-x-4">
                                    <button
                                        onClick={handleAddToCart}
                                        disabled={product.stock === 0}
                                        className="btn btn-primary btn-lg flex-1 flex items-center justify-center"
                                    >
                                        <FiShoppingCart className="w-5 h-5 mr-2" />
                                        {isInCartItem ? `Update Cart (${cartQuantity})` : 'Add to Cart'}
                                    </button>
                                    <button className="btn btn-outline btn-lg p-3">
                                        <FiHeart className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Features */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-gray-200">
                                <div className="flex items-center space-x-2">
                                    <FiTruck className="w-5 h-5 text-primary-600" />
                                    <span className="text-sm text-gray-600">Free Shipping</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <FiShield className="w-5 h-5 text-primary-600" />
                                    <span className="text-sm text-gray-600">Secure Payment</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <FiRotateCcw className="w-5 h-5 text-primary-600" />
                                    <span className="text-sm text-gray-600">Easy Returns</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Product Details Tabs */}
                    <div className="mt-16">
                        <div className="border-b border-gray-200">
                            <nav className="-mb-px flex space-x-8">
                                {[
                                    { id: 'description', label: 'Description' },
                                    { id: 'features', label: 'Features' },
                                    { id: 'reviews', label: `Reviews (${product.reviews.length})` }
                                ].map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                                                ? 'border-primary-500 text-primary-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        <div className="py-8">
                            {activeTab === 'description' && (
                                <div className="prose max-w-none">
                                    <p className="text-gray-700 leading-relaxed">{product.description}</p>
                                </div>
                            )}

                            {activeTab === 'features' && (
                                <div className="space-y-4">
                                    {product.features && product.features.length > 0 ? (
                                        <ul className="space-y-2">
                                            {product.features.map((feature, index) => (
                                                <li key={index} className="flex items-start">
                                                    <span className="w-2 h-2 bg-primary-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                                                    <span className="text-gray-700">{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-gray-500">No features listed for this product.</p>
                                    )}
                                </div>
                            )}

                            {activeTab === 'reviews' && (
                                <div className="space-y-6">
                                    {product.reviews.length > 0 ? (
                                        product.reviews.map((review, index) => (
                                            <div key={index} className="border-b border-gray-200 pb-6 last:border-b-0">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center space-x-2">
                                                        <span className="font-medium text-gray-900">{review.user.name}</span>
                                                        <div className="flex items-center">
                                                            {[...Array(5)].map((_, i) => (
                                                                <FiStar
                                                                    key={i}
                                                                    className={`w-4 h-4 ${i < review.rating
                                                                            ? 'text-yellow-400 fill-current'
                                                                            : 'text-gray-300'
                                                                        }`}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <span className="text-sm text-gray-500">
                                                        {new Date(review.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                {review.comment && (
                                                    <p className="text-gray-700">{review.comment}</p>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-gray-500">No reviews yet. Be the first to review this product!</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProductDetail;
