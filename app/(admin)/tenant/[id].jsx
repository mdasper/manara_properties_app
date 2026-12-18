import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { Edit3, Trash2 } from 'lucide-react-native';
import { colors, radius, spacing } from '../../../src/theme';
import { useTenantStore } from '../../../src/store/useTenantStore';
import { paymentRepository } from '../../../src/data/repositories';
import { formatINR } from '../../../src/utils/format';
import { AppText, Avatar, Card, Dialog, EmptyState, IconButton, ListItem, ScreenHeader, SectionHeader, StatusChip, } from '../../../src/components/ui';
export default function TenantProfileScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { tenants, deleteTenant } = useTenantStore();
    const tenant = tenants.find((ten) => ten.id === id);
    const [payments, setPayments] = useState([]);
    const [deleteOpen, setDeleteOpen] = useState(false);
    useEffect(() => {
        if (!id)
            return;
        void paymentRepository.getByTenant(id).then(setPayments);
    }, [id]);
    if (!tenant) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={tenant.name} onBack={() => router.back()} showLanguageToggle={false} rightSlot={<View style={{ flexDirection: 'row', gap: spacing.xs }}>
            <IconButton icon={<Edit3 size={18} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => router.push(`/(admin)/tenant-form?id=${tenant.id}`)}/>
            <IconButton icon={<Trash2 size={18} color={colors.danger}/>} backgroundColor={colors.dangerTint} onPress={() => setDeleteOpen(true)}/>
          </View>}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <LinearGradient colors={['#1E3A8A', '#2563EB']} style={styles.hero}>
          <Avatar name={tenant.name} uri={tenant.photoUrl} size={72} backgroundColor="rgba(255,255,255,0.9)"/>
          <AppText variant="title" color="#fff" style={{ marginTop: spacing.sm }}>
            {tenant.name}
          </AppText>
          <AppText variant="small" color="rgba(255,255,255,0.85)">
            {tenant.propertyName} · Unit {tenant.unitNumber}
          </AppText>
          <View style={{ marginTop: spacing.xs }}>
            <StatusChip status="paid" label={`${formatINR(tenant.rent)} / mo`}/>
          </View>
        </LinearGradient>

        <Card style={{ gap: spacing.xs }}>
          <View style={styles.kv}>
            <AppText variant="small" color={colors.textSecondary}>Phone</AppText>
            <AppText variant="body" weight="semibold">{tenant.phone}</AppText>
          </View>
          <View style={styles.kv}>
            <AppText variant="small" color={colors.textSecondary}>{t('auth.email')}</AppText>
            <AppText variant="body" weight="semibold">{tenant.email}</AppText>
          </View>
          <View style={styles.kv}>
            <AppText variant="small" color={colors.textSecondary}>{t('admin.deposit')}</AppText>
            <AppText variant="body" weight="semibold">{formatINR(tenant.deposit)}</AppText>
          </View>
          <View style={styles.kv}>
            <AppText variant="small" color={colors.textSecondary}>{t('admin.emergencyContact')}</AppText>
            <AppText variant="small" weight="semibold">
              {tenant.emergencyContactName ?? 'On file'}
            </AppText>
          </View>
        </Card>

        {/* Mini 6-month bar */}
        <Card>
          <SectionHeader title={t('admin.rentHistory')}/>
          <View style={styles.miniBar}>
            {payments.slice(0, 6).map((p) => (<View key={p.id} style={[
                styles.barSeg,
                {
                    backgroundColor: p.status === 'paid'
                        ? colors.success
                        : p.status === 'pending'
                            ? colors.warning
                            : colors.danger,
                },
            ]}/>))}
          </View>
          {payments.map((p) => (<ListItem key={p.id} title={p.month} subtitle={`${formatINR(p.amount)} · ${p.mode ?? 'Due'}`} right={<StatusChip status={p.status} label={t(`common.${p.status}`)}/>}/>))}
        </Card>
      </ScrollView>

      <Dialog visible={deleteOpen} title={t('admin.removeTenant')} message={`Remove ${tenant.name}?`} destructive confirmLabel={t('common.delete')} cancelLabel={t('common.cancel')} onCancel={() => setDeleteOpen(false)} onConfirm={() => {
            setDeleteOpen(false);
            void deleteTenant(tenant.id);
            router.back();
        }}/>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    hero: {
        borderRadius: radius.lg,
        padding: spacing.lg,
        alignItems: 'center',
    },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    miniBar: { flexDirection: 'row', gap: 6, marginBottom: spacing.sm },
    barSeg: { flex: 1, height: 8, borderRadius: 4 },
});
