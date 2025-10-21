import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiHome, FiArrowLeft } from 'react-icons/fi';

const NotFound = () => {
    return (
        <>
            <Helmet>
                <title>404 - Page Not Found | E-Store</title>
                <meta name="description" content="The page you're looking for doesn't exist." />
            </Helmet>

            <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full text-center">
                    <div className="mb-8">
                        <h1 className="text-9xl font-bold text-primary-600">404</h1>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Page Not Found</h2>
                        <p className="text-lg text-gray-600 mb-8">
                            Sorry, we couldn't find the page you're looking for. It might have been moved, deleted, or you entered the wrong URL.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <Link
                            to="/"
                            className="btn btn-primary btn-lg inline-flex items-center"
                        >
                            <FiHome className="w-5 h-5 mr-2" />
                            Go Home
                        </Link>

                        <div>
                            <button
                                onClick={() => window.history.back()}
                                className="btn btn-outline btn-lg inline-flex items-center"
                            >
                                <FiArrowLeft className="w-5 h-5 mr-2" />
                                Go Back
                            </button>
                        </div>
                    </div>

                    <div className="mt-12">
                        <p className="text-sm text-gray-500">
                            Need help? <Link to="/contact" className="text-primary-600 hover:text-primary-500">Contact us</Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
};

export default NotFound;
