import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { managerRepository } from '../data/repositories';
export const useManagerStore = create()(persist((set, get) => ({
    managers: [],
    loading: false,
    error: null,
    fetchManagers: async () => {
        set({ loading: true, error: null });
        try {
            const data = await managerRepository.getAll();
            set({ managers: data, loading: false });
        }
        catch (err) {
            set({
                error: err instanceof Error ? err.message : 'Failed to load managers',
                loading: false,
            });
        }
    },
    addManager: async (input) => {
        const created = await managerRepository.create(input);
        set({ managers: [created, ...get().managers] });
        return created;
    },
    updateManager: async (id, patch) => {
        const updated = await managerRepository.update(id, patch);
        if (!updated)
            return;
        set({
            managers: get().managers.map((m) => (m.id === id ? updated : m)),
        });
    },
    deleteManager: async (id) => {
        await managerRepository.remove(id);
        set({
            managers: get().managers.filter((m) => m.id !== id),
        });
    },
}), {
    name: 'rentease-manager-store',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ managers: state.managers }),
}));
