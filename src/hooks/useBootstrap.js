import { useAppStore } from '../store/useAppStore';
export function resolveBootstrapRoute(params) {
    if (!params.hasSeenWelcome)
        return '/(auth)/welcome';
    if (params.role === 'admin')
        return '/(admin)';
    if (params.role === 'manager')
        return '/(manager)';
    if (params.role === 'tenant')
        return '/(tenant)';
    return '/(auth)/login';
}
export function useBootstrap() {
    const isHydrated = useAppStore((s) => s.isHydrated);
    const hasSeenWelcome = useAppStore((s) => s.hasSeenWelcome);
    const user = useAppStore((s) => s.user);
    const targetRoute = resolveBootstrapRoute({
        hasSeenWelcome,
        role: user?.role ?? null,
    });
    return {
        isReady: isHydrated,
        targetRoute,
    };
}
