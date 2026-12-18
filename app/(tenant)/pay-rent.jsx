import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { colors, radius, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useTenantStore } from '../../src/store/useTenantStore';
import { usePaymentStore } from '../../src/store/usePaymentStore';
import { formatINR } from '../../src/utils/format';
import { AnimatedCheckmark, PressableScale, usePressHaptics } from '../../src/components/motion';
import { AppText, Button, Card, ScreenHeader, } from '../../src/components/ui';
const UPI_APPS = [
    { id: 'gpay', label: 'Google Pay (GPay)' },
    { id: 'phonepe', label: 'PhonePe' },
    { id: 'paytm', label: 'Paytm UPI' },
];
export default function TenantPayRentScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { tenants } = useTenantStore();
    const { addPayment } = usePaymentStore();
    const { triggerSuccess, triggerError } = usePressHaptics();
    const tenant = tenants.find((ten) => ten.id === (user?.tenantId ?? 'ten-sbi')) ?? tenants[0];
    const amount = tenant?.rent ?? 37400;
    const [selectedUpi, setSelectedUpi] = useState('gpay');
    const [stage, setStage] = useState('idle');
    const [createdPaymentId, setCreatedPaymentId] = useState(null);
    const handlePay = async () => {
        if (!tenant)
            return;
        setStage('processing');
        await new Promise((r) => setTimeout(r, 1200));
        const created = await addPayment({
            tenantId: tenant.id,
            tenantName: tenant.name,
            propertyId: tenant.propertyId,
            unitNumber: tenant.unitNumber,
            month: '2026-12',
            amount,
            dueDate: '2026-12-05',
            paidDate: '2026-12-15',
            status: 'paid',
            mode: 'UPI',
        });
        setCreatedPaymentId(created.id);
        triggerSuccess();
        setStage('success');
    };
    if (stage === 'processing') {
        return (<SafeAreaView style={styles.centerRoot}>
        <ActivityIndicator size="large" color={colors.primary}/>
        <AppText variant="title" style={{ marginTop: spacing.md }}>
          Processing Payment...
        </AppText>
        <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 4 }}>
          Connecting securely via {UPI_APPS.find((u) => u.id === selectedUpi)?.label}
        </AppText>
      </SafeAreaView>);
    }
    if (stage === 'success') {
        return (<SafeAreaView style={styles.centerRoot}>
        <AnimatedCheckmark size={76}/>
        <AppText variant="title" style={{ marginTop: spacing.md }}>
          Payment Successful!
        </AppText>
        <AppText variant="display" color={colors.success} style={{ marginTop: 6 }}>
          {formatINR(amount)}
        </AppText>
        <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 4 }}>
          TXN: RE{Date.now().toString().slice(-6)}
        </AppText>
        <View style={{ width: '100%', gap: spacing.sm, marginTop: spacing.xl }}>
          {createdPaymentId ? (<Button title="View Receipt" onPress={() => router.replace(`/(tenant)/receipt/${createdPaymentId}`)} style={{ minHeight: 54 }}/>) : null}
          <Button title="Back Home" variant="secondary" onPress={() => router.replace('/(tenant)')} style={{ minHeight: 54 }}/>
        </View>
      </SafeAreaView>);
    }
    if (stage === 'failed') {
        return (<SafeAreaView style={styles.centerRoot}>
        <AppText variant="title" color={colors.danger}>Payment Failed</AppText>
        <AppText variant="body" color={colors.textSecondary} style={{ marginVertical: spacing.sm, textAlign: 'center' }}>
          Unable to complete UPI transaction.
        </AppText>
        <Button title="Retry" onPress={() => setStage('idle')} style={{ minHeight: 54, width: '100%' }}/>
      </SafeAreaView>);
    }
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('tenant.payRent')} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ gap: 6 }}>
          <AppText variant="body" color={colors.textSecondary}>Amount Payable</AppText>
          <AppText variant="display" color={colors.primary}>{formatINR(amount)}</AppText>
          <AppText variant="small" color={colors.textMuted}>
            Due 05 Dec 2026 · No late fee applied
          </AppText>
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <AppText variant="heading">Select UPI App</AppText>
          {UPI_APPS.map((app) => {
            const active = selectedUpi === app.id;
            return (<PressableScale key={app.id} onPress={() => setSelectedUpi(app.id)} style={[styles.upiCard, active ? { borderColor: colors.primary, backgroundColor: colors.primaryTint } : {}]}>
                <AppText variant="body" weight="semibold" style={{ flex: 1 }}>
                  {app.label}
                </AppText>
                <View style={[styles.radio, active && styles.radioActive]}/>
              </PressableScale>);
        })}
        </Card>

        <Button title={`Pay ${formatINR(amount)}`} onPress={() => void handlePay()} style={{ minHeight: 56 }}/>
        <Button title="Simulate Failed Payment" variant="ghost" onPress={() => {
            triggerError();
            setStage('failed');
        }}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md },
    centerRoot: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
    upiCard: {
        minHeight: 56,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: colors.border,
    },
    radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.border },
    radioActive: { borderColor: colors.primary, backgroundColor: colors.primary },
});
