import { apiClient } from './apiClient';

// Gender mapping (jenisKelamin ke gender)
export const GENDER_MAP: Record<string, number> = {
  'Pria': 1,
  'Wanita': 2,
};

export const REVERSE_GENDER_MAP: Record<number, string> = {
  1: 'Pria',
  2: 'Wanita',
};

export interface EmployeeRequest {
  name: string;
  birthDate: string;
  positionId: number;
  idNumber: string;
  gender: number;
}

export interface EmployeeResponse {
  id: string;
  name: string;
  birthDate: string;
  positionId: number;
  positionName?: string;
  idNumber: string;
  gender: number;
}

export interface EmployeeListResponse {
  data: EmployeeResponse[];
  total: number;
  pageNumber: number;
  pageSize: number;
}

export interface EmployeeListParams {
  pageNumber?: number;
  pageSize?: number;
  sortColumn?: string;
  sortColumnDir?: 'asc' | 'desc';
}

export const employeeApi = {
  getEmployees: async (params: EmployeeListParams = {}) => {
    const queryParams = new URLSearchParams();

    if (params.pageNumber) queryParams.append('pageNumber', params.pageNumber.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params.sortColumn) queryParams.append('sortColumn', params.sortColumn);
    if (params.sortColumnDir) queryParams.append('sortColumnDir', params.sortColumnDir);

    const endpoint = `/api/v1/employees${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiClient.get<EmployeeListResponse>(endpoint);
  },

  createEmployee: async (employee: EmployeeRequest) => {
    return apiClient.post<EmployeeResponse>('/api/v1/employees', employee);
  },

  updateEmployee: async (id: string, employee: EmployeeRequest) => {
    return apiClient.put<EmployeeResponse>(`/api/v1/employees/${id}`, employee);
  },

  deleteEmployee: async (id: string) => {
    return apiClient.delete(`/api/v1/employees/${id}`);
  },
};
