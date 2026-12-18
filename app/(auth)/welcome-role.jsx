import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useAppStore } from '../../src/store/useAppStore';
import { durations, spacing } from '../../src/theme';
import { AppText, Avatar, StatusChip } from '../../src/components/ui';
export default function RoleEntranceScreen() {
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    useEffect(() => {
        const timer = setTimeout(() => {
            if (user?.role === 'admin')
                router.replace('/(admin)');
            else if (user?.role === 'manager')
                router.replace('/(manager)');
            else if (user?.role === 'tenant')
                router.replace('/(tenant)');
            else
                router.replace('/(auth)/login');
        }, 1200);
        return () => clearTimeout(timer);
    }, [router, user]);
    return (<View style={styles.root}>
      <LinearGradient colors={['#070B16', '#1E3A8A']} style={StyleSheet.absoluteFill}/>
      <Animated.View entering={ZoomIn.duration(durations.standard)} style={styles.ring}>
        <Avatar name={user?.name ?? 'User'} size={84}/>
      </Animated.View>
      <Animated.View entering={FadeIn.duration(durations.standard).delay(200)} style={styles.textWrap}>
        <AppText variant="title" color="#FFFFFF" style={{ textAlign: 'center' }}>
          Welcome back, {user?.name ?? 'User'}
        </AppText>
        <View style={{ marginTop: spacing.sm }}>
          <StatusChip status="active" label={(user?.role ?? 'admin').toUpperCase()}/>
        </View>
      </Animated.View>
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
    ring: {
        padding: 5,
        borderRadius: 52,
        borderWidth: 3,
        borderColor: '#E6C068',
    },
    textWrap: { alignItems: 'center', marginTop: spacing.lg },
});
