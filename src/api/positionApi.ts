import { apiClient } from './apiClient';

export interface PositionRequest {
  code: string;
  name: string;
}

export interface PositionResponse {
  id: number;
  code: string;
  name: string;
}

export interface PositionListResponse {
  status: number;
  success: boolean;
  message: string;
  data: PositionResponse[];
}

export const positionApi = {
  getPositions: async () => {
    return apiClient.get<PositionListResponse>('/api/v1/positions');
  },

  createPosition: async (position: PositionRequest) => {
    return apiClient.post<PositionListResponse>('/api/v1/positions', position);
  },

  updatePosition: async (id: string, position: PositionRequest) => {
    return apiClient.put<PositionListResponse>(`/api/v1/positions/${id}`, position);
  },

  deletePosition: async (id: string) => {
    return apiClient.delete<PositionListResponse>(`/api/v1/positions/${id}`);
  },
};
