import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react-native';
import { colors, radius, shadows, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { useOperationsStore } from '../../store/useOperationsStore';
import { usePropertyStore } from '../../store/usePropertyStore';
import { formatDate, formatINR } from '../../utils/format';
import { FadeInStagger, PressableScale } from '../../components/motion';
import { AppText, Card, EmptyState, FilterChipRow, ListRowSkeleton, StatusChip, } from '../../components/ui';
export function ManagerMaintenanceView() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { maintenance, loading, fetchOperations } = useOperationsStore();
    const { properties } = usePropertyStore();
    const [filter, setFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    useEffect(() => {
        if (maintenance.length === 0)
            void fetchOperations();
    }, [fetchOperations, maintenance.length]);
    const filtered = maintenance.filter((m) => assignedIds.includes(m.propertyId) && (filter === 'all' || m.status === filter));
    const renderItem = ({ item, index }) => {
        const prop = properties.find((p) => p.id === item.propertyId);
        return (<FadeInStagger index={index}>
        <PressableScale onPress={() => router.push(`/(manager)/maintenance/${item.id}`)}>
          <Card>
            <View style={styles.topRow}>
              <AppText variant="heading" style={{ flex: 1 }} numberOfLines={1}>{item.title}</AppText>
              <StatusChip status={item.status}/>
            </View>
            <AppText variant="small" color={colors.textSecondary}>
              {prop?.name ?? 'MANARA'} · Unit {item.unitNumber}
            </AppText>
            <View style={styles.footer}>
              <AppText variant="caption" color={colors.textMuted}>
                {item.priority.toUpperCase()} · {formatDate(item.createdAt)}
              </AppText>
              <AppText variant="body" weight="bold" color={colors.primary}>{formatINR(item.cost)}</AppText>
            </View>
          </Card>
        </PressableScale>
      </FadeInStagger>);
    };
    return (<View style={styles.root}>
      <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.xs }}>
        <FilterChipRow options={[
            { key: 'all', label: t('common.all') },
            { key: 'open', label: 'Open' },
            { key: 'in-progress', label: 'In Progress' },
            { key: 'done', label: 'Done' },
        ]} selectedKey={filter} onSelect={(k) => setFilter(k)}/>
      </View>

      {loading && maintenance.length === 0 ? (<View style={styles.listPad}><ListRowSkeleton /><ListRowSkeleton /></View>) : (<FlatList data={filtered} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
                    setRefreshing(true);
                    await fetchOperations();
                    setRefreshing(false);
                }} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}

      <PressableScale style={styles.fab} onPress={() => router.push('/(manager)/maintenance-form')}>
        <Plus size={24} color="#fff"/>
      </PressableScale>
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 100 },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.xs },
    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
    fab: {
        position: 'absolute',
        right: spacing.md,
        bottom: spacing.md,
        width: 52,
        height: 52,
        borderRadius: radius.full,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.lg,
    },
});
