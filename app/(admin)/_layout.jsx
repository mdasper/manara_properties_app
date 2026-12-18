import { Redirect, Stack } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { useTheme } from '../../src/theme';
export default function AdminLayout() {
    const user = useAppStore((s) => s.user);
    const { colors } = useTheme();
    if (!user)
        return <Redirect href="/(auth)/login"/>;
    if (user.role === 'manager')
        return <Redirect href="/(manager)"/>;
    if (user.role === 'tenant')
        return <Redirect href="/(tenant)"/>;
    return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}/>;
}
