import React, { useEffect, useRef } from 'react';
import { Student } from '../types';

declare var QRCode: any;

interface PrintCardModalProps {
    student: Student;
    onClose: () => void;
}

const PrintCardModal: React.FC<PrintCardModalProps> = ({ student, onClose }) => {
    const qrCodeRef = useRef<HTMLDivElement>(null);
    const cardContentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (qrCodeRef.current && student) {
            qrCodeRef.current.innerHTML = ''; // Clear previous QR code
            new QRCode(qrCodeRef.current, {
                text: student.noInduk,
                width: 150,
                height: 150,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });
        }
    }, [student]);

    const handlePrint = () => {
        const printableContent = cardContentRef.current?.innerHTML;
        if (printableContent) {
            const printWindow = window.open('', '', 'height=400,width=600');
            printWindow?.document.write('<html><head><title>Cetak Kartu Siswa</title>');
            printWindow?.document.write('<script src="https://cdn.tailwindcss.com"></script>'); // For styling
            printWindow?.document.write('</head><body class="p-4">');
            printWindow?.document.write(printableContent);
            printWindow?.document.write('</body></html>');
            printWindow?.document.close();
            printWindow?.print();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4" onClick={onClose}>
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
                
                <div ref={cardContentRef} className="border border-gray-300 rounded-lg p-6 w-full max-w-xs mx-auto bg-white">
                    <h3 className="text-center text-lg font-bold text-gray-800 mb-2">KARTU SISWA</h3>
                    <h4 className="text-center text-sm font-medium text-blue-700 mb-4">Sanggar Gantari</h4>
                    <div ref={qrCodeRef} className="flex justify-center items-center my-4 p-2 border rounded-lg bg-gray-50 min-w-[166px] min-h-[166px]">
                        {/* QR Code for print will be generated here */}
                    </div>
                    <div className="text-center">
                        <p className="text-xl font-semibold text-gray-900">{student.nama}</p>
                        <p className="text-base text-gray-600">{student.asalSekolah}</p>
                    </div>
                </div>
                
                <div className="mt-6 flex justify-end gap-3 no-print">
                    <button onClick={onClose} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300">
                        Tutup
                    </button>
                    <button onClick={handlePrint} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
                        Cetak
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PrintCardModal;
