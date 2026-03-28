import { apiClient } from './apiClient';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  username: string;
  sessionId: string;
}

export const authApi = {
  login: async (credentials: LoginRequest) => {
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials);

    if (response.data) {
      // Simpan sessionId sebagai token
      apiClient.setToken(response.data.sessionId);
    }

    return response;
  },

  logout: async () => {
    const response = await apiClient.post('/auth/logout', {});
    apiClient.setToken(null);
    return response;
  },
};
