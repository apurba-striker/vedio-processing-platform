import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Video, LogOut, Upload, LayoutDashboard, Library, Shield } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center space-x-8">
                        <Link to="/" className="flex items-center space-x-2">
                            <Video className="h-8 w-8 text-blue-600" />
                            <span className="text-xl font-bold text-gray-900">VideoHub</span>
                        </Link>

                        {user && (
                            <div className="hidden md:flex items-center space-x-4">
                                <Link to="/dashboard" className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition">
                                    <LayoutDashboard className="h-4 w-4" />
                                    <span>Dashboard</span>
                                </Link>
                                <Link to="/library" className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition">
                                    <Library className="h-4 w-4" />
                                    <span>Library</span>
                                </Link>
                                {(user.role === 'editor' || user.role === 'admin') && (
                                    <Link to="/upload" className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition">
                                        <Upload className="h-4 w-4" />
                                        <span>Upload</span>
                                    </Link>
                                )}
                                {user.role === 'admin' && (
                                    <Link to="/admin" className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition">
                                        <Shield className="h-4 w-4" />
                                        <span>Admin</span>
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center space-x-4">
                        {user ? (
                            <>
                                <div className="text-sm">
                                    <p className="font-medium text-gray-900">{user.username}</p>
                                    <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center space-x-1 text-gray-700 hover:text-red-600 transition"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>Logout</span>
                                </button>
                            </>
                        ) : (
                            <Link to="/login" className="btn-primary">
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
