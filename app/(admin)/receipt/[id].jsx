import React, { useEffect } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Building2, Download, Share2 } from 'lucide-react-native';
import { colors, radius, spacing, springs } from '../../../src/theme';
import { usePaymentStore } from '../../../src/store/usePaymentStore';
import { formatINR } from '../../../src/utils/format';
import { AppText, Button, Card, Divider, EmptyState, ScreenHeader, } from '../../../src/components/ui';
export default function ReceiptScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { payments } = usePaymentStore();
    const payment = payments.find((p) => p.id === id);
    const stampScale = useSharedValue(0.4);
    useEffect(() => {
        stampScale.value = withSpring(1, springs.bouncy);
    }, [stampScale]);
    const stampStyle = useAnimatedStyle(() => ({
        transform: [{ scale: stampScale.value }, { rotate: '-8deg' }],
    }));
    if (!payment) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    const receiptNo = `RE-2026-${payment.id.slice(-4).toUpperCase()}`;
    const handleDownloadPdf = async () => {
        const html = `
      <html>
        <body style="font-family: sans-serif; padding: 32px;">
          <h1 style="color:#1E3A8A;">RentEase · MANARA</h1>
          <h3>Rent Receipt #${receiptNo}</h3>
          <hr/>
          <p><strong>Tenant:</strong> ${payment.tenantName}</p>
          <p><strong>Unit:</strong> ${payment.unitNumber}</p>
          <p><strong>Amount:</strong> ${formatINR(payment.amount)}</p>
          <p><strong>Date:</strong> ${payment.paidDate ?? payment.dueDate}</p>
          <p><strong>Mode:</strong> ${payment.mode ?? 'UPI'}</p>
          <p style="color:#16A34A; font-weight:bold; font-size:20px;">STATUS: PAID</p>
        </body>
      </html>
    `;
        const { uri } = await Print.printToFileAsync({ html });
        if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(uri);
        }
    };
    const handleShareWhatsApp = () => {
        const msg = `RentEase Receipt ${receiptNo}%0ATenant: ${payment.tenantName}%0AUnit: ${payment.unitNumber}%0AAmount: ${formatINR(payment.amount)}%0AStatus: PAID`;
        void Linking.openURL(`https://wa.me/?text=${msg}`);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('admin.receipt')} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.receiptCard}>
          <View pointerEvents="none" style={styles.watermarkWrap}>
            <AppText style={styles.watermarkText}>M</AppText>
          </View>
          <View style={styles.top}>
            <View style={styles.logo}>
              <Building2 size={22} color="#fff"/>
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="heading">RentEase · MANARA</AppText>
              <AppText variant="caption" color={colors.textSecondary}>{receiptNo}</AppText>
            </View>
            <Animated.View style={[styles.stamp, stampStyle]}>
              <AppText variant="caption" weight="bold" color={colors.success}>
                PAID
              </AppText>
            </Animated.View>
          </View>

          <Divider />

          <View style={{ gap: spacing.xs }}>
            <View style={styles.kv}>
              <AppText variant="small" color={colors.textSecondary}>Tenant</AppText>
              <AppText variant="body" weight="semibold">{payment.tenantName}</AppText>
            </View>
            <View style={styles.kv}>
              <AppText variant="small" color={colors.textSecondary}>Unit</AppText>
              <AppText variant="body" weight="semibold">Unit {payment.unitNumber}</AppText>
            </View>
            <View style={styles.kv}>
              <AppText variant="small" color={colors.textSecondary}>Amount</AppText>
              <AppText variant="title" color={colors.success}>{formatINR(payment.amount)}</AppText>
            </View>
            <View style={styles.kv}>
              <AppText variant="small" color={colors.textSecondary}>Date</AppText>
              <AppText variant="body" weight="semibold">{payment.paidDate ?? payment.dueDate}</AppText>
            </View>
            <View style={styles.kv}>
              <AppText variant="small" color={colors.textSecondary}>Mode</AppText>
              <AppText variant="body" weight="semibold">{payment.mode ?? 'UPI'}</AppText>
            </View>
          </View>
        </Card>

        <Button title={t('admin.downloadPdf')} leftIcon={<Download size={18} color="#fff"/>} onPress={() => void handleDownloadPdf()}/>
        <Button title={t('admin.shareWhatsApp')} variant="success" leftIcon={<Share2 size={18} color="#fff"/>} onPress={handleShareWhatsApp}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md },
    receiptCard: { padding: spacing.lg, position: 'relative', overflow: 'hidden' },
    watermarkWrap: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: 0.045,
    },
    watermarkText: {
        fontSize: 180,
        fontWeight: '900',
        color: colors.primary,
        transform: [{ rotate: '-18deg' }],
    },
    top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    logo: {
        width: 42,
        height: 42,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stamp: {
        borderWidth: 2,
        borderColor: colors.success,
        backgroundColor: colors.successTint,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: radius.sm,
    },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
