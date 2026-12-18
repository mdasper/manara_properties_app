import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { propertyRepository } from '../data/repositories';
import { supabase } from '../lib/supabase';
const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === 'true';
export const usePropertyStore = create()(persist((set, get) => ({
    properties: [],
    loading: false,
    error: null,
    fetchProperties: async () => {
        set({ loading: true, error: null });
        try {
            const data = await propertyRepository.getAll();
            let nextHoldMap = get().unitHoldMap || {};
            if (!USE_MOCK && supabase) {
                const { data: holds } = await supabase.from('unit_holds').select('property_id, unit_number, is_on_hold');
                if (Array.isArray(holds)) {
                    nextHoldMap = {};
                    holds.forEach((h) => {
                        nextHoldMap[`${h.property_id}:${h.unit_number}`] = Boolean(h.is_on_hold);
                    });
                }
            }
            set({ properties: data, unitHoldMap: nextHoldMap, loading: false });
        }
        catch (err) {
            set({
                error: err instanceof Error ? err.message : 'Failed to load properties',
                loading: false,
            });
        }
    },
    addProperty: async (input) => {
        const created = await propertyRepository.create(input);
        set({ properties: [created, ...get().properties] });
        return created;
    },
    updateProperty: async (id, patch) => {
        const updated = await propertyRepository.update(id, patch);
        if (!updated)
            return;
        set({
            properties: get().properties.map((p) => (p.id === id ? updated : p)),
        });
    },
    deleteProperty: async (id) => {
        await propertyRepository.remove(id);
        set({
            properties: get().properties.filter((p) => p.id !== id),
        });
    },
    unitHoldMap: {},
    toggleUnitHold: async (propertyId, unitNumber) => {
        const key = `${propertyId}:${unitNumber}`;
        const prev = get().unitHoldMap || {};
        const nextVal = !prev[key];
        set({
            unitHoldMap: {
                ...prev,
                [key]: nextVal,
            },
        });
        if (!USE_MOCK && supabase) {
            await supabase.from('unit_holds').upsert({
                property_id: propertyId,
                unit_number: unitNumber,
                is_on_hold: nextVal,
                updated_at: new Date().toISOString(),
            }, { onConflict: 'property_id,unit_number' });
        }
    },
}), {
    name: 'rentease-property-store',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ properties: state.properties }),
}));
