import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import VideoUpload from './components/Upload/VideoUpload';
import VideoLibrary from './components/Library/VideoLibrary';
import VideoPlayer from './components/Player/VideoPlayer';
import AdminPanel from './components/Admin/AdminPanel';

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="min-h-screen bg-[#0a0a0f] text-gray-100">
                    <Routes>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Dashboard />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/upload"
                            element={
                                <ProtectedRoute roles={['editor', 'admin']}>
                                    <Layout>
                                        <VideoUpload />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/library"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <VideoLibrary />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/player/:id"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <VideoPlayer />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute roles={['admin']}>
                                    <AdminPanel />
                                </ProtectedRoute>
                            }
                        />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
