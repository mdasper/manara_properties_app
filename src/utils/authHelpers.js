export function normalizeIdentifier(raw) {
    const trimmed = raw.trim();
    if (trimmed.includes('@')) {
        return trimmed.toLowerCase();
    }
    return trimmed.replace(/\s+/g, '').replace(/^\+91/, '');
}
export function verifyRoleMatch(actualRole, selectedTab) {
    if (actualRole !== selectedTab) {
        const label = selectedTab === 'admin'
            ? 'Admin'
            : selectedTab === 'manager'
                ? 'Manager'
                : 'Tenant';
        return {
            ok: false,
            message: `This account can't sign in as ${label}. Please choose the correct role tab.`,
        };
    }
    return { ok: true };
}
