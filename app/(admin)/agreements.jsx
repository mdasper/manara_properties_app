import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { colors, radius, spacing } from '../../src/theme';
import { useOperationsStore } from '../../src/store/useOperationsStore';
import { useTenantStore } from '../../src/store/useTenantStore';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { formatDate, formatINR } from '../../src/utils/format';
import { FadeInStagger, PressableScale } from '../../src/components/motion';
import { AppText, Card, EmptyState, ListRowSkeleton, ScreenHeader, StatusChip, } from '../../src/components/ui';
export default function AgreementsListScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { agreements, loading, error, fetchOperations } = useOperationsStore();
    const { tenants } = useTenantStore();
    const { properties } = usePropertyStore();
    const [refreshing, setRefreshing] = useState(false);
    useEffect(() => {
        if (agreements.length === 0) {
            void fetchOperations();
        }
    }, [agreements.length, fetchOperations]);
    const onRefresh = async () => {
        setRefreshing(true);
        await fetchOperations();
        setRefreshing(false);
    };
    const renderItem = ({ item, index }) => {
        const tenant = tenants.find((ten) => ten.id === item.tenantId);
        const prop = properties.find((p) => p.id === item.propertyId);
        const start = dayjs(item.startDate);
        const end = dayjs(item.endDate);
        const totalDays = Math.max(1, end.diff(start, 'day'));
        const elapsedDays = Math.max(0, Math.min(totalDays, dayjs().diff(start, 'day')));
        const progressPct = Math.round((elapsedDays / totalDays) * 100);
        const daysLeft = end.diff(dayjs(), 'day');
        const expiryTone = daysLeft <= 30
            ? { bg: colors.dangerTint, fg: colors.danger, label: daysLeft <= 0 ? 'Expired' : `${daysLeft}d left` }
            : daysLeft <= 60
                ? { bg: colors.warningTint, fg: colors.warning, label: `${daysLeft}d left` }
                : { bg: colors.successTint, fg: colors.success, label: `${daysLeft}d left` };
        return (<FadeInStagger index={index}>
        <PressableScale onPress={() => router.push(`/(admin)/agreement/${item.id}`)}>
          <Card>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <AppText variant="heading" numberOfLines={1}>
                  {tenant?.name ?? item.tenantId}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  {prop?.name ?? 'MANARA'} · Unit {item.unitNumber}
                </AppText>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={[styles.expiryChip, { backgroundColor: expiryTone.bg }]}>
                  <AppText variant="caption" weight="bold" color={expiryTone.fg}>
                    {expiryTone.label}
                  </AppText>
                </View>
                <StatusChip status={item.status}/>
              </View>
            </View>

            <View style={styles.datesRow}>
              <AppText variant="small" color={colors.textSecondary}>
                {formatDate(item.startDate)} → {formatDate(item.endDate)}
              </AppText>
              <AppText variant="small" weight="bold" color={colors.primary}>
                {formatINR(item.monthlyRent)}/mo
              </AppText>
            </View>

            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${progressPct}%` }]}/>
            </View>
          </Card>
        </PressableScale>
      </FadeInStagger>);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('nav.agreements')} onBack={() => router.back()}/>

      {error && agreements.length === 0 ? (<EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void fetchOperations()}/>) : loading && agreements.length === 0 ? (<View style={styles.listPad}>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </View>) : (<FlatList data={agreements} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 40 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.xs },
    datesRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
    barTrack: { height: 6, borderRadius: radius.full, backgroundColor: colors.surfaceMuted, marginTop: spacing.xs, overflow: 'hidden' },
    barFill: { height: 6, backgroundColor: colors.primary, borderRadius: radius.full },
    expiryChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
});
