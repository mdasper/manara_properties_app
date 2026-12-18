import { useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useManagerStore } from '../store/useManagerStore';
export function usePermissions() {
    const user = useAppStore((s) => s.user);
    const managers = useManagerStore((s) => s.managers);
    return useMemo(() => {
        if (user?.role === 'admin') {
            return {
                addTenant: 'allowed',
                removeTenant: 'allowed',
                recordPayment: 'allowed',
                updateMaintenance: 'allowed',
            };
        }
        if (user?.role === 'manager') {
            const mgr = managers.find((m) => m.id === user.id || m.email === user.email);
            if (!mgr || !mgr.active) {
                return {
                    addTenant: 'blocked',
                    removeTenant: 'blocked',
                    recordPayment: 'blocked',
                    updateMaintenance: 'blocked',
                };
            }
            const resolve = (action) => {
                const rule = mgr?.permissions?.[action];
                if (!rule)
                    return 'needsApproval';
                if (!rule.enabled)
                    return 'blocked';
                return rule.needsApproval ? 'needsApproval' : 'allowed';
            };
            return {
                addTenant: resolve('addTenant'),
                removeTenant: resolve('removeTenant'),
                recordPayment: resolve('recordPayment'),
                updateMaintenance: resolve('updateMaintenance'),
            };
        }
        return {
            addTenant: 'blocked',
            removeTenant: 'blocked',
            recordPayment: 'blocked',
            updateMaintenance: 'blocked',
        };
    }, [managers, user]);
}
