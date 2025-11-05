import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { AttendanceRecord } from '../types';

declare var jspdf: any;

const mockAttendance: AttendanceRecord[] = [
    { id: 'a1', noInduk: '20240001', nama: 'Budi Hartono', asalSekolah: 'SMPN 1 Jakarta', timestamp: new Date(new Date().setDate(new Date().getDate() - 1)) },
    { id: 'a2', noInduk: '20240002', nama: 'Siti Aminah', asalSekolah: 'SMPN 2 Bandung', timestamp: new Date(new Date().setDate(new Date().getDate() - 1)) },
    { id: 'a3', noInduk: '20240003', nama: 'Agus Setiawan', asalSekolah: 'SMPN 5 Surabaya', timestamp: new Date(new Date().setDate(new Date().getDate() - 2)) },
     { id: 'a4', noInduk: '20240001', nama: 'Budi Hartono', asalSekolah: 'SMPN 1 Jakarta', timestamp: new Date(new Date().setDate(new Date().getDate() - 7)) },
];


interface AttendanceReportProps {
    ai: GoogleGenAI | null;
}

const AttendanceReport: React.FC<AttendanceReportProps> = ({ ai }) => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reportData, setReportData] = useState<AttendanceRecord[]>([]);
    const [message, setMessage] = useState('Silakan pilih rentang tanggal untuk membuat laporan.');
    const [isLoading, setIsLoading] = useState(false);

    const handleShowReport = async () => {
        if (!startDate || !endDate) {
            setMessage("Silakan pilih tanggal mulai dan tanggal akhir.");
            return;
        }
        setIsLoading(true);
        setMessage("Membuat laporan...");
        setReportData([]);
        
        // Simulating API call
        setTimeout(() => {
            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999); // Include the whole end day

            const filtered = mockAttendance.filter(rec => {
                const recDate = new Date(rec.timestamp);
                return recDate >= start && recDate <= end;
            }).sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime());

            setReportData(filtered);
            setMessage(filtered.length > 0 ? `Ditemukan ${filtered.length} data.` : "Tidak ada data absensi untuk periode ini.");
            setIsLoading(false);
        }, 1000);
    };

    const handleExportPDF = () => {
        const { jsPDF } = jspdf;
        const doc = new jsPDF();
        
        doc.text("Laporan Absensi - Sanggar Gantari", 14, 20);
        doc.setFontSize(12);
        doc.text(`Periode: ${startDate} hingga ${endDate}`, 14, 28);

        doc.autoTable({
            startY: 35,
            head: [['Tanggal', 'Waktu', 'NIS', 'Nama', 'Sekolah']],
            body: reportData.map(item => [
                item.timestamp.toLocaleDateString('id-ID'),
                item.timestamp.toLocaleTimeString('id-ID'),
                item.noInduk,
                item.nama,
                item.asalSekolah
            ]),
            theme: 'grid'
        });

        doc.save(`laporan_absensi_${startDate}_${endDate}.pdf`);
    };

    const handleExportExcel = () => {
        let csvContent = "Tanggal,Waktu,NIS,Nama,Sekolah\r\n";
        reportData.forEach(item => {
            const date = item.timestamp.toLocaleDateString('sv-SE');
            const time = item.timestamp.toLocaleTimeString('id-ID');
            csvContent += `${date},${time},${item.noInduk},"${item.nama}","${item.asalSekolah}"\r\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `laporan_absensi_${startDate}_${endDate}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-6 text-gray-700">Laporan Absensi</h2>
            
            <div className="flex flex-col md:flex-row gap-4 items-end border-b pb-6 mb-6 no-print">
                <div className="flex-1 w-full">
                    <label htmlFor="rekap-start-date" className="block text-sm font-medium text-gray-600 mb-1">Dari Tanggal</label>
                    <input type="date" id="rekap-start-date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                </div>
                <div className="flex-1 w-full">
                    <label htmlFor="rekap-end-date" className="block text-sm font-medium text-gray-600 mb-1">Sampai Tanggal</label>
                    <input type="date" id="rekap-end-date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                </div>
                <button onClick={handleShowReport} disabled={isLoading} className="w-full md:w-auto bg-blue-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-blue-300">
                    {isLoading ? 'Memuat...' : 'Tampilkan'}
                </button>
            </div>
            
            <div className="text-center text-gray-500">{message}</div>
            
            {reportData.length > 0 && (
                <>
                    <div className="mt-6 flex flex-col md:flex-row gap-3 no-print">
                        <button onClick={handlePrint} className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-gray-700">Cetak Laporan</button>
                        <button onClick={handleExportPDF} className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-red-700">Ekspor PDF</button>
                        <button onClick={handleExportExcel} className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700">Ekspor CSV</button>
                    </div>
                    <div id="report-table-section" className="mt-4 overflow-x-auto printable-area">
                         <div className="print-only text-black">
                            <h2 className="text-2xl font-bold mb-2">Laporan Absensi Sanggar Gantari</h2>
                            {startDate && endDate && <p className="mb-4">Periode: {startDate} hingga {endDate}</p>}
                        </div>
                         <table className="w-full min-w-max">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                                    <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu</th>
                                    <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NIS</th>
                                    <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                                    <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sekolah</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {reportData.map((item, index) => (
                                    <tr key={index}>
                                        <td className="p-3 text-sm text-gray-600">{item.timestamp.toLocaleDateString('id-ID')}</td>
                                        <td className="p-3 text-sm text-gray-600">{item.timestamp.toLocaleTimeString('id-ID')}</td>
                                        <td className="p-3 text-sm text-gray-600">{item.noInduk}</td>
                                        <td className="p-3 text-sm text-gray-700 font-medium">{item.nama}</td>
                                        <td className="p-3 text-sm text-gray-600">{item.asalSekolah}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
};

export default AttendanceReport;