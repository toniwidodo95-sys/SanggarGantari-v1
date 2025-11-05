import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Student } from '../types';
import QrCodeModal from './QrCodeModal';
import PrintCardModal from './PrintCardModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import ImportPreviewModal from './ImportPreviewModal';

// Declare external libraries
declare var jspdf: any;

// Mock student data
const mockStudents: Student[] = [
    { id: '1', noInduk: '20240001', nama: 'Budi Hartono', asalSekolah: 'SMPN 1 Jakarta', fotoUrl: 'https://picsum.photos/seed/budi/100' },
    { id: '2', noInduk: '20240002', nama: 'Siti Aminah', asalSekolah: 'SMPN 2 Bandung', fotoUrl: 'https://picsum.photos/seed/siti/100' },
    { id: '3', noInduk: '20240003', nama: 'Agus Setiawan', asalSekolah: 'SMPN 5 Surabaya', fotoUrl: 'https://picsum.photos/seed/agus/100' },
    { id: '4', noInduk: '20240004', nama: 'Dewi Lestari', asalSekolah: 'SMPN 3 Medan', fotoUrl: 'https://picsum.photos/seed/dewi/100' },
    { id: '5', noInduk: '20240005', nama: 'Rahmat Hidayat', asalSekolah: 'SMPN 1 Makassar', fotoUrl: 'https://picsum.photos/seed/rahmat/100' },
];


interface StudentListProps {
    onEditStudent: (student: Student) => void;
}

