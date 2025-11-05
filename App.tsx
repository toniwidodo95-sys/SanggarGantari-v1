import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import ScannerTab from './components/ScannerTab';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import AttendanceReport from './components/AttendanceReport';
import SettingsTab from './components/SettingsTab';
import LoginModal from './components/LoginModal';
import { Student } from './types';

// Declare external libraries loaded via script tags
declare var QRCode: any;
declare var Html5Qrcode: any;
declare var jspdf: any;

interface TabButtonProps {
    tabId: string;
    children: React.ReactNode;
    activeTab: string;
    onClick: (tabId: string) => void;
}

const TabButton: React.FC<TabButtonProps> = ({ tabId, children, activeTab, onClick }) => (
    <button
        onClick={() => onClick(tabId)}
        className={`flex-1 py-3 px-4 text-center font-medium text-sm rounded-t-lg transition-colors duration-200 ${
            activeTab === tabId
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`}
    >
        {children}
    </button>
);

const App: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [authStatus, setAuthStatus] = useState("Menginisialisasi...");
    const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('scanner');
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);
    const [adminPassword, setAdminPassword] = useState('admin123');
    
    const [ai, setAi] = useState<GoogleGenAI | null>(null);

    const initAi = useCallback(() => {
        try {
            if (process.env.API_KEY) {
                const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
                setAi(genAI);
                setAuthStatus("Terhubung");
            } else {
                 setAuthStatus("Kunci API tidak ditemukan.");
            }
        } catch (error) {
            console.error("Error initializing GoogleGenAI:", error);
            setAuthStatus(`Error: ${(error as Error).message}`);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        initAi();
    }, [initAi]);


    const handleLoginSuccess = () => {
        setIsAdminLoggedIn(true);
        setIsLoginModalOpen(false);
    };

    const handleLogout = () => {
        setIsAdminLoggedIn(false);
        setActiveTab('scanner');
    };

    const handleEditStudent = (student: Student) => {
        setEditingStudent(student);
        setActiveTab('add-student');
    };
    
    const handleFormSuccess = () => {
        setEditingStudent(null);
        setActiveTab('student-list');
    }
    
    const handleCancelEdit = () => {
        setEditingStudent(null);
        setActiveTab('student-list');
    }

    const renderTabContent = () => {
        switch (activeTab) {
            case 'scanner':
                return <ScannerTab isActive={activeTab === 'scanner'} ai={ai} />;
            case 'add-student':
                return isAdminLoggedIn && <StudentForm studentToEdit={editingStudent} onFormSuccess={handleFormSuccess} onCancel={handleCancelEdit} ai={ai} />;
            case 'student-list':
                return isAdminLoggedIn && <StudentList onEditStudent={handleEditStudent} />;
            case 'reports':
                return isAdminLoggedIn && <AttendanceReport ai={ai}/>;
            case 'settings':
                return isAdminLoggedIn && <SettingsTab currentPassword={adminPassword} onPasswordChanged={setAdminPassword} ai={ai}/>;
            default:
                return <ScannerTab isActive={activeTab === 'scanner'} ai={ai}/>;
        }
    };

    if (isLoading) {
        return (
            <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-50">
                <svg className="animate-spin h-10 w-10 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="mt-4 text-lg text-gray-700 font-medium">Memuat Aplikasi Absensi...</p>
                <p className="mt-2 text-sm text-gray-500">{authStatus}</p>
            </div>
        );
    }
    
    const handleTabClick = (tabId: string) => {
        if(tabId === 'add-student' && activeTab !== 'add-student') {
            setEditingStudent(null);
        }
        setActiveTab(tabId)
    };

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-8">
            <header className="mb-6 flex flex-wrap justify-between items-center gap-4 no-print">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Absensi Sanggar Gantari</h1>
                    <p className="text-gray-600">Sistem Absensi dan Manajemen Siswa Real-time</p>
                    <p className="text-xs text-gray-400 mt-1">Status: {authStatus}</p>
                </div>
                <div>
                    {isAdminLoggedIn ? (
                        <button onClick={handleLogout} className="bg-red-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-red-700 transition-colors">
                            Keluar
                        </button>
                    ) : (
                        <button onClick={() => setIsLoginModalOpen(true)} className="bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                            Login Admin
                        </button>
                    )}
                </div>
            </header>

            <div className="mb-6 no-print">
                <div className="flex border-b border-gray-300">
                    <TabButton tabId="scanner" activeTab={activeTab} onClick={handleTabClick}>Scan Absensi</TabButton>
                    {isAdminLoggedIn && <TabButton tabId="add-student" activeTab={activeTab} onClick={handleTabClick}>Tambah/Edit Siswa</TabButton>}
                    {isAdminLoggedIn && <TabButton tabId="student-list" activeTab={activeTab} onClick={handleTabClick}>Daftar Siswa</TabButton>}
                    {isAdminLoggedIn && <TabButton tabId="reports" activeTab={activeTab} onClick={handleTabClick}>Laporan Absensi</TabButton>}
                    {isAdminLoggedIn && <TabButton tabId="settings" activeTab={activeTab} onClick={handleTabClick}>Pengaturan</TabButton>}
                </div>
            </div>

            <main>
                {renderTabContent()}
            </main>
            
            <LoginModal
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                onLoginSuccess={handleLoginSuccess}
                adminPassword={adminPassword}
            />
        </div>
    );
};

export default App;
