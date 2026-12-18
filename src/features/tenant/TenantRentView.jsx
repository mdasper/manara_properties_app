import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react-native';
import { colors, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { usePaymentStore } from '../../store/usePaymentStore';
import { formatINR } from '../../utils/format';
import { FadeInStagger, PressableScale } from '../../components/motion';
import { AppText, Button, Card, EmptyState, FilterChipRow, IconButton, ListRowSkeleton, SectionHeader, StatusChip, } from '../../components/ui';
export function TenantRentView() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { payments, loading, fetchPayments } = usePaymentStore();
    const [year, setYear] = useState('2026');
    const [refreshing, setRefreshing] = useState(false);
    const tenantId = user?.tenantId ?? 'ten-sbi';
    useEffect(() => {
        if (payments.length === 0)
            void fetchPayments();
    }, [fetchPayments, payments.length]);
    const myPayments = payments.filter((p) => p.tenantId === tenantId && p.month.startsWith(year));
    const upcoming = myPayments.filter((p) => p.status !== 'paid');
    const history = myPayments.filter((p) => p.status === 'paid');
    const renderItem = ({ item, index }) => (<FadeInStagger index={index}>
      <PressableScale onPress={() => router.push(`/(tenant)/receipt/${item.id}`)}>
        <Card>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <AppText variant="heading">{formatINR(item.amount)}</AppText>
              <AppText variant="body" color={colors.textSecondary}>
                {item.month} · {item.mode ?? 'UPI'}
              </AppText>
            </View>
            <StatusChip status={item.status} label={t(`common.${item.status}`)}/>
            <IconButton icon={<FileText size={18} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => router.push(`/(tenant)/receipt/${item.id}`)}/>
          </View>
        </Card>
      </PressableScale>
    </FadeInStagger>);
    return (<View style={styles.root}>
      <View style={styles.controls}>
        <FilterChipRow options={[
            { key: '2026', label: '2026' },
            { key: '2025', label: '2025' },
        ]} selectedKey={year} onSelect={setYear}/>

        {upcoming.length > 0 ? (<Card style={styles.dueCard}>
            <SectionHeader title="Upcoming Dues"/>
            <AppText variant="body" weight="bold" color={colors.warning}>
              {formatINR(upcoming[0].amount)} due on {upcoming[0].dueDate}
            </AppText>
            <Button title={t('tenant.payRent')} onPress={() => router.push('/(tenant)/pay-rent')} style={{ minHeight: 52, marginTop: spacing.sm }}/>
          </Card>) : null}
      </View>

      {loading && payments.length === 0 ? (<View style={styles.listPad}><ListRowSkeleton /><ListRowSkeleton /></View>) : (<FlatList data={history} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
                    setRefreshing(true);
                    await fetchPayments();
                    setRefreshing(false);
                }} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    controls: { paddingHorizontal: spacing.md, gap: spacing.sm },
    dueCard: { backgroundColor: colors.warningTint, borderColor: colors.warning },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 100 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
