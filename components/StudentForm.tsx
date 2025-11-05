import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Student } from '../types';

interface StudentFormProps {
    studentToEdit: Student | null;
    onFormSuccess: () => void;
    onCancel: () => void;
    ai: GoogleGenAI | null;
}

const StudentForm: React.FC<StudentFormProps> = ({ studentToEdit, onFormSuccess, onCancel, ai }) => {
    const [formData, setFormData] = useState({
        noInduk: '',
        nama: '',
        asalSekolah: '',
        fotoUrl: '',
    });
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' | 'info' } | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isEditMode = !!studentToEdit;

    useEffect(() => {
        const generateNewNis = async () => {
            if (ai && !isEditMode) {
                 // Simplified NIS generation for demo purposes
                const year = new Date().getFullYear();
                const randomNumber = Math.floor(1000 + Math.random() * 9000);
                const newNis = `${year}${randomNumber}`;
                setFormData(prev => ({ ...prev, noInduk: newNis }));
            }
        }
        
        if (studentToEdit) {
            setFormData({
                noInduk: studentToEdit.noInduk,
                nama: studentToEdit.nama,
                asalSekolah: studentToEdit.asalSekolah,
                fotoUrl: studentToEdit.fotoUrl.includes('placehold.co') ? '' : studentToEdit.fotoUrl,
            });
        } else {
            generateNewNis();
            setFormData({ noInduk: '', nama: '', asalSekolah: '', fotoUrl: '' });
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [studentToEdit, ai]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.nama || !formData.asalSekolah || !formData.noInduk) {
            setMessage({ text: 'Nama, Asal Sekolah, dan NIS wajib diisi.', type: 'error' });
            return;
        }
        
        if (!ai) {
             setMessage({ text: 'Layanan AI tidak tersedia.', type: 'error' });
             return;
        }

        setIsSubmitting(true);
        setMessage({ text: 'Menyimpan...', type: 'info' });

        const studentData = {
            ...formData,
            fotoUrl: formData.fotoUrl || `https://placehold.co/400x400/EBF4FF/737373?text=${formData.nama.charAt(0)}`,
        };
        
        try {
            const prompt = isEditMode
                ? `Update the student with ID ${studentToEdit.id} with this data: ${JSON.stringify(studentData)}. Confirm with 'OK'.`
                : `Create a new student with this data: ${JSON.stringify(studentData)}. Confirm with the new student's ID.`;
            
            await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
            });

            setMessage({ text: `Data siswa berhasil ${isEditMode ? 'diperbarui' : 'ditambahkan'}!`, type: 'success' });
            setTimeout(() => {
                onFormSuccess();
                if (!isEditMode) {
                   setFormData({ noInduk: '', nama: '', asalSekolah: '', fotoUrl: '' }); // Reset for next entry
                }
            }, 1500);

        } catch (error) {
            console.error("Error saving student:", error);
            setMessage({ text: `Gagal menyimpan data: ${(error as Error).message}`, type: 'error' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-6 text-gray-700">{isEditMode ? 'Edit Data Siswa' : 'Formulir Pendaftaran Siswa Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="no-induk" className="block text-sm font-medium text-gray-600 mb-1">Nomor Induk Siswa (NIS)</label>
                    <input type="text" id="no-induk" name="noInduk" value={formData.noInduk} onChange={handleChange} required
                           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100" readOnly />
                </div>
                <div>
                    <label htmlFor="nama" className="block text-sm font-medium text-gray-600 mb-1">Nama Lengkap</label>
                    <input type="text" id="nama" name="nama" value={formData.nama} onChange={handleChange} required
                           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="cth: Budi Hartono"/>
                </div>
                <div>
                    <label htmlFor="asalSekolah" className="block text-sm font-medium text-gray-600 mb-1">Asal Sekolah</label>
                    <input type="text" id="asalSekolah" name="asalSekolah" value={formData.asalSekolah} onChange={handleChange} required
                           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="cth: SMPN 1 Jakarta"/>
                </div>
                <div>
                    <label htmlFor="fotoUrl" className="block text-sm font-medium text-gray-600 mb-1">URL Foto (Opsional)</label>
                    <input type="url" id="fotoUrl" name="fotoUrl" value={formData.fotoUrl} onChange={handleChange}
                           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://... (Kosongkan untuk default)"/>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button type="submit" disabled={isSubmitting}
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-blue-300">
                        {isSubmitting ? 'Menyimpan...' : (isEditMode ? 'Simpan Perubahan' : 'Tambahkan Siswa')}
                    </button>
                    {isEditMode && (
                        <button type="button" onClick={onCancel}
                                className="w-full bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors">
                            Batal
                        </button>
                    )}
                </div>
                {message && (
                    <div className={`text-center text-sm mt-4 p-2 rounded ${
                        message.type === 'success' ? 'bg-green-100 text-green-700' :
                        message.type === 'error' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                    }`}>
                        {message.text}
                    </div>
                )}
            </form>
        </div>
    );
};

export default StudentForm;
