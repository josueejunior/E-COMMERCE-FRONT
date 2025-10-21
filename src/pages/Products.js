import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { productsAPI } from '../services/api';
import { FiFilter, FiGrid, FiList, FiStar, FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../contexts/CartContext';

const Products = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [showFilters, setShowFilters] = useState(false);
    const [viewMode, setViewMode] = useState('grid');
    const { addToCart } = useCart();

    // Get current filters from URL
    const currentFilters = {
        page: parseInt(searchParams.get('page')) || 1,
        limit: parseInt(searchParams.get('limit')) || 12,
        search: searchParams.get('search') || '',
        category: searchParams.get('category') || '',
        brand: searchParams.get('brand') || '',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        sort: searchParams.get('sort') || '',
        featured: searchParams.get('featured') || ''
    };

    // Fetch products
    const { data: productsData, isLoading, error } = useQuery(
        ['products', currentFilters],
        () => productsAPI.getProducts(currentFilters),
        {
            keepPreviousData: true
        }
    );

    // Fetch categories and brands
    const { data: categories } = useQuery('categories', productsAPI.getCategories);
    const { data: brands } = useQuery('brands', productsAPI.getBrands);

    const products = productsData?.data?.products || [];
    const pagination = productsData?.data?.pagination || {};

    // Update URL when filters change
    const updateFilters = (newFilters) => {
        const params = new URLSearchParams();
        Object.entries({ ...currentFilters, ...newFilters }).forEach(([key, value]) => {
            if (value && value !== '') {
                params.set(key, value);
            }
        });
        setSearchParams(params);
    };

    const handleFilterChange = (key, value) => {
        updateFilters({ [key]: value, page: 1 });
    };

    const handlePageChange = (page) => {
        updateFilters({ page });
    };

    const handleAddToCart = async (productId) => {
        await addToCart(productId, 1);
    };

    const sortOptions = [
        { value: '', label: 'Default' },
        { value: 'newest', label: 'Newest' },
        { value: 'price_asc', label: 'Price: Low to High' },
        { value: 'price_desc', label: 'Price: High to Low' },
        { value: 'rating', label: 'Highest Rated' }
    ];

    return (
        <>
            <Helmet>
                <title>Products - E-Store</title>
                <meta name="description" content="Browse our wide selection of products" />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Products</h1>
                        <p className="text-gray-600">
                            {pagination.totalProducts ? `${pagination.totalProducts} products found` : 'Loading...'}
                        </p>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Sidebar Filters */}
                        <div className={`lg:w-64 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                            <div className="card p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold">Filters</h3>
                                    <button
                                        onClick={() => setShowFilters(false)}
                                        className="lg:hidden text-gray-500 hover:text-gray-700"
                                    >
                                        ×
                                    </button>
                                </div>

                                {/* Search */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Search
                                    </label>
                                    <input
                                        type="text"
                                        value={currentFilters.search}
                                        onChange={(e) => handleFilterChange('search', e.target.value)}
                                        placeholder="Search products..."
                                        className="input"
                                    />
                                </div>

                                {/* Category */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category
                                    </label>
                                    <select
                                        value={currentFilters.category}
                                        onChange={(e) => handleFilterChange('category', e.target.value)}
                                        className="input"
                                    >
                                        <option value="">All Categories</option>
                                        {categories?.map((category) => (
                                            <option key={category} value={category}>
                                                {category.charAt(0).toUpperCase() + category.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Brand */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Brand
                                    </label>
                                    <select
                                        value={currentFilters.brand}
                                        onChange={(e) => handleFilterChange('brand', e.target.value)}
                                        className="input"
                                    >
                                        <option value="">All Brands</option>
                                        {brands?.map((brand) => (
                                            <option key={brand} value={brand}>
                                                {brand}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Price Range */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Price Range
                                    </label>
                                    <div className="flex space-x-2">
                                        <input
                                            type="number"
                                            value={currentFilters.minPrice}
                                            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                                            placeholder="Min"
                                            className="input"
                                        />
                                        <input
                                            type="number"
                                            value={currentFilters.maxPrice}
                                            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                            placeholder="Max"
                                            className="input"
                                        />
                                    </div>
                                </div>

                                {/* Featured */}
                                <div className="mb-6">
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={currentFilters.featured === 'true'}
                                            onChange={(e) => handleFilterChange('featured', e.target.checked ? 'true' : '')}
                                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                        />
                                        <span className="ml-2 text-sm text-gray-700">Featured Only</span>
                                    </label>
                                </div>

                                {/* Clear Filters */}
                                <button
                                    onClick={() => setSearchParams({})}
                                    className="btn btn-outline w-full"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="flex-1">
                            {/* Toolbar */}
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                                <button
                                    onClick={() => setShowFilters(true)}
                                    className="lg:hidden btn btn-outline flex items-center"
                                >
                                    <FiFilter className="w-4 h-4 mr-2" />
                                    Filters
                                </button>

                                <div className="flex items-center space-x-4">
                                    {/* Sort */}
                                    <select
                                        value={currentFilters.sort}
                                        onChange={(e) => handleFilterChange('sort', e.target.value)}
                                        className="input w-auto"
                                    >
                                        {sortOptions.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>

                                    {/* View Mode */}
                                    <div className="flex border border-gray-300 rounded-lg">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            className={`p-2 ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-600'}`}
                                        >
                                            <FiGrid className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            className={`p-2 ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-600'}`}
                                        >
                                            <FiList className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Products Grid/List */}
                            {isLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[...Array(12)].map((_, index) => (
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
                            ) : error ? (
                                <div className="text-center py-12">
                                    <p className="text-red-600">Error loading products. Please try again.</p>
                                </div>
                            ) : products.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-gray-600">No products found matching your criteria.</p>
                                </div>
                            ) : (
                                <>
                                    <div className={`grid gap-6 ${viewMode === 'grid'
                                        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                                        : 'grid-cols-1'
                                        }`}>
                                        {products.map((product) => (
                                            <div key={product._id} className={`card card-hover ${viewMode === 'list' ? 'flex flex-row' : ''
                                                }`}>
                                                <Link
                                                    to={`/products/${product._id}`}
                                                    className={`relative overflow-hidden ${viewMode === 'list' ? 'w-48 h-48' : 'h-48'
                                                        }`}
                                                >
                                                    <img
                                                        src={product.images[0]?.url || '/api/placeholder/300/300'}
                                                        alt={product.name}
                                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                                    />
                                                    {product.discountPercentage > 0 && (
                                                        <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-medium">
                                                            -{product.discountPercentage}%
                                                        </div>
                                                    )}
                                                </Link>

                                                <div className={`p-4 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                                                    <Link to={`/products/${product._id}`}>
                                                        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-primary-600">
                                                            {product.name}
                                                        </h3>
                                                    </Link>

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

                                                    <div className="flex items-center justify-between mb-3">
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

                                                    <button
                                                        onClick={() => handleAddToCart(product._id)}
                                                        disabled={product.stock === 0}
                                                        className="btn btn-primary w-full flex items-center justify-center"
                                                    >
                                                        <FiShoppingCart className="w-4 h-4 mr-2" />
                                                        Add to Cart
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Pagination */}
                                    {pagination.totalPages > 1 && (
                                        <div className="flex justify-center mt-12">
                                            <nav className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                                                    disabled={!pagination.hasPrev}
                                                    className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Previous
                                                </button>

                                                {[...Array(pagination.totalPages)].map((_, index) => {
                                                    const page = index + 1;
                                                    const isCurrentPage = page === pagination.currentPage;
                                                    const shouldShow =
                                                        page === 1 ||
                                                        page === pagination.totalPages ||
                                                        Math.abs(page - pagination.currentPage) <= 2;

                                                    if (!shouldShow) {
                                                        if (page === 2 || page === pagination.totalPages - 1) {
                                                            return <span key={page} className="px-3 py-2 text-gray-500">...</span>;
                                                        }
                                                        return null;
                                                    }

                                                    return (
                                                        <button
                                                            key={page}
                                                            onClick={() => handlePageChange(page)}
                                                            className={`btn btn-sm ${isCurrentPage ? 'btn-primary' : 'btn-outline'
                                                                }`}
                                                        >
                                                            {page}
                                                        </button>
                                                    );
                                                })}

                                                <button
                                                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                                                    disabled={!pagination.hasNext}
                                                    className="btn btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Next
                                                </button>
                                            </nav>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Products;
