export interface Employee {
  id: string;
  nama: string;
  tanggalLahir: string;
  jabatan: string;
  positionId: number;
  nip: string;
  jenisKelamin: 'Pria' | 'Wanita';
}

export type EmployeeInput = Omit<Employee, 'id'>;

export type Jabatan = 'Manager' | 'Supervisor' | 'Staff' | 'Intern';
