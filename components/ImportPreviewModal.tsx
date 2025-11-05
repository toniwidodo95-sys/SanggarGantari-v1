import React from 'react';
import { Student } from '../types';

interface ImportPreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    studentsToImport: Omit<Student, 'id'>[];
    error: string | null;
}

const ImportPreviewModal: React.FC<ImportPreviewModalProps> = ({ isOpen, onClose, onConfirm, studentsToImport, error }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex-shrink-0">{error ? 'Error Impor' : 'Pratinjau Impor Data'}</h2>
                
                <div className="flex-grow overflow-hidden">
                    {error ? (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                            <strong className="font-bold">Gagal!</strong>
                            <p className="block sm:inline ml-1">{error}</p>
                            <p className="mt-2 text-sm">Pastikan file CSV memiliki header: <strong>noInduk,nama,asalSekolah</strong></p>
                        </div>
                    ) : (
                        <>
                            <p className="text-sm text-gray-600 mb-4">
                                Ditemukan <span className="font-bold text-blue-600">{studentsToImport.length}</span> data siswa baru untuk diimpor. Periksa data di bawah ini sebelum melanjutkan.
                            </p>
                            <div className="overflow-y-auto border rounded-lg h-[calc(100%-4rem)]">
                                <table className="w-full min-w-max text-sm text-left text-gray-500">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 sticky top-0">
                                        <tr>
                                            <th scope="col" className="px-6 py-3">NIS</th>
                                            <th scope="col" className="px-6 py-3">Nama</th>
                                            <th scope="col" className="px-6 py-3">Asal Sekolah</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {studentsToImport.map((student, index) => (
                                            <tr key={index} className="bg-white border-b hover:bg-gray-50">
                                                <td className="px-6 py-4">{student.noInduk}</td>
                                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{student.nama}</td>
                                                <td className="px-6 py-4">{student.asalSekolah}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>

                <div className="mt-6 flex justify-end gap-3 flex-shrink-0">
                    <button onClick={onClose} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-300">
                        {error ? 'Tutup' : 'Batal'}
                    </button>
                    {!error && studentsToImport.length > 0 && (
                        <button onClick={onConfirm} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700">
                            Konfirmasi Impor
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImportPreviewModal;
