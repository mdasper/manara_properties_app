import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { operationsRepository } from '../data/repositories';
export const useOperationsStore = create()(persist((set, get) => ({
    agreements: [],
    maintenance: [],
    loading: false,
    error: null,
    fetchOperations: async () => {
        set({ loading: true, error: null });
        try {
            const [agr, maint] = await Promise.all([
                operationsRepository.getAgreements(),
                operationsRepository.getMaintenance(),
            ]);
            set({ agreements: agr, maintenance: maint, loading: false });
        }
        catch (err) {
            set({
                error: err instanceof Error ? err.message : 'Failed to load operations',
                loading: false,
            });
        }
    },
    renewAgreement: async (id, patch) => {
        const updated = await operationsRepository.renewAgreement(id, patch);
        if (!updated)
            return;
        set({
            agreements: get().agreements.map((a) => (a.id === id ? updated : a)),
        });
    },
    createMaintenance: async (input) => {
        const created = await operationsRepository.createMaintenance(input);
        set({ maintenance: [created, ...get().maintenance] });
        return created;
    },
    updateMaintenance: async (id, patch) => {
        const updated = await operationsRepository.updateMaintenance(id, patch);
        if (!updated)
            return;
        set({
            maintenance: get().maintenance.map((m) => (m.id === id ? updated : m)),
        });
    },
}), {
    name: 'rentease-operations-store',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({
        agreements: state.agreements,
        maintenance: state.maintenance,
    }),
}));
