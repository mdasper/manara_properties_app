import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { approvalRepository } from '../data/repositories';
import { useTenantStore } from './useTenantStore';
import { usePropertyStore } from './usePropertyStore';
export const useApprovalStore = create()(persist((set, get) => ({
    approvals: [],
    auditLogs: [],
    notifications: [],
    loading: false,
    error: null,
    fetchApprovals: async () => {
        set({ loading: true, error: null });
        try {
            const data = await approvalRepository.list();
            set({ approvals: data, loading: false });
        }
        catch (err) {
            set({
                error: err instanceof Error ? err.message : 'Failed to load approvals',
                loading: false,
            });
        }
    },
    createRequest: async (input) => {
        const created = await approvalRepository.create(input);
        set({ approvals: [created, ...get().approvals] });
        return created;
    },
    approveRequest: async (id, adminComment) => {
        const updated = await approvalRepository.approve(id, adminComment);
        if (!updated)
            return;
        // Apply "afterPayload" to real tenant or property store
        if (updated.type === 'edit_rent' && updated.tenantId && updated.afterPayload.rent) {
            await useTenantStore
                .getState()
                .updateTenant(updated.tenantId, { rent: Number(updated.afterPayload.rent) });
        }
        else if (updated.type === 'edit_details' && updated.afterPayload.address) {
            await usePropertyStore
                .getState()
                .updateProperty(updated.propertyId, {
                address: String(updated.afterPayload.address),
            });
        }
        const newAudit = {
            id: `log-${Date.now()}`,
            actorName: 'MANARA Admin',
            action: `Approved ${updated.type.replace('_', ' ')}`,
            target: updated.propertyName,
            timestamp: new Date().toISOString(),
        };
        const newNoti = {
            id: `noti-${Date.now()}`,
            title: 'Request Approved',
            body: `Your ${updated.type.replace('_', ' ')} request for ${updated.propertyName} was approved.`,
            read: false,
            createdAt: new Date().toISOString(),
        };
        set({
            approvals: get().approvals.map((a) => (a.id === id ? updated : a)),
            auditLogs: [newAudit, ...get().auditLogs],
            notifications: [newNoti, ...get().notifications],
        });
    },
    rejectRequest: async (id, adminComment) => {
        const updated = await approvalRepository.reject(id, adminComment);
        if (!updated)
            return;
        const newAudit = {
            id: `log-${Date.now()}`,
            actorName: 'MANARA Admin',
            action: `Rejected ${updated.type.replace('_', ' ')}`,
            target: updated.propertyName,
            timestamp: new Date().toISOString(),
        };
        const newNoti = {
            id: `noti-${Date.now()}`,
            title: 'Request Rejected',
            body: `Your request for ${updated.propertyName} was rejected: ${adminComment}`,
            read: false,
            createdAt: new Date().toISOString(),
        };
        set({
            approvals: get().approvals.map((a) => (a.id === id ? updated : a)),
            auditLogs: [newAudit, ...get().auditLogs],
            notifications: [newNoti, ...get().notifications],
        });
    },
    cancelRequest: async (id) => {
        await approvalRepository.cancel(id);
        set({
            approvals: get().approvals.filter((a) => a.id !== id),
        });
    },
    resubmitRequest: async (id, reason) => {
        const updated = await approvalRepository.resubmit(id, reason);
        if (!updated)
            return;
        set({
            approvals: get().approvals.map((a) => (a.id === id ? updated : a)),
        });
    },
}), {
    name: 'manara-approval-store-v2',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({
        approvals: state.approvals,
        auditLogs: state.auditLogs,
        notifications: state.notifications,
    }),
}));
export const usePendingApprovalsCount = () => useApprovalStore((s) => s.approvals.filter((a) => a.status === 'pending').length);
export const formatBadgeCount = (count) => count > 99 ? '99+' : String(count);
