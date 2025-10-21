import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { adminAPI } from '../../services/api';
import { FiPlus, FiEdit, FiTrash2, FiEye, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const AdminProducts = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const queryClient = useQueryClient();

    const { data: productsData, isLoading } = useQuery(
        ['admin-products', { search: searchTerm }],
        () => adminAPI.getProducts({ search: searchTerm }),
        {
            select: (response) => response.data
        }
    );

    const products = productsData?.products || [];

    const deleteProductMutation = useMutation(adminAPI.deleteProduct, {
        onSuccess: () => {
            queryClient.invalidateQueries('admin-products');
            toast.success('Product deleted successfully');
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to delete product');
        }
    });

    const handleDeleteProduct = (productId) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            deleteProductMutation.mutate(productId);
        }
    };

    const handleEditProduct = (product) => {
        // TODO: Implement edit product functionality
        toast.info('Edit product functionality coming soon');
    };

    return (
        <>
            <Helmet>
                <title>Manage Products - Admin Panel</title>
                <meta name="description" content="Manage products in the admin panel" />
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Manage Products</h1>
                                <p className="text-gray-600">Add, edit, and manage your product catalog</p>
                            </div>
                            <button
                                onClick={() => toast.info('Add product functionality coming soon')}
                                className="btn btn-primary flex items-center"
                            >
                                <FiPlus className="w-4 h-4 mr-2" />
                                Add Product
                            </button>
                        </div>
                    </div>

                    {/* Search and Filters */}
                    <div className="card p-6 mb-6">
                        <div className="flex items-center space-x-4">
                            <div className="flex-1 relative">
                                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="input pl-10"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Products Table */}
                    <div className="card overflow-hidden">
                        {isLoading ? (
                            <div className="p-8 text-center">
                                <div className="loading-spinner mx-auto"></div>
                                <p className="text-gray-500 mt-2">Loading products...</p>
                            </div>
                        ) : products.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="text-gray-500">No products found</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Product
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Category
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Price
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Stock
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {products.map((product) => (
                                            <tr key={product._id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <img
                                                            src={product.images[0]?.url || '/api/placeholder/40/40'}
                                                            alt={product.name}
                                                            className="w-10 h-10 object-cover rounded"
                                                        />
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {product.name}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                {product.brand || 'No brand'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="badge badge-secondary capitalize">
                                                        {product.category}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    ${product.price}
                                                    {product.originalPrice && product.originalPrice > product.price && (
                                                        <div className="text-xs text-gray-500 line-through">
                                                            ${product.originalPrice}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {product.stock}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`badge ${product.isActive ? 'badge-success' : 'badge-danger'
                                                        }`}>
                                                        {product.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <div className="flex items-center space-x-2">
                                                        <button
                                                            onClick={() => window.open(`/products/${product._id}`, '_blank')}
                                                            className="text-primary-600 hover:text-primary-900"
                                                            title="View Product"
                                                        >
                                                            <FiEye className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleEditProduct(product)}
                                                            className="text-blue-600 hover:text-blue-900"
                                                            title="Edit Product"
                                                        >
                                                            <FiEdit className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteProduct(product._id)}
                                                            className="text-red-600 hover:text-red-900"
                                                            title="Delete Product"
                                                        >
                                                            <FiTrash2 className="w-4 h-4" />
                                                        </button>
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

export default AdminProducts;
