'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/src/store/authStore';
import { useEmployeeStore } from '@/src/store/employeeStore';
import { usePositionStore } from '@/src/store/positionStore';
import { Employee, EmployeeInput } from '@/src/@types/employee';
import { validateEmployee, EmployeeErrors } from '@/src/validators/employeeValidator';
import Swal from 'sweetalert2';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  RadioGroup,
  RadioGroupItem,
} from '@/components/ui/radio-group';
import { Pencil, Trash2, Plus, LogOut, ChevronUp, ChevronDown } from 'lucide-react';

export default function MasterKaryawanPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const checkAuth = useAuthStore((state) => state.checkAuth);

  // Employee store
  const employees = useEmployeeStore((state) => state.employees);
  const fetchEmployees = useEmployeeStore((state) => state.fetchEmployees);
  const addEmployee = useEmployeeStore((state) => state.addEmployee);
  const updateEmployee = useEmployeeStore((state) => state.updateEmployee);
  const deleteEmployee = useEmployeeStore((state) => state.deleteEmployee);
  const total = useEmployeeStore((state) => state.total);
  const pageNumber = useEmployeeStore((state) => state.pageNumber);
  const pageSize = useEmployeeStore((state) => state.pageSize);
  const isLoading = useEmployeeStore((state) => state.isLoading);

  // Position store
  const positions = usePositionStore((state) => state.positions);
  const fetchPositions = usePositionStore((state) => state.fetchPositions);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState<EmployeeInput>({
    nama: '',
    tanggalLahir: '',
    jabatan: '',
    positionId: 0,
    nip: '',
    jenisKelamin: 'Pria',
  });
  const [errors, setErrors] = useState<EmployeeErrors>({});
  const [sortColumn, setSortColumn] = useState<string>('nama');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  // Function to parse Indonesian date format (e.g., "14 Juni 2000" to "14/06/2000")
  const parseIndonesianDate = (input: string): string => {
    const monthMap: Record<string, string> = {
      'januari': '01',
      'februari': '02',
      'maret': '03',
      'april': '04',
      'mei': '05',
      'juni': '06',
      'juli': '07',
      'agustus': '08',
      'september': '09',
      'oktober': '10',
      'november': '11',
      'desember': '12',
    };

    // Try to parse "DD MMMM YYYY" format
    const parts = input.toLowerCase().split(/\s+/);
    if (parts.length === 3) {
      const [dayStr, monthStr, yearStr] = parts;
      const day = dayStr.padStart(2, '0');
      const month = monthMap[monthStr];

      if (month && yearStr.match(/^\d{4}$/)) {
        return `${day}/${month}/${yearStr}`;
      }
    }

    // Return input if can't parse
    return input;
  };

  // Function to convert DD/MM/YYYY to YYYY-MM-DD for backend
  const formatDateForBackend = (dateStr: string): string => {
    if (!dateStr) return '';
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const [day, month, year] = parts;
      return `${year}-${month}-${day}`;
    }
    return dateStr;
  };

  // Function to convert YYYY-MM-DD to DD/MM/YYYY for display
  const formatDateFromBackend = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Check authentication on component mount
  React.useEffect(() => {
    checkAuth();
  }, []);

  // Fetch positions on component mount (independent of user)
  React.useEffect(() => {
    fetchPositions();
  }, []);

  // Fetch employees on component mount and when sort/page changes
  React.useEffect(() => {
    if (user) {
      fetchEmployees({
        pageNumber: currentPage,
        pageSize: 10,
        sortColumn,
        sortColumnDir: sortDirection,
      });
    }
  }, [user, currentPage, sortColumn, sortDirection]);

  const handleSort = (column: keyof Employee) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
    setCurrentPage(1); // Reset to first page when sort changes
  };

  if (!user) {
    router.push('/');
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const handleAdd = () => {
    setEditingEmployee(null);
    setFormData({
      nama: '',
      tanggalLahir: '',
      jabatan: '',
      positionId: positions.length > 0 ? positions[0].id : 0,
      nip: '',
      jenisKelamin: 'Pria',
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      nama: employee.nama,
      tanggalLahir: formatDateFromBackend(employee.tanggalLahir),
      jabatan: employee.jabatan,
      positionId: employee.positionId,
      nip: employee.nip,
      jenisKelamin: employee.jenisKelamin,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, nama: string) => {
    Swal.fire({
      title: 'Konfirmasi',
      text: `Apakah anda akan menghapus data "${nama} ini"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, hapus!',
      cancelButtonText: 'Batal',
    }).then(async (result) => {
      if (result.isConfirmed) {
        const response = await deleteEmployee(id);
        if (response.success) {
          Swal.fire({
            title: 'Terhapus!',
            text: 'Data karyawan berhasil dihapus.',
            icon: 'success',
            timer: 2000,
            showConfirmButton: false,
          });
        } else {
          Swal.fire({
            title: 'Gagal!',
            text: response.error || 'Gagal menghapus data karyawan.',
            icon: 'error',
          });
        }
      }
    });
  };

  const handleSubmit = async () => {
    const validationErrors = validateEmployee(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      Swal.fire({
        title: 'Apakah Anda yakin?',
        text: 'Ingin menyimpan data ini?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Ya, simpan!',
        cancelButtonText: 'Batal',
      }).then(async (result) => {
        if (result.isConfirmed) {
          // Convert tanggalLahir to backend format
          const submitData = {
            ...formData,
            tanggalLahir: formatDateForBackend(formData.tanggalLahir),
          };

          let response;
          if (editingEmployee) {
            response = await updateEmployee(editingEmployee.id, submitData);
          } else {
            response = await addEmployee(submitData);
          }

          if (response.success) {
            Swal.fire({
              title: 'Berhasil!',
              text: editingEmployee
                ? 'Data karyawan berhasil diperbarui.'
                : 'Data karyawan berhasil ditambahkan.',
              icon: 'success',
              timer: 2000,
              showConfirmButton: false,
            });
            setIsModalOpen(false);
          } else {
            Swal.fire({
              title: 'Gagal!',
              text: response.error || 'Gagal menyimpan data karyawan.',
              icon: 'error',
            });
          }
        }
      });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({
      nama: '',
      tanggalLahir: '',
      jabatan: '',
      positionId: positions.length > 0 ? positions[0].id : 0,
      nip: '',
      jenisKelamin: 'Pria',
    });
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              Selamat datang, {user?.username ?? 'User'}
            </p>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title Section */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Master Karyawan</h1>
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <div className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-gray-900">
                List Karyawan
              </h2>
              <div className="border-t border-gray-300 -mx-6"></div>
              <div className="flex justify-start">
                <Button onClick={handleAdd}>
                  <Plus className="mr-2 h-4 w-4" />
                  Tambah
                </Button>
              </div>
            </div>
          </div>

          <div className="px-6 pb-6">
            <div className="overflow-x-auto border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px] border-r">No</TableHead>
                    <TableHead
                      className="border-r cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('nama')}
                    >
                      <div className="flex items-center gap-1">
                        Nama
                        {sortColumn === 'nama' && (
                          sortDirection === 'asc' ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="border-r cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('tanggalLahir')}
                    >
                      <div className="flex items-center gap-1">
                        Tanggal Lahir
                        {sortColumn === 'tanggalLahir' && (
                          sortDirection === 'asc' ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="border-r cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('jabatan')}
                    >
                      <div className="flex items-center gap-1">
                        Jabatan
                        {sortColumn === 'jabatan' && (
                          sortDirection === 'asc' ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="border-r cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('nip')}
                    >
                      <div className="flex items-center gap-1">
                        NIP
                        {sortColumn === 'nip' && (
                          sortDirection === 'asc' ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )
                        )}
                      </div>
                    </TableHead>
                    <TableHead
                      className="border-r cursor-pointer hover:bg-muted/50"
                      onClick={() => handleSort('jenisKelamin')}
                    >
                      <div className="flex items-center gap-1">
                        Jenis Kelamin
                        {sortColumn === 'jenisKelamin' && (
                          sortDirection === 'asc' ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )
                        )}
                      </div>
                    </TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p className="text-gray-500">Memuat data...</p>
                      </TableCell>
                    </TableRow>
                  ) : employees.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p className="text-gray-500">Tidak ada data karyawan</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    employees.map((employee, index) => (
                      <TableRow key={employee.id}>
                        <TableCell className="font-medium border-r">{(currentPage - 1) * pageSize + index + 1}</TableCell>
                        <TableCell className="border-r">{employee.nama}</TableCell>
                        <TableCell className="border-r">
                          {formatDateFromBackend(employee.tanggalLahir)}
                        </TableCell>
                        <TableCell className="border-r">{employee.jabatan}</TableCell>
                        <TableCell className="border-r">{employee.nip}</TableCell>
                        <TableCell className="border-r">{employee.jenisKelamin}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(employee)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(employee.id, employee.nama)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Pagination */}
          {total > 0 && (
            <div className="flex items-center justify-between px-6 pb-6">
              <div className="text-sm text-gray-600">
                Menampilkan {(currentPage - 1) * pageSize + 1} hingga {Math.min(currentPage * pageSize, total)} dari {total} data
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.ceil(total / pageSize) }, (_, i) => i + 1)
                    .filter((page) => {
                      // Show first page, last page, current page, and adjacent pages
                      return (
                        page === 1 ||
                        page === Math.ceil(total / pageSize) ||
                        Math.abs(page - currentPage) <= 1
                      );
                    })
                    .map((page, index, array) => {
                      // Add ellipsis for gaps
                      const prevPage = array[index - 1];
                      const showEllipsis = prevPage && page - prevPage > 1;

                      return (
                        <React.Fragment key={page}>
                          {showEllipsis && (
                            <span className="px-2 text-gray-400">...</span>
                          )}
                          <Button
                            variant={currentPage === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(page)}
                            className="min-w-[36px]"
                          >
                            {page}
                          </Button>
                        </React.Fragment>
                      );
                    })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.min(Math.ceil(total / pageSize), prev + 1))}
                  disabled={currentPage === Math.ceil(total / pageSize)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Add/Edit Employee */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingEmployee ? 'Edit Master Karyawan' : 'Add Master Karyawan'}
            </DialogTitle>
            <DialogDescription>
              {editingEmployee
                ? 'Edit data karyawan yang sudah ada.'
                : 'Tambahkan karyawan baru ke dalam sistem.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nama">Nama</Label>
              <Input
                id="nama"
                value={formData.nama}
                onChange={(e) =>
                  setFormData({ ...formData, nama: e.target.value })
                }
                placeholder="Masukkan nama lengkap"
                className={errors.nama ? 'border-red-500' : ''}
              />
              {errors.nama && (
                <p className="text-sm text-red-500">{errors.nama}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="tanggalLahir">Tanggal Lahir</Label>
              <Input
                id="tanggalLahir"
                type="text"
                value={formData.tanggalLahir}
                onChange={(e) => {
                  const parsedDate = parseIndonesianDate(e.target.value);
                  setFormData({ ...formData, tanggalLahir: parsedDate });
                }}
                placeholder="Contoh: 14 Juni 2000"
                className={errors.tanggalLahir ? 'border-red-500' : ''}
              />
              {errors.tanggalLahir && (
                <p className="text-sm text-red-500">{errors.tanggalLahir}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="jabatan">Jabatan</Label>
              <Select
                value={formData.jabatan}
                onValueChange={(value) => {
                  const position = positions.find((pos) => pos.name === value);
                  setFormData({
                    ...formData,
                    jabatan: value ?? '',
                    positionId: position ? position.id : 0,
                  });
                }}
              >
                <SelectTrigger
                  className={errors.jabatan ? 'border-red-500' : ''}
                >
                  <SelectValue placeholder="Pilih jabatan" />
                </SelectTrigger>
                <SelectContent>
                  {positions.map((position) => (
                    <SelectItem key={position.id} value={position.name}>
                      {position.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.jabatan && (
                <p className="text-sm text-red-500">{errors.jabatan}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="nip">NIP</Label>
              <Input
                id="nip"
                value={formData.nip}
                onChange={(e) =>
                  setFormData({ ...formData, nip: e.target.value })
                }
                placeholder="Masukkan NIP"
                className={errors.nip ? 'border-red-500' : ''}
              />
              {errors.nip && (
                <p className="text-sm text-red-500">{errors.nip}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Jenis Kelamin</Label>
              <RadioGroup
                value={formData.jenisKelamin}
                onValueChange={(value) =>
                  setFormData({
                    ...formData,
                    jenisKelamin: value as 'Pria' | 'Wanita',
                  })
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Pria" id="pria" />
                  <Label htmlFor="pria" className="cursor-pointer">
                    Pria
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Wanita" id="wanita" />
                  <Label htmlFor="wanita" className="cursor-pointer">
                    Wanita
                  </Label>
                </div>
              </RadioGroup>
              {errors.jenisKelamin && (
                <p className="text-sm text-red-500">{errors.jenisKelamin}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseModal}>
              Kembali
            </Button>
            <Button onClick={handleSubmit}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
