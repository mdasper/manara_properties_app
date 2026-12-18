import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { ChevronDown, ChevronUp, Download } from 'lucide-react-native';
import { colors, radius, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useOperationsStore } from '../../src/store/useOperationsStore';
import { formatDate, formatINR } from '../../src/utils/format';
import { PressableScale } from '../../src/components/motion';
import { AppText, Banner, Button, Card, ScreenHeader, StatusChip, } from '../../src/components/ui';
export default function TenantMyAgreementScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { agreements } = useOperationsStore();
    const [termsOpen, setTermsOpen] = useState(false);
    const agreement = agreements.find((a) => a.tenantId === (user?.tenantId ?? 'ten-sbi')) ?? agreements[0];
    const handleDownload = async () => {
        const html = `<html><body style="font-family:sans-serif;padding:24px;"><h2>MANARA Lease Agreement</h2><p>Unit: ${agreement?.unitNumber ?? 'G01'}</p><p>Rent: ${formatINR(agreement?.monthlyRent ?? 37400)}/mo</p></body></html>`;
        const { uri } = await Print.printToFileAsync({ html });
        if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(uri);
        }
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="My Agreement" onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        {agreement?.status === 'expiring' ? (<Banner message="Your lease agreement expires within 60 days. Contact your manager to renew." variant="warning"/>) : null}

        <Card style={{ gap: spacing.xs }}>
          <View style={styles.kv}>
            <AppText variant="heading">Unit {agreement?.unitNumber ?? 'G01'}</AppText>
            <StatusChip status={agreement?.status ?? 'active'}/>
          </View>
          <AppText variant="body" color={colors.textSecondary}>
            {formatDate(agreement?.startDate ?? '2026-01-01')} → {formatDate(agreement?.endDate ?? '2027-12-31')}
          </AppText>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: '65%' }]}/>
          </View>
          <View style={styles.kv}>
            <AppText variant="body" color={colors.textSecondary}>{t('tenant.monthlyRent')}</AppText>
            <AppText variant="heading" color={colors.success}>{formatINR(agreement?.monthlyRent ?? 37400)}</AppText>
          </View>
        </Card>

        <Card>
          <PressableScale onPress={() => setTermsOpen((o) => !o)} style={styles.kv}>
            <AppText variant="heading">Terms Summary</AppText>
            {termsOpen ? <ChevronUp size={20} color={colors.textSecondary}/> : <ChevronDown size={20} color={colors.textSecondary}/>}
          </PressableScale>
          {termsOpen ? (<View style={{ marginTop: spacing.sm, gap: 6 }}>
              <AppText variant="body" color={colors.textSecondary}>• Rent due on 5th of every month</AppText>
              <AppText variant="body" color={colors.textSecondary}>• 2 months security deposit</AppText>
            </View>) : null}
        </Card>

        <Button title="Download Agreement PDF" leftIcon={<Download size={18} color="#fff"/>} onPress={() => void handleDownload()} style={{ minHeight: 54 }}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    barTrack: { height: 8, borderRadius: radius.full, backgroundColor: colors.surfaceMuted, overflow: 'hidden', marginVertical: 6 },
    barFill: { height: 8, backgroundColor: colors.primary, borderRadius: radius.full },
});