const StudentList: React.FC<StudentListProps> = ({ onEditStudent }) => {
    const [students, setStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    
    const [selectedStudentForQr, setSelectedStudentForQr] = useState<Student | null>(null);
    const [selectedStudentForPrint, setSelectedStudentForPrint] = useState<Student | null>(null);
    const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
    
    // State for Import functionality
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [studentsToImport, setStudentsToImport] = useState<Omit<Student, 'id'>[]>([]);
    const [importError, setImportError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setIsLoading(true);
        // Simulate fetching data
        setTimeout(() => {
            setStudents(mockStudents);
            setIsLoading(false);
        }, 500);
    }, []);

    const handleRequestDelete = (student: Student) => {
        setStudentToDelete(student);
    };

    const confirmDelete = () => {
        if (studentToDelete) {
            setStudents(prev => prev.filter(s => s.id !== studentToDelete.id));
            setStudentToDelete(null); // Close the modal
        }
    };

    const filteredStudents = useMemo(() => {
        return students.filter(student =>
            student.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.noInduk.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [students, searchTerm]);

    const paginatedStudents = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredStudents.slice(start, start + itemsPerPage);
    }, [filteredStudents, currentPage, itemsPerPage]);

    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

    const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value === 'all' ? filteredStudents.length : parseInt(e.target.value, 10);
        setItemsPerPage(value);
        setCurrentPage(1);
    };

    const handleExportPdf = () => {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();
        
        doc.text("Daftar Siswa - Sanggar Gantari", 14, 20);
        
        doc.autoTable({
            startY: 30,
            head: [['No', 'NIS', 'Nama', 'Asal Sekolah']],
            body: filteredStudents.map((s, i) => [
                i + 1,
                s.noInduk,
                s.nama,
                s.asalSekolah
            ]),
            theme: 'grid'
        });
        
        doc.save('daftar_siswa.pdf');
    };

    const handleExportCsv = () => {
        let csvContent = "noInduk,nama,asalSekolah,fotoUrl\r\n";
        filteredStudents.forEach(s => {
            csvContent += `${s.noInduk},"${s.nama}","${s.asalSekolah}","${s.fotoUrl}"\r\n`;
        });
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "daftar_siswa.csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            const lines = text.split('\n').filter(line => line.trim() !== '');
            if (lines.length < 2) {
                setImportError("File CSV kosong atau hanya berisi header.");
                setIsImportModalOpen(true);
                return;
            }

            const header = lines[0].split(',').map(h => h.trim());
            const requiredHeaders = ['noInduk', 'nama', 'asalSekolah'];
            const missingHeaders = requiredHeaders.filter(rh => !header.includes(rh));

            if (missingHeaders.length > 0) {
                setImportError(`Header CSV tidak valid. Kolom yang hilang: ${missingHeaders.join(', ')}.`);
                setIsImportModalOpen(true);
                return;
            }

            const noIndukIndex = header.indexOf('noInduk');
            const namaIndex = header.indexOf('nama');
            const asalSekolahIndex = header.indexOf('asalSekolah');

            const imported: Omit<Student, 'id'>[] = lines.slice(1).map(line => {
                const data = line.split(',');
                return {
                    noInduk: data[noIndukIndex]?.trim() || '',
                    nama: data[namaIndex]?.trim().replace(/"/g, '') || '',
                    asalSekolah: data[asalSekolahIndex]?.trim().replace(/"/g, '') || '',
                    fotoUrl: '', // Will be generated later
                };
            }).filter(s => s.noInduk && s.nama && s.asalSekolah);

            setStudentsToImport(imported);
            setImportError(null);
            setIsImportModalOpen(true);
        };
        reader.readAsText(file);
        
        // Reset file input value to allow re-uploading the same file
        event.target.value = '';
    };

    const handleConfirmImport = () => {
        const newStudents = studentsToImport.map(s => ({
            ...s,
            id: `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            fotoUrl: s.fotoUrl || `https://placehold.co/100x100/EBF4FF/737373?text=${s.nama.charAt(0)}`
        }));
        setStudents(prev => [...prev, ...newStudents]);
        setIsImportModalOpen(false);
        setStudentsToImport([]);
    };

    if (isLoading) {
        return <div className="text-center p-8">Memuat data siswa...</div>;
    }

    return (
        <>
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <h2 className="text-xl font-semibold text-gray-700 p-6 border-b">Semua Data Siswa</h2>
                
                <div className="p-4 flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50 border-b">
                    <input type="search" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                           placeholder="Cari nama atau NIS..." className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"/>
                    
                    <div className="flex-shrink-0 flex flex-wrap gap-2">
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv" className="hidden"/>
                        <button onClick={handleImportClick} className="bg-teal-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-teal-700 transition-colors">Import CSV</button>
                        <button onClick={handleExportPdf} className="bg-red-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-red-700 transition-colors">Export PDF</button>
                        <button onClick={handleExportCsv} className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors">Export CSV</button>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <label htmlFor="items-per-page" className="text-sm text-gray-600">Tampilkan:</label>
                            <select id="items-per-page" value={itemsPerPage} onChange={handleItemsPerPageChange}
                                    className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="10">10</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                                <option value={filteredStudents.length}>Semua</option>
                            </select>
                        </div>
                        <div className="text-sm text-gray-600">
                            Halaman {currentPage} dari {totalPages}
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                                    className="bg-gray-200 text-gray-700 px-3 py-1 rounded-md text-sm hover:bg-gray-300 disabled:opacity-50">
                                &lt;
                            </button>
                            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0}
                                    className="bg-gray-200 text-gray-700 px-3 py-1 rounded-md text-sm hover:bg-gray-300 disabled:opacity-50">
                                &gt;
                            </button>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-max">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No</th>
                                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Siswa</th>
                                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asal Sekolah</th>
                                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {paginatedStudents.map((student, index) => (
                                <tr key={student.id} className="hover:bg-gray-50">
                                    <td className="p-3 text-sm text-gray-700">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                                    <td className="p-3 text-sm text-gray-700">
                                        <div className="flex items-center gap-3">
                                            <img src={student.fotoUrl} alt={student.nama} className="w-10 h-10 rounded-full object-cover" onError={(e) => { e.currentTarget.src = `https://placehold.co/100x100/EBF4FF/737373?text=${student.nama.charAt(0)}` }}/>
                                            <div>
                                                <div className="font-medium">{student.nama}</div>
                                                <div className="text-xs text-gray-500">{student.noInduk}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-3 text-sm text-gray-600">{student.asalSekolah}</td>
                                    <td className="p-3 text-sm text-gray-600 space-x-2">
                                        <button onClick={() => setSelectedStudentForQr(student)} className="bg-blue-500 text-white px-3 py-1 rounded-md text-xs hover:bg-blue-600">QR</button>
                                        <button onClick={() => onEditStudent(student)} className="bg-yellow-500 text-white px-3 py-1 rounded-md text-xs hover:bg-yellow-600">Edit</button>
                                        <button onClick={() => setSelectedStudentForPrint(student)} className="bg-green-500 text-white px-3 py-1 rounded-md text-xs hover:bg-green-600">Cetak</button>
                                        <button onClick={() => handleRequestDelete(student)} className="bg-red-500 text-white px-3 py-1 rounded-md text-xs hover:bg-red-600">Hapus</button>
                                    </td>
                                </tr>
                            ))}
                            {paginatedStudents.length === 0 && (
                                <tr><td colSpan={4} className="text-center p-8 text-gray-500">Tidak ada siswa yang ditemukan.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedStudentForQr && (
                <QrCodeModal student={selectedStudentForQr} onClose={() => setSelectedStudentForQr(null)} />
            )}

            {selectedStudentForPrint && (
                <PrintCardModal student={selectedStudentForPrint} onClose={() => setSelectedStudentForPrint(null)} />
            )}

            {studentToDelete && (
                <DeleteConfirmationModal 
                    isOpen={!!studentToDelete}
                    student={studentToDelete}
                    onClose={() => setStudentToDelete(null)}
                    onConfirm={confirmDelete}
                />
            )}
            
            <ImportPreviewModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onConfirm={handleConfirmImport}
                studentsToImport={studentsToImport}
                error={importError}
            />
        </>
    );
};

export default StudentList;