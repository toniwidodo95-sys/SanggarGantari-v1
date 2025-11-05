import React, { useState } from 'react';

interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLoginSuccess: () => void;
    adminPassword: string;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLoginSuccess, adminPassword }) => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === adminPassword) {
            setError('');
            setPassword('');
            onLoginSuccess();
        } else {
            setError('Password salah. Silakan coba lagi.');
        }
    };

    const handleClose = () => {
        setError('');
        setPassword('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm relative">
                <button onClick={handleClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Login Admin</h2>
                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="admin-password" className="block text-sm font-medium text-gray-600 mb-1">Password Admin</label>
                        <input type="password" id="admin-password" value={password} onChange={(e) => setPassword(e.target.value)} required
                               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    {error && <div className="text-red-500 text-sm mt-2 mb-4 h-5">{error}</div>}
                    <div className="mt-6">
                        <button type="submit" className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                            Masuk
                        </button>
                    </div>
                </form>
                <p className="text-xs text-gray-400 mt-4 text-center">Default: admin123</p>
            </div>
        </div>
    );
};

export default LoginModal;
