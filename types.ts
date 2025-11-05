
export interface Student {
    id: string;
    noInduk: string;
    nama: string;
    asalSekolah: string;
    fotoUrl: string;
    createdAt?: Date;
}

export interface AttendanceRecord {
    id?: string;
    noInduk: string;
    nama: string;
    asalSekolah: string;
    timestamp: Date;
}

export interface AdminConfig {
    password?: string;
}
