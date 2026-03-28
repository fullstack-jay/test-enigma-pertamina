import { create } from 'zustand';
import { positionApi, PositionResponse } from '../api';

interface PositionState {
  positions: PositionResponse[];
  isLoading: boolean;
  error: string | null;
  fetchPositions: () => Promise<void>;
  getPositionById: (id: number) => PositionResponse | undefined;
  getPositionName: (id: number) => string;
}

export const usePositionStore = create<PositionState>((set, get) => ({
  positions: [],
  isLoading: false,
  error: null,

  fetchPositions: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await positionApi.getPositions();

      if (response.data) {
        set({
          positions: response.data.data,
          isLoading: false,
        });
      } else {
        set({
          isLoading: false,
          error: response.error || 'Failed to fetch positions',
        });
      }
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      });
    }
  },

  getPositionById: (id: number) => {
    return get().positions.find((pos) => pos.id === id);
  },

  getPositionName: (id: number) => {
    const position = get().positions.find((pos) => pos.id === id);
    return position?.name || '';
  },
}));
