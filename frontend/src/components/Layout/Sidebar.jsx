import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Video, Upload, Settings, LogOut, Film } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
    const location = useLocation();
    const { logout } = useAuth();

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Video, label: 'My Library', path: '/library' },
        { icon: Upload, label: 'Upload', path: '/upload' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-[#0a0a0f] border-r border-white/5 flex flex-col z-50">
            {/* Logo area */}
            <div className="p-6 flex items-center space-x-3">
                <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                    <Film className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                    VideoAI
                </span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-2 mt-4">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4 px-2">Menu</div>
                {menuItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                    >
                        <item.icon className={`h-5 w-5 ${isActive(item.path) ? 'text-indigo-400' : 'text-gray-500'}`} />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-white/5">
                <button
                    onClick={logout}
                    className="w-full nav-item text-red-400 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20"
                >
                    <LogOut className="h-5 w-5" />
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
