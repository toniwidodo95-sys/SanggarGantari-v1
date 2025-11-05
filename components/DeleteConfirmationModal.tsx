import React from 'react';
import { Student } from '../types';

interface DeleteConfirmationModalProps {
    isOpen: boolean;
    student: Student | null;
    onClose: () => void;
    onConfirm: () => void;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({ isOpen, student, onClose, onConfirm }) => {
    if (!isOpen || !student) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">Konfirmasi Hapus</h2>
                <p className="text-center text-gray-600 mb-6">
                    Apakah Anda yakin ingin menghapus data siswa: <strong className="font-semibold text-red-600">{student.nama}</strong>?
                    <br />
                    Tindakan ini tidak dapat diurungkan.
                </p>
                <div className="flex justify-center gap-4">
                    <button 
                        onClick={onClose} 
                        className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                    >
                        Batal
                    </button>
                    <button 
                        onClick={onConfirm} 
                        className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                    >
                        Hapus
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmationModal;
