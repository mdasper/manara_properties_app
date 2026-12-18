import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { colors, spacing } from '../../../src/theme';
import { useTenantStore } from '../../../src/store/useTenantStore';
import { usePermissions } from '../../../src/hooks/usePermissions';
import { paymentRepository } from '../../../src/data/repositories';
import { formatINR } from '../../../src/utils/format';
import { AppText, Avatar, Card, EmptyState, ListItem, LockedAction, ScreenHeader, SectionHeader, StatusChip, } from '../../../src/components/ui';
export default function ManagerTenantProfileScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { tenants } = useTenantStore();
    const perms = usePermissions();
    const tenant = tenants.find((ten) => ten.id === id);
    const [payments, setPayments] = useState([]);
    useEffect(() => {
        if (id)
            void paymentRepository.getByTenant(id).then(setPayments);
    }, [id]);
    if (!tenant) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={tenant.name} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.hero}>
          <Avatar name={tenant.name} size={64}/>
          <AppText variant="title" style={{ marginTop: 8 }}>{tenant.name}</AppText>
          <AppText variant="small" color={colors.textSecondary}>
            {tenant.propertyName} · Unit {tenant.unitNumber}
          </AppText>
          <AppText variant="heading" color={colors.success} style={{ marginTop: 4 }}>
            {formatINR(tenant.rent)} / mo
          </AppText>
        </Card>

        <View style={styles.actionsRow}>
          <LockedAction permission={perms.addTenant} onAllowed={() => { }} onRequestApproval={() => router.push(`/(manager)/request-form?type=edit_rent&tenantId=${tenant.id}`)}>
            <View style={styles.actionBtn}>
              <AppText variant="small" weight="bold" color={colors.primary}>Request Edit</AppText>
            </View>
          </LockedAction>

          <LockedAction permission={perms.removeTenant} onAllowed={() => { }} onRequestApproval={() => router.push(`/(manager)/request-form?type=remove_tenant&tenantId=${tenant.id}`)}>
            <View style={[styles.actionBtn, { backgroundColor: colors.dangerTint }]}>
              <AppText variant="small" weight="bold" color={colors.danger}>Request Remove</AppText>
            </View>
          </LockedAction>
        </View>

        <Card>
          <SectionHeader title={t('admin.rentHistory')}/>
          {payments.map((p) => (<ListItem key={p.id} title={p.month} subtitle={formatINR(p.amount)} right={<StatusChip status={p.status} label={t(`common.${p.status}`)}/>}/>))}
        </Card>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    hero: { alignItems: 'center', padding: spacing.lg },
    actionsRow: { flexDirection: 'row', justifyContent: 'space-around', gap: spacing.sm },
    actionBtn: { backgroundColor: colors.primaryTint, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
});
