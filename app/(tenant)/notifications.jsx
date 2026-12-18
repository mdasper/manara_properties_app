import React, { useMemo, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, CheckCheck } from 'lucide-react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { LinearTransition, runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import dayjs from 'dayjs';
import { colors, radius, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useApprovalStore } from '../../src/store/useApprovalStore';
import { AppText, Button, Card, EmptyState, ListItem, ScreenHeader, SegmentedTabs, } from '../../src/components/ui';

function SwipeNotificationRow({ item, isRead, onMarkRead }) {
    const translateX = useSharedValue(0);
    const pan = Gesture.Pan()
        .activeOffsetX([-14, 14])
        .failOffsetY([-10, 10])
        .onUpdate((e) => {
            if (isRead)
                return;
            translateX.value = Math.max(0, Math.min(100, e.translationX));
        })
        .onEnd(() => {
            if (!isRead && translateX.value >= 64) {
                runOnJS(onMarkRead)(item.id);
            }
            translateX.value = withSpring(0);
        });
    const rowStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));
    return (<Animated.View layout={LinearTransition.springify()}>
      <GestureDetector gesture={pan}>
        <Animated.View style={rowStyle}>
          <Card padded={false} style={!isRead ? styles.unreadCard : undefined}>
            <ListItem title={item.title} subtitle={item.body} left={<Bell size={20} color={isRead ? colors.textMuted : colors.primary}/>} right={!isRead ? <View style={styles.dot}/> : undefined} onPress={() => onMarkRead(item.id)}/>
          </Card>
        </Animated.View>
      </GestureDetector>
    </Animated.View>);
}
export default function TenantNotificationsScreen() {
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { notifications } = useApprovalStore();
    const [tab, setTab] = useState('all');
    const [readIds, setReadIds] = useState([]);
    const tenantOnly = notifications.filter((n) => n.tenantId === user?.tenantId ||
        n.role === 'tenant' ||
        (user?.name && (n.title?.includes(user.name) || n.body?.includes(user.name))));
    const filtered = tenantOnly.filter((n) => {
        if (tab === 'all')
            return true;
        return n.title.toLowerCase().includes(tab);
    });
    const sections = useMemo(() => {
        const today = dayjs().format('YYYY-MM-DD');
        const todayItems = filtered.filter((n) => dayjs(n.createdAt).format('YYYY-MM-DD') === today);
        const earlierItems = filtered.filter((n) => dayjs(n.createdAt).format('YYYY-MM-DD') !== today);
        const out = [];
        if (todayItems.length > 0)
            out.push({ title: 'Today', data: todayItems });
        if (earlierItems.length > 0)
            out.push({ title: 'Earlier', data: earlierItems });
        return out;
    }, [filtered]);
    const markRead = (id) => setReadIds((p) => (p.includes(id) ? p : [...p, id]));
    const markAllRead = () => setReadIds(filtered.map((n) => n.id));
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="Notifications" onBack={() => router.back()} rightSlot={filtered.length > 0 ? (<Button title="Mark all" variant="ghost" leftIcon={<CheckCheck size={16} color={colors.primary}/>} onPress={markAllRead} style={{ minHeight: 34, paddingHorizontal: 8 }}/>) : undefined}/>

      <View style={{ paddingHorizontal: spacing.md }}>
        <SegmentedTabs tabs={[
            { key: 'all', label: 'All' },
            { key: 'rent', label: 'Rent' },
            { key: 'maintenance', label: 'Repairs' },
            { key: 'notices', label: 'Notices' },
        ]} activeKey={tab} onChange={setTab}/>
      </View>

      <SectionList sections={sections} keyExtractor={(item) => item.id} contentContainerStyle={{ padding: spacing.md, gap: spacing.xs }} renderSectionHeader={({ section }) => (<AppText variant="caption" weight="semibold" color={colors.textMuted} style={styles.secHeader}>
            {section.title.toUpperCase()}
          </AppText>)} renderItem={({ item }) => (<SwipeNotificationRow item={item} isRead={item.read || readIds.includes(item.id)} onMarkRead={markRead}/>)} ListEmptyComponent={<EmptyState title="No notifications" subtitle="You are all caught up!"/>}/>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
    unreadCard: { backgroundColor: colors.primaryTint, borderColor: colors.primary, borderWidth: 1, borderRadius: radius.lg },
    secHeader: { marginTop: spacing.sm, marginBottom: 4, letterSpacing: 0.6 },
});
