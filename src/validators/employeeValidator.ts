import { EmployeeInput } from '../@types/employee';

export interface EmployeeErrors {
  nama?: string;
  tanggalLahir?: string;
  jabatan?: string;
  nip?: string;
  jenisKelamin?: string;
}

export const validateEmployee = (employee: EmployeeInput): EmployeeErrors => {
  const errors: EmployeeErrors = {};

  if (!employee.nama.trim()) {
    errors.nama = 'Nama wajib diisi';
  }

  if (!employee.tanggalLahir) {
    errors.tanggalLahir = 'Tanggal lahir wajib diisi';
  }

  if (!employee.jabatan.trim()) {
    errors.jabatan = 'Jabatan wajib dipilih';
  }

  if (!employee.nip.trim()) {
    errors.nip = 'NIP wajib diisi';
  }

  if (!employee.jenisKelamin) {
    errors.jenisKelamin = 'Jenis kelamin wajib dipilih';
  }

  return errors;
};
