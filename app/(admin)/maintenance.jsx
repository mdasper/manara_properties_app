import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { AlertTriangle } from 'lucide-react-native';
import { colors, radius, spacing } from '../../src/theme';
import { useOperationsStore } from '../../src/store/useOperationsStore';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { formatDate, formatINR } from '../../src/utils/format';
import { FadeInStagger, PressableScale } from '../../src/components/motion';
import { AppText, Card, EmptyState, FilterChipRow, ListRowSkeleton, ScreenHeader, StatusChip, } from '../../src/components/ui';
export default function MaintenanceListScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { maintenance, loading, error, fetchOperations } = useOperationsStore();
    const { properties } = usePropertyStore();
    const [filter, setFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    useEffect(() => {
        if (maintenance.length === 0) {
            void fetchOperations();
        }
    }, [fetchOperations, maintenance.length]);
    const onRefresh = async () => {
        setRefreshing(true);
        await fetchOperations();
        setRefreshing(false);
    };
    const filtered = maintenance.filter((m) => filter === 'all' || m.status === filter);
    const renderItem = ({ item, index }) => {
        const prop = properties.find((p) => p.id === item.propertyId);
        const isUrgent = item.priority === 'emergency' || item.priority === 'high';
        return (<FadeInStagger index={index}>
        <PressableScale onPress={() => router.push(`/(admin)/maintenance/${item.id}`)}>
          <Card style={isUrgent ? styles.urgentCard : undefined}>
            <View style={styles.topRow}>
              <AppText variant="heading" style={{ flex: 1 }} numberOfLines={1}>
                {item.title}
              </AppText>
              {isUrgent ? (<View style={styles.urgentBadge}>
                  <AlertTriangle size={12} color={colors.danger}/>
                  <AppText variant="caption" weight="bold" color={colors.danger}>
                    {item.priority.toUpperCase()}
                  </AppText>
                </View>) : null}
              <StatusChip status={item.status}/>
            </View>
            <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
              {prop?.name ?? 'MANARA'} · Unit {item.unitNumber}
            </AppText>
            {item.photos?.length > 0 ? (<View style={styles.thumbRow}>
                {item.photos.slice(0, 3).map((uri, i) => (<Image key={`${item.id}-p-${i}`} source={{ uri }} style={styles.thumb} contentFit="cover"/>))}
              </View>) : null}
            <View style={styles.footer}>
              <AppText variant="caption" color={colors.textMuted}>
                {item.priority.toUpperCase()} · {formatDate(item.createdAt)}
              </AppText>
              <AppText variant="body" weight="bold" color={colors.primary}>
                {formatINR(item.cost)}
              </AppText>
            </View>
          </Card>
        </PressableScale>
      </FadeInStagger>);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('nav.maintenance')} onBack={() => router.back()}/>

      <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.xs }}>
        <FilterChipRow options={[
            { key: 'all', label: t('common.all') },
            { key: 'open', label: 'Open' },
            { key: 'in-progress', label: 'In Progress' },
            { key: 'done', label: 'Done' },
        ]} selectedKey={filter} onSelect={(k) => setFilter(k)}/>
      </View>

      {error && maintenance.length === 0 ? (<EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void fetchOperations()}/>) : loading && maintenance.length === 0 ? (<View style={styles.listPad}>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </View>) : (<FlatList data={filtered} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 40 },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.xs },
    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs },
    urgentCard: { borderLeftWidth: 3, borderLeftColor: colors.danger, backgroundColor: colors.dangerTint },
    urgentBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: radius.pill,
        backgroundColor: colors.surface,
    },
    thumbRow: { flexDirection: 'row', gap: 6, marginTop: spacing.xs },
    thumb: { width: 40, height: 40, borderRadius: radius.sm },
});
