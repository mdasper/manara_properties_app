import { Redirect, Stack } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { useTheme } from '../../src/theme';
export default function TenantLayout() {
    const user = useAppStore((s) => s.user);
    const { colors } = useTheme();
    if (!user)
        return <Redirect href="/(auth)/login"/>;
    if (user.role === 'admin')
        return <Redirect href="/(admin)"/>;
    if (user.role === 'manager')
        return <Redirect href="/(manager)"/>;
    return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}/>;
}
