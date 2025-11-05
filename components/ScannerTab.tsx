import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, GenerateContentResponse, Type } from '@google/genai';
import { AttendanceRecord, Student } from '../types';

declare var Html5Qrcode: any;

interface ScannerTabProps {
    isActive: boolean;
    ai: GoogleGenAI | null;
}

const ScannerTab: React.FC<ScannerTabProps> = ({ isActive, ai }) => {
    const [scanLog, setScanLog] = useState<Array<{ message: string, type: 'success' | 'error' | 'warning' }>>([]);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const html5QrCodeRef = useRef<any>(null);
    const scannerInitialized = useRef(false);

    const logMessage = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
        const timestamp = new Date().toLocaleTimeString('id-ID');
        setScanLog(prevLog => [{ message: `[${timestamp}] ${message}`, type }, ...prevLog.slice(0, 19)]);
    };

    const getStudentByNis = async (nis: string): Promise<Student | null> => {
        if (!ai) {
            logMessage("Layanan AI tidak tersedia.", "error");
            return null;
        }

        try {
            const response: GenerateContentResponse = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Find student with NIS: ${nis}. Only return a single JSON object for the student.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            noInduk: { type: Type.STRING },
                            nama: { type: Type.STRING },
                            asalSekolah: { type: Type.STRING },
                            fotoUrl: { type: Type.STRING },
                        }
                    }
                }
            });
            
            const student = JSON.parse(response.text) as Student;
            if (student && student.noInduk) {
                return student;
            }
            return null;
        } catch (error) {
            console.error("Error fetching student from Gemini:", error);
            logMessage(`Error AI: Tidak dapat mengambil data siswa untuk NIS ${nis}.`, "error");
            return null;
        }
    };
    
    const addAttendanceRecord = async (record: AttendanceRecord): Promise<void> => {
        if (!ai) {
             logMessage("Layanan AI tidak tersedia. Tidak dapat menyimpan absensi.", "error");
             return;
        }
        try {
            // This is a simplified representation. In a real app, this would be a database write.
            // We simulate a write and confirmation.
             await ai.models.generateContent({
                 model: "gemini-2.5-flash",
                 contents: `Log the following attendance record: ${JSON.stringify(record)}. Confirm with 'OK'.`
             });
             logMessage(`Absensi berhasil dicatat untuk ${record.nama}.`, 'success');
        } catch (error) {
            console.error("Error adding attendance record via Gemini:", error);
            logMessage(`Error AI: Gagal menyimpan absensi untuk ${record.nama}.`, "error");
        }
    };


    const onScanSuccess = useCallback(async (decodedText: string) => {
        if (html5QrCodeRef.current?.isScanning) {
            try {
                await html5QrCodeRef.current.stop();
            } catch (err) {
                console.warn("Error stopping scanner:", err);
            }
        }
        
        logMessage(`QR Code terdeteksi: ${decodedText}`, 'warning');
        const student = await getStudentByNis(decodedText);

        if (student) {
            const attendanceRecord: AttendanceRecord = {
                noInduk: student.noInduk,
                nama: student.nama,
                asalSekolah: student.asalSekolah,
                timestamp: new Date(),
            };
            await addAttendanceRecord(attendanceRecord);

            // Send push notification if permission is granted
            if ('Notification' in window && Notification.permission === 'granted') {
                const notification = new Notification('Absensi Berhasil Dicatat', {
                    body: `${student.nama} (${student.noInduk}) telah berhasil melakukan absensi.`,
                    tag: 'student-attendance' // Use a tag to prevent spamming notifications
                });
            }

        } else {
            logMessage(`Siswa dengan NIS ${decodedText} tidak ditemukan.`, 'error');
        }

        // Resume scanning after a delay
        setTimeout(() => {
            if (isActive && html5QrCodeRef.current && !html5QrCodeRef.current.isScanning) {
                startScanner();
            }
        }, 2000);
    }, [ai, isActive]);

    const startScanner = useCallback(() => {
        if (!html5QrCodeRef.current || html5QrCodeRef.current.isScanning) return;
        
        setCameraError(null);
        Html5Qrcode.getCameras().then((cameras: any[]) => {
            if (cameras && cameras.length) {
                html5QrCodeRef.current.start(
                    { facingMode: "environment" },
                    { fps: 10, qrbox: { width: 250, height: 250 } },
                    onScanSuccess,
                    (error: any) => { /* Ignore 'not found' errors */ }
                ).catch((err: any) => {
                    console.error("Failed to start scanner:", err);
                    setCameraError("Tidak dapat mengakses kamera. Mohon berikan izin dan segarkan halaman.");
                });
            } else {
                setCameraError("Tidak ada kamera ditemukan di perangkat ini.");
            }
        }).catch((err: any) => {
            console.error("Camera permission error:", err);
            setCameraError("Izin kamera ditolak. Mohon berikan izin di pengaturan browser Anda.");
        });
    }, [onScanSuccess]);

    const stopScanner = useCallback(() => {
        if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
            html5QrCodeRef.current.stop().catch((err: any) => {
                console.warn("Scanner stop error, probably already stopped.", err);
            });
        }
    }, []);
    
    useEffect(() => {
        if (!scannerInitialized.current) {
            html5QrCodeRef.current = new Html5Qrcode("qr-reader");
            scannerInitialized.current = true;
        }

        if (isActive) {
            startScanner();
        } else {
            stopScanner();
        }

        return () => {
           stopScanner();
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isActive]);

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Pindai QR Code Siswa</h2>
            <div id="qr-reader" className="w-full max-w-md mx-auto border-2 border-dashed rounded-lg bg-gray-50 min-h-[300px]"></div>
            {cameraError && <div className="mt-4 p-3 bg-red-100 text-red-700 text-center rounded-lg">{cameraError}</div>}
            
            <div className="mt-6">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-lg font-semibold text-gray-700">Log Absensi</h3>
                    <button onClick={() => setScanLog([])} className="bg-red-500 text-white px-3 py-1 rounded-md text-xs hover:bg-red-600 transition-colors">
                        Bersihkan Log
                    </button>
                </div>
                <div className="h-64 overflow-y-auto bg-gray-50 p-4 rounded-lg border border-gray-200">
                    {scanLog.length === 0 ? (
                        <p className="text-gray-400 text-center">Belum ada absensi...</p>
                    ) : (
                        scanLog.map((log, index) => (
                            <div key={index} className={`p-3 rounded-lg mb-2 text-sm ${
                                log.type === 'success' ? 'bg-green-100 text-green-800' :
                                log.type === 'error' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                            }`}>
                                {log.message}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default ScannerTab;