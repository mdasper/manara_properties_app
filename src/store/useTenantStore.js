import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tenantRepository } from '../data/repositories';
export const useTenantStore = create()(persist((set, get) => ({
    tenants: [],
    loading: false,
    error: null,
    fetchTenants: async () => {
        set({ loading: true, error: null });
        try {
            const data = await tenantRepository.getAll();
            set({ tenants: data, loading: false });
        }
        catch (err) {
            set({
                error: err instanceof Error ? err.message : 'Failed to load tenants',
                loading: false,
            });
        }
    },
    addTenant: async (input) => {
        const created = await tenantRepository.create(input);
        set({ tenants: [created, ...get().tenants] });
        return created;
    },
    updateTenant: async (id, patch) => {
        const updated = await tenantRepository.update(id, patch);
        if (!updated)
            return;
        set({
            tenants: get().tenants.map((t) => (t.id === id ? updated : t)),
        });
    },
    deleteTenant: async (id) => {
        await tenantRepository.remove(id);
        set({
            tenants: get().tenants.filter((t) => t.id !== id),
        });
    },
}), {
    name: 'rentease-tenant-store',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ tenants: state.tenants }),
}));
