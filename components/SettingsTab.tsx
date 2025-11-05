import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { AdminConfig } from '../types';

interface SettingsTabProps {
    currentPassword: string;
    onPasswordChanged: (newPassword: string) => void;
    ai: GoogleGenAI | null;
}

const SettingsTab: React.FC<SettingsTabProps> = ({ currentPassword, onPasswordChanged, ai }) => {
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' | 'info' } | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [notificationPermission, setNotificationPermission] = useState('default');

    useEffect(() => {
        if ('Notification' in window) {
            setNotificationPermission(Notification.permission);
        }
    }, []);

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);
        
        if (oldPassword !== currentPassword) {
            setMessage({ text: 'Password lama salah.', type: 'error' });
            return;
        }
        if (newPassword.length < 6) {
            setMessage({ text: 'Password baru minimal 6 karakter.', type: 'error' });
            return;
        }
        if (newPassword !== confirmPassword) {
            setMessage({ text: 'Password baru tidak cocok.', type: 'error' });
            return;
        }

        if (!ai) {
            setMessage({ text: 'Layanan AI tidak tersedia.', type: 'error' });
            return;
        }

        setIsSubmitting(true);
        setMessage({ text: 'Memperbarui password...', type: 'info' });

        try {
            const adminConfig: AdminConfig = { password: newPassword };
            await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Update the admin configuration with this data: ${JSON.stringify(adminConfig)}. Confirm with 'OK'.`
            });

            onPasswordChanged(newPassword);
            setMessage({ text: 'Password berhasil diperbarui!', type: 'success' });
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            console.error('Error updating password:', error);
            setMessage({ text: `Gagal memperbarui password: ${(error as Error).message}`, type: 'error' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRequestNotificationPermission = () => {
        setMessage(null);
        if (!('Notification' in window)) {
            setMessage({ text: 'Browser ini tidak mendukung notifikasi desktop.', type: 'error' });
            return;
        }

        if (notificationPermission === 'granted' || notificationPermission === 'denied') {
            setMessage({ text: 'Ubah izin notifikasi melalui pengaturan browser Anda.', type: 'info' });
            return;
        }

        Notification.requestPermission().then(permission => {
            setNotificationPermission(permission);
            if (permission === 'granted') {
                setMessage({ text: 'Notifikasi berhasil diaktifkan!', type: 'success' });
                new Notification('Notifikasi Diaktifkan', {
                    body: 'Anda akan menerima notifikasi saat absensi berhasil.',
                });
            } else {
                setMessage({ text: 'Anda tidak akan menerima notifikasi.', type: 'error' });
            }
        });
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-6 text-gray-700">Pengaturan Admin</h2>
            
            <div className="max-w-md">
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-800 border-b pb-2">Ubah Password Login</h3>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Password Lama</label>
                        <input type="password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} required
                               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Password Baru (min. 6 karakter)</label>
                        <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required
                               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Konfirmasi Password Baru</label>
                        <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required
                               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <button type="submit" disabled={isSubmitting}
                                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-blue-300">
                            {isSubmitting ? 'Menyimpan...' : 'Ubah Password'}
                        </button>
                    </div>
                </form>

                <div className="mt-8 pt-6 border-t">
                    <h3 className="text-lg font-medium text-gray-800 border-b pb-2 mb-4">Pengaturan Notifikasi</h3>
                    <p className="text-sm text-gray-600 mb-4">
                        Aktifkan notifikasi desktop untuk mendapatkan pemberitahuan real-time setiap kali absensi siswa berhasil dipindai.
                    </p>
                    <button 
                        onClick={handleRequestNotificationPermission}
                        disabled={notificationPermission === 'granted' || notificationPermission === 'denied'}
                        className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors ${
                            notificationPermission === 'granted' 
                                ? 'bg-green-500 text-white cursor-not-allowed' 
                                : notificationPermission === 'denied' 
                                ? 'bg-red-500 text-white cursor-not-allowed'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                    >
                        {notificationPermission === 'granted' && 'Notifikasi Diizinkan'}
                        {notificationPermission === 'denied' && 'Notifikasi Diblokir (Ubah di Browser)'}
                        {notificationPermission === 'default' && 'Aktifkan Notifikasi Absensi'}
                    </button>
                </div>

                {message && (
                     <div className={`text-center text-sm mt-4 p-3 rounded-lg ${
                        message.type === 'success' ? 'bg-green-100 text-green-800' :
                        message.type === 'error' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                    }`}>
                        {message.text}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SettingsTab;