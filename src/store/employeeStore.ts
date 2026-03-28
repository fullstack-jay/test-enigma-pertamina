import { create } from 'zustand';
import { Employee, EmployeeInput } from '../@types/employee';
import { employeeApi, GENDER_MAP, REVERSE_GENDER_MAP } from '../api';

interface EmployeeState {
  employees: Employee[];
  total: number;
  pageNumber: number;
  pageSize: number;
  isLoading: boolean;
  error: string | null;
  fetchEmployees: (params?: {
    pageNumber?: number;
    pageSize?: number;
    sortColumn?: string;
    sortColumnDir?: 'asc' | 'desc';
  }) => Promise<void>;
  addEmployee: (employee: EmployeeInput) => Promise<{ success: boolean; error?: string }>;
  updateEmployee: (id: string, employee: EmployeeInput) => Promise<{ success: boolean; error?: string }>;
  deleteEmployee: (id: string) => Promise<{ success: boolean; error?: string }>;
  getEmployeeById: (id: string) => Employee | undefined;
}

// Helper function to map frontend Employee to backend EmployeeRequest
const mapToBackend = (employee: EmployeeInput) => {
  return {
    name: employee.nama,
    birthDate: employee.tanggalLahir,
    positionId: employee.positionId,
    idNumber: employee.nip,
    gender: GENDER_MAP[employee.jenisKelamin],
  };
};

// Helper function to map backend EmployeeResponse to frontend Employee
const mapToFrontend = (response: any): Employee => {
  // Handle position object from backend
  const positionId = response.position?.id || response.positionId;
  const jabatan = response.position?.name || response.positionName || '';

  return {
    id: response.id.toString(),
    nama: response.name,
    tanggalLahir: response.birthDate,
    jabatan,
    positionId,
    nip: response.idNumber,
    jenisKelamin: REVERSE_GENDER_MAP[response.gender] || 'Pria',
  };
};

export const useEmployeeStore = create<EmployeeState>((set, get) => ({
  employees: [],
  total: 0,
  pageNumber: 1,
  pageSize: 10,
  isLoading: false,
  error: null,

  fetchEmployees: async (params = {}) => {
    set({ isLoading: true, error: null });

    try {
      // Frontend uses 1-based page numbers, backend uses 0-based
      const response = await employeeApi.getEmployees({
        pageNumber: (params.pageNumber || 1) - 1, // Convert to 0-based for backend
        pageSize: params.pageSize || 10,
        sortColumn: params.sortColumn,
        sortColumnDir: params.sortColumnDir,
      });

      if (response.data) {
        // Backend returns: { status, success, message, data: { employees, totalElements, currentPage, pageSize, totalPages } }
        // apiClient wraps it: { data: { status, success, message, data: {...} } }
        const backendData = response.data.data;
        const employees = (backendData?.employees || []).map(mapToFrontend);
        set({
          employees,
          total: backendData?.totalElements || 0,
          pageNumber: (backendData?.currentPage || 0) + 1, // Backend uses 0-based, frontend uses 1-based
          pageSize: backendData?.pageSize || 10,
          isLoading: false,
        });
      } else {
        set({
          isLoading: false,
          error: response.error || 'Failed to fetch employees',
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      });
    }
  },

  addEmployee: async (employee: EmployeeInput) => {
    set({ isLoading: true, error: null });

    try {
      const response = await employeeApi.createEmployee(mapToBackend(employee));

      if (response.data) {
        // Refresh the employee list
        await get().fetchEmployees();
        set({ isLoading: false });
        return { success: true };
      }

      set({ isLoading: false, error: response.error || 'Failed to create employee' });
      return { success: false, error: response.error };
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  },

  updateEmployee: async (id: string, employee: EmployeeInput) => {
    set({ isLoading: true, error: null });

    try {
      const response = await employeeApi.updateEmployee(id, mapToBackend(employee));

      if (response.data) {
        // Refresh the employee list
        await get().fetchEmployees();
        set({ isLoading: false });
        return { success: true };
      }

      set({ isLoading: false, error: response.error || 'Failed to update employee' });
      return { success: false, error: response.error };
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  },

  deleteEmployee: async (id: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await employeeApi.deleteEmployee(id);

      if (response.data !== undefined || !response.error) {
        // Refresh the employee list
        await get().fetchEmployees();
        set({ isLoading: false });
        return { success: true };
      }

      set({ isLoading: false, error: response.error || 'Failed to delete employee' });
      return { success: false, error: response.error };
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  },

  getEmployeeById: (id: string) => {
    return get().employees.find((emp) => emp.id === id);
  },
}));
