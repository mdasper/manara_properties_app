import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as DocumentPicker from 'expo-document-picker';
import { FileText, RefreshCw, Upload } from 'lucide-react-native';
import { colors, radius, spacing } from '../../../src/theme';
import { useOperationsStore } from '../../../src/store/useOperationsStore';
import { useTenantStore } from '../../../src/store/useTenantStore';
import { formatDate, formatINR } from '../../../src/utils/format';
import { AnimatedCheckmark, CountUp, usePressHaptics } from '../../../src/components/motion';
import { AppText, BottomSheet, Button, Card, DatePickerField, EmptyState, Input, ScreenHeader, StatusChip, Toast, } from '../../../src/components/ui';
export default function AgreementDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { agreements, renewAgreement } = useOperationsStore();
    const { tenants } = useTenantStore();
    const { triggerSuccess } = usePressHaptics();
    const agreement = agreements.find((a) => a.id === id);
    const tenant = tenants.find((ten) => ten.id === agreement?.tenantId);
    const [pdfName, setPdfName] = useState(null);
    const [renewOpen, setRenewOpen] = useState(false);
    const [newStart, setNewStart] = useState('2027-01-01');
    const [newEnd, setNewEnd] = useState('2027-12-31');
    const [newRent, setNewRent] = useState(String(agreement?.monthlyRent ?? 25000));
    const [renewed, setRenewed] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    if (!agreement) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    const handlePickPdf = async () => {
        const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
        if (!res.canceled && res.assets[0]) {
            setPdfName(res.assets[0].name);
            triggerSuccess();
        }
    };
    const handleRenew = async () => {
        await renewAgreement(agreement.id, {
            startDate: newStart,
            endDate: newEnd,
            monthlyRent: Number(newRent) || agreement.monthlyRent,
        });
        setRenewOpen(false);
        setRenewed(true);
        triggerSuccess();
        setToastOpen(true);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message="Agreement renewed successfully!" type="success" onHide={() => setToastOpen(false)}/>

      <ScreenHeader title={t('admin.agreement')} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ gap: spacing.xs }}>
          <View style={styles.kv}>
            <AppText variant="heading">{tenant?.name ?? agreement.tenantId}</AppText>
            <StatusChip status={agreement.status}/>
          </View>
          <AppText variant="small" color={colors.textSecondary}>
            Unit {agreement.unitNumber} · {formatDate(agreement.startDate)} → {formatDate(agreement.endDate)}
          </AppText>
          <AppText variant="title" color={colors.success} style={{ marginTop: 4 }}>
            {formatINR(agreement.monthlyRent)} / mo
          </AppText>
        </Card>

        <Card style={{ gap: spacing.xs }}>
          <AppText variant="heading">Standard Terms</AppText>
          <AppText variant="small" color={colors.textSecondary}>• Rent due on {agreement.rentDueDay}th of every month</AppText>
          <AppText variant="small" color={colors.textSecondary}>• 2 months security deposit held</AppText>
          <AppText variant="small" color={colors.textSecondary}>• 60 days prior notice for termination</AppText>
        </Card>

        <Card style={{ gap: spacing.sm }}>
          <View style={styles.kv}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <FileText size={20} color={colors.primary}/>
              <AppText variant="body" weight="semibold">
                {pdfName ?? 'Lease_Agreement_2026.pdf'}
              </AppText>
            </View>
          </View>
          <Button title="Upload PDF" variant="outline" leftIcon={<Upload size={16} color={colors.textPrimary}/>} onPress={() => void handlePickPdf()}/>
        </Card>

        {renewed ? (<View style={{ alignItems: 'center' }}><AnimatedCheckmark size={48}/></View>) : null}

        <Button title="Renew Agreement" leftIcon={<RefreshCw size={18} color="#fff"/>} onPress={() => setRenewOpen(true)}/>
      </ScrollView>

      <BottomSheet visible={renewOpen} onClose={() => setRenewOpen(false)}>
        <AppText variant="heading" style={{ marginBottom: spacing.sm }}>Renew Agreement</AppText>
        <View style={styles.compareRow}>
          <View style={styles.compareCard}>
            <AppText variant="caption" color={colors.textMuted}>CURRENT</AppText>
            <AppText variant="body" weight="bold">{formatINR(agreement.monthlyRent)}/mo</AppText>
            <AppText variant="caption" color={colors.textSecondary}>{formatDate(agreement.endDate)}</AppText>
          </View>
          <View style={[styles.compareCard, styles.compareCardNew]}>
            <AppText variant="caption" color={colors.primary}>NEW</AppText>
            <CountUp value={Number(newRent) || agreement.monthlyRent} prefix="₹" suffix="/mo" style={{ fontSize: 16, fontWeight: '700', color: colors.success }}/>
            <AppText variant="caption" color={colors.textSecondary}>{formatDate(newEnd)}</AppText>
          </View>
        </View>
        <DatePickerField label="New Start Date" value={newStart} onChange={setNewStart}/>
        <DatePickerField label="New End Date" value={newEnd} onChange={setNewEnd}/>
        <Input label={t('admin.monthlyRent')} value={newRent} onChangeText={setNewRent} keyboardType="numeric"/>
        <Button title={t('common.confirm')} variant="success" onPress={() => void handleRenew()}/>
      </BottomSheet>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    compareRow: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.sm },
    compareCard: {
        flex: 1,
        padding: spacing.sm,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceMuted,
        gap: 2,
    },
    compareCardNew: {
        backgroundColor: colors.primaryTint,
        borderWidth: 1,
        borderColor: colors.primary,
    },
});
