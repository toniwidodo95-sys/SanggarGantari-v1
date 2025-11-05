import React, { useEffect, useRef } from 'react';
import { Student } from '../types';

declare var QRCode: any;

interface QrCodeModalProps {
    student: Student;
    onClose: () => void;
}

const QrCodeModal: React.FC<QrCodeModalProps> = ({ student, onClose }) => {
    const qrCodeRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (qrCodeRef.current && student) {
            qrCodeRef.current.innerHTML = ''; // Clear previous QR code
            new QRCode(qrCodeRef.current, {
                text: student.noInduk,
                width: 256,
                height: 256,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });
        }
    }, [student]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4" onClick={onClose}>
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">QR Code Absensi</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                </div>
                <p className="text-center text-lg font-medium text-gray-700 mb-4">{student.nama}</p>
                <div ref={qrCodeRef} className="flex justify-center items-center p-4 border rounded-lg bg-gray-50 min-w-[288px] min-h-[288px]">
                    {/* QR Code will be generated here */}
                </div>
                <p className="text-xs text-gray-500 mt-4 text-center">Ini adalah tiket absensi siswa.</p>
            </div>
        </div>
    );
};

export default QrCodeModal;
