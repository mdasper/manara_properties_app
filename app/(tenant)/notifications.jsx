import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { colors, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useApprovalStore } from '../../src/store/useApprovalStore';
import { Card, EmptyState, ListItem, ScreenHeader, SegmentedTabs, } from '../../src/components/ui';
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
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="Notifications" onBack={() => router.back()}/>

      <View style={{ paddingHorizontal: spacing.md }}>
        <SegmentedTabs tabs={[
            { key: 'all', label: 'All' },
            { key: 'rent', label: 'Rent' },
            { key: 'maintenance', label: 'Repairs' },
            { key: 'notices', label: 'Notices' },
        ]} activeKey={tab} onChange={setTab}/>
      </View>

      <FlatList data={filtered} keyExtractor={(item) => item.id} contentContainerStyle={{ padding: spacing.md, gap: spacing.xs }} renderItem={({ item }) => {
            const isRead = item.read || readIds.includes(item.id);
            return (<Card padded={false}>
              <ListItem title={item.title} subtitle={item.body} left={<Bell size={20} color={isRead ? colors.textMuted : colors.primary}/>} right={!isRead ? <View style={styles.dot}/> : undefined} onPress={() => setReadIds((p) => [...p, item.id])}/>
            </Card>);
        }} ListEmptyComponent={<EmptyState title="No notifications" subtitle="You are all caught up!"/>}/>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
});
