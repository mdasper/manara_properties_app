import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Wrench } from 'lucide-react-native';
import { colors, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { useOperationsStore } from '../../store/useOperationsStore';
import { formatDate } from '../../utils/format';
import { FadeInStagger, PressableScale } from '../../components/motion';
import { AppText, Button, Card, EmptyState, FilterChipRow, ListRowSkeleton, StatusChip, } from '../../components/ui';
export function TenantMaintenanceView() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { maintenance, loading, fetchOperations } = useOperationsStore();
    const [filter, setFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    const tenantId = user?.tenantId ?? 'ten-sbi';
    useEffect(() => {
        if (maintenance.length === 0)
            void fetchOperations();
    }, [fetchOperations, maintenance.length]);
    const myRequests = maintenance.filter((m) => (m.tenantId === tenantId || !m.tenantId) && (filter === 'all' || m.status === filter));
    const renderItem = ({ item, index }) => (<FadeInStagger index={index}>
      <PressableScale onPress={() => router.push(`/(tenant)/maintenance/${item.id}`)}>
        <Card>
          <View style={styles.rowBetween}>
            <AppText variant="heading" style={{ flex: 1 }} numberOfLines={1}>{item.title}</AppText>
            <StatusChip status={item.status}/>
          </View>
          <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 4 }}>
            {item.category} · {item.priority.toUpperCase()}
          </AppText>
          <AppText variant="small" color={colors.textMuted} style={{ marginTop: 4 }}>
            Submitted {formatDate(item.createdAt)}
          </AppText>
        </Card>
      </PressableScale>
    </FadeInStagger>);
    return (<View style={styles.root}>
      <View style={styles.controls}>
        <Button title="+ New Request" onPress={() => router.push('/(tenant)/maintenance-new')} style={{ minHeight: 54 }}/>
        <FilterChipRow options={[
            { key: 'all', label: t('common.all') },
            { key: 'open', label: 'Open' },
            { key: 'in-progress', label: 'In Progress' },
            { key: 'done', label: 'Done' },
        ]} selectedKey={filter} onSelect={(k) => setFilter(k)}/>
      </View>

      {loading && maintenance.length === 0 ? (<View style={styles.listPad}><ListRowSkeleton /><ListRowSkeleton /></View>) : (<FlatList data={myRequests} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
                    setRefreshing(true);
                    await fetchOperations();
                    setRefreshing(false);
                }} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title="All good here!" subtitle="Need a repair? Raise a quick request and we will take care of it." icon={<Wrench size={32} color={colors.primary}/>} ctaLabel="+ New Request" onCtaPress={() => router.push('/(tenant)/maintenance-new')}/>}/>)}
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    controls: { paddingHorizontal: spacing.md, gap: spacing.sm, paddingBottom: spacing.xs },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 100 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.xs },
});
