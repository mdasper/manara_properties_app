import { resolveBootstrapRoute } from '../../hooks/useBootstrap';
import { normalizeIdentifier, verifyRoleMatch } from '../authHelpers';
import { formatBadgeCount } from '../../store/useApprovalStore';
export function runEntryAndAdminTests() {
    // 1. Bootstrap routing matrix
    if (resolveBootstrapRoute({ hasSeenWelcome: false, role: null }) !== '/(auth)/welcome') {
        throw new Error('Fresh install must route to welcome');
    }
    if (resolveBootstrapRoute({ hasSeenWelcome: true, role: null }) !== '/(auth)/login') {
        throw new Error('Seen welcome without session must route to login');
    }
    if (resolveBootstrapRoute({ hasSeenWelcome: true, role: 'admin' }) !== '/(admin)') {
        throw new Error('Admin session must route to admin');
    }
    // 2. Input normalisation
    if (normalizeIdentifier('  Admin@RentEase.APP ') !== 'admin@rentease.app') {
        throw new Error('Email normalisation failed');
    }
    if (normalizeIdentifier('+91 98400 00001') !== '9840000001') {
        throw new Error('Phone normalisation failed');
    }
    // 3. Role-vs-tab verification
    if (verifyRoleMatch('tenant', 'admin').ok) {
        throw new Error('Role mismatch must be rejected');
    }
    if (!verifyRoleMatch('manager', 'manager').ok) {
        throw new Error('Matching role must succeed');
    }
    // 4. Badge cap
    if (formatBadgeCount(120) !== '99+') {
        throw new Error('Badge count must cap at 99+');
    }
}
