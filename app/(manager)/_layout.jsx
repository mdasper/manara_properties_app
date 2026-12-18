import { Redirect, Stack } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { useTheme } from '../../src/theme';
export default function ManagerLayout() {
    const user = useAppStore((s) => s.user);
    const { colors } = useTheme();
    if (!user)
        return <Redirect href="/(auth)/login"/>;
    if (user.role === 'admin')
        return <Redirect href="/(admin)"/>;
    if (user.role === 'tenant')
        return <Redirect href="/(tenant)"/>;
    return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}/>;
}
