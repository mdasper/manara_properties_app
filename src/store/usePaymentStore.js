import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { paymentRepository } from '../data/repositories';
export const usePaymentStore = create()(persist((set, get) => ({
    payments: [],
    loading: false,
    error: null,
    fetchPayments: async () => {
        set({ loading: true, error: null });
        try {
            const data = await paymentRepository.getAll();
            set({ payments: data, loading: false });
        }
        catch (err) {
            set({
                error: err instanceof Error ? err.message : 'Failed to load payments',
                loading: false,
            });
        }
    },
    addPayment: async (input) => {
        const created = await paymentRepository.create(input);
        set({ payments: [created, ...get().payments] });
        return created;
    },
    markAsPaid: async (id, mode, paidDate) => {
        const updated = await paymentRepository.update(id, {
            status: 'paid',
            mode: mode ?? 'UPI',
            paidDate,
        });
        if (!updated)
            return;
        set({
            payments: get().payments.map((p) => (p.id === id ? updated : p)),
        });
    },
    deletePayment: async (id) => {
        await paymentRepository.remove(id);
        set({
            payments: get().payments.filter((p) => p.id !== id),
        });
    },
}), {
    name: 'rentease-payment-store',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ payments: state.payments }),
}));
