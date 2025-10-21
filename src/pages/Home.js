import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { productsAPI } from '../services/api';
import { FiArrowRight, FiStar, FiTruck, FiShield, FiHeadphones } from 'react-icons/fi';

const Home = () => {
    const { data: featuredProducts, isLoading } = useQuery(
        'featured-products',
        () => productsAPI.getProducts({ featured: true, limit: 8 }),
        {
            select: (response) => response.data.products
        }
    );

    const features = [
        {
            icon: <FiTruck className="w-8 h-8" />,
            title: 'Free Shipping',
            description: 'Free shipping on orders over $100'
        },
        {
            icon: <FiShield className="w-8 h-8" />,
            title: 'Secure Payment',
            description: 'Your payment information is safe and secure'
        },
        {
            icon: <FiHeadphones className="w-8 h-8" />,
            title: '24/7 Support',
            description: 'Round-the-clock customer support'
        }
    ];

    const categories = [
        { name: 'Electronics', image: '/api/placeholder/300/200', link: '/products?category=electronics' },
        { name: 'Clothing', image: '/api/placeholder/300/200', link: '/products?category=clothing' },
        { name: 'Home & Garden', image: '/api/placeholder/300/200', link: '/products?category=home' },
        { name: 'Books', image: '/api/placeholder/300/200', link: '/products?category=books' }
    ];

    return (
        <>
            <Helmet>
                <title>E-Store - Your One-Stop Shopping Destination</title>
                <meta name="description" content="Discover amazing products at great prices. Free shipping, secure payments, and excellent customer service." />
            </Helmet>

            <div className="min-h-screen">
                {/* Hero Section */}
                <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
                        <div className="text-center">
                            <h1 className="text-4xl md:text-6xl font-bold mb-6">
                                Welcome to E-Store
                            </h1>
                            <p className="text-xl md:text-2xl mb-8 text-primary-100">
                                Discover amazing products at unbeatable prices
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link
                                    to="/products"
                                    className="btn btn-lg bg-white text-primary-600 hover:bg-gray-100 px-8 py-4 text-lg font-semibold"
                                >
                                    Shop Now
                                    <FiArrowRight className="ml-2 w-5 h-5" />
                                </Link>
                                <Link
                                    to="/products?featured=true"
                                    className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-4 text-lg font-semibold"
                                >
                                    Featured Products
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-16 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {features.map((feature, index) => (
                                <div key={index} className="text-center">
                                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 text-primary-600 rounded-full mb-4">
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                                    <p className="text-gray-600">{feature.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Categories Section */}
                <section className="py-16 bg-gray-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
                            <p className="text-lg text-gray-600">Find exactly what you're looking for</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {categories.map((category, index) => (
                                <Link
                                    key={index}
                                    to={category.link}
                                    className="group relative overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                                >
                                    <div className="aspect-w-16 aspect-h-12 bg-gray-200">
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>
                                    <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                                        <h3 className="text-white text-lg font-semibold">{category.name}</h3>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Featured Products Section */}
                <section className="py-16 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Products</h2>
                            <p className="text-lg text-gray-600">Handpicked items just for you</p>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[...Array(8)].map((_, index) => (
                                    <div key={index} className="card animate-pulse">
                                        <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                                        <div className="p-4">
                                            <div className="h-4 bg-gray-200 rounded mb-2"></div>
                                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {featuredProducts?.map((product) => (
                                    <Link
                                        key={product._id}
                                        to={`/products/${product._id}`}
                                        className="card card-hover group"
                                    >
                                        <div className="relative overflow-hidden">
                                            <img
                                                src={product.images[0]?.url || '/api/placeholder/300/300'}
                                                alt={product.name}
                                                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                            {product.discountPercentage > 0 && (
                                                <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-medium">
                                                    -{product.discountPercentage}%
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                                                {product.name}
                                            </h3>
                                            <div className="flex items-center mb-2">
                                                <div className="flex items-center">
                                                    {[...Array(5)].map((_, i) => (
                                                        <FiStar
                                                            key={i}
                                                            className={`w-4 h-4 ${i < Math.floor(product.rating.average)
                                                                    ? 'text-yellow-400 fill-current'
                                                                    : 'text-gray-300'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-sm text-gray-500 ml-2">
                                                    ({product.rating.count})
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-lg font-bold text-primary-600">
                                                        ${product.price}
                                                    </span>
                                                    {product.originalPrice && product.originalPrice > product.price && (
                                                        <span className="text-sm text-gray-500 line-through">
                                                            ${product.originalPrice}
                                                        </span>
                                                    )}
                                                </div>
                                                {product.stock === 0 && (
                                                    <span className="text-sm text-red-500 font-medium">Out of Stock</span>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}

                        <div className="text-center mt-12">
                            <Link
                                to="/products"
                                className="btn btn-primary btn-lg"
                            >
                                View All Products
                                <FiArrowRight className="ml-2 w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Newsletter Section */}
                <section className="py-16 bg-primary-600 text-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <h2 className="text-3xl font-bold mb-4">Stay Updated</h2>
                        <p className="text-xl text-primary-100 mb-8">
                            Subscribe to our newsletter for the latest deals and updates
                        </p>
                        <div className="max-w-md mx-auto flex">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="flex-1 px-4 py-3 rounded-l-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-300"
                            />
                            <button className="px-6 py-3 bg-primary-800 text-white rounded-r-lg hover:bg-primary-900 transition-colors">
                                Subscribe
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
};

export default Home;
