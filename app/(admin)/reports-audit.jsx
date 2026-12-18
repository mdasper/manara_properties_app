import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlashList } from '@shopify/flash-list';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Download } from 'lucide-react-native';
import { colors, radius, spacing } from '../../src/theme';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { useApprovalStore } from '../../src/store/useApprovalStore';
import { formatDate, formatINR } from '../../src/utils/format';
import { CountUp, PressableScale, ProgressRing } from '../../src/components/motion';
import { AppText, Avatar, Button, Card, EmptyState, ScreenHeader, SectionHeader, SegmentedTabs, } from '../../src/components/ui';
const MONTHLY_DATA = [
    { month: 'Jul', amount: 210000 },
    { month: 'Aug', amount: 225000 },
    { month: 'Sep', amount: 230000 },
    { month: 'Oct', amount: 246400 },
    { month: 'Nov', amount: 239400 },
    { month: 'Dec', amount: 246400 },
];
export default function ReportsAuditScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { properties } = usePropertyStore();
    const { auditLogs } = useApprovalStore();
    const [tab, setTab] = useState('reports');
    const [selectedBar, setSelectedBar] = useState('Dec');
    const totalUnits = properties.reduce((s, p) => s + p.totalUnits, 0) || 40;
    const occupiedUnits = properties.reduce((s, p) => s + p.occupiedUnits, 0) || 10;
    const occupancyPct = Math.round((occupiedUnits / totalUnits) * 100);
    const maxBar = Math.max(...MONTHLY_DATA.map((d) => d.amount));
    const handleExportPdf = async () => {
        const html = `
      <html>
        <body style="font-family:sans-serif;padding:24px;">
          <h1 style="color:#1E3A8A;">MANARA PROPERTIES · Monthly Report</h1>
          <p>Occupancy: ${occupiedUnits}/${totalUnits} Units (${occupancyPct}%)</p>
          <p>Total Portfolio Revenue: ₹2,46,400 / mo</p>
        </body>
      </html>
    `;
        const { uri } = await Print.printToFileAsync({ html });
        if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(uri);
        }
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('nav.reportsAudit')} onBack={() => router.back()}/>

      <View style={{ paddingHorizontal: spacing.md }}>
        <SegmentedTabs tabs={[
            { key: 'reports', label: 'Reports' },
            { key: 'audit', label: 'Audit Log' },
        ]} activeKey={tab} onChange={(k) => setTab(k)}/>
      </View>

      {tab === 'reports' ? (<ScrollView contentContainerStyle={styles.scroll}>
          {/* 1. Monthly Income Bar Chart */}
          <Card>
            <SectionHeader title="Monthly Income (₹)"/>
            <Svg width="100%" height={150} viewBox="0 0 300 150">
              {MONTHLY_DATA.map((d, idx) => {
                const barH = Math.round((d.amount / maxBar) * 100);
                const x = idx * 48 + 14;
                const y = 120 - barH;
                const active = selectedBar === d.month;
                return (<React.Fragment key={d.month}>
                    <Rect x={x} y={y} width={26} height={barH} rx={6} fill={active ? colors.primary : colors.primaryLight} onPress={() => setSelectedBar(d.month)}/>
                    <SvgText x={x + 13} y={138} fontSize="10" fill={colors.textSecondary} textAnchor="middle">
                      {d.month}
                    </SvgText>
                  </React.Fragment>);
            })}
            </Svg>
            {selectedBar ? (<AppText variant="small" weight="semibold" color={colors.primary} style={{ textAlign: 'center' }}>
                {selectedBar}: {formatINR(MONTHLY_DATA.find((m) => m.month === selectedBar)?.amount ?? 0)}
              </AppText>) : null}
          </Card>

          {/* 2. Property-wise Income */}
          <Card style={{ gap: spacing.sm }}>
            <SectionHeader title="Property-wise Income"/>
            {properties.map((p) => {
                const pct = Math.min(100, Math.round((p.monthlyRevenue / 100000) * 100));
                return (<View key={p.id} style={{ gap: 4 }}>
                  <View style={styles.kv}>
                    <AppText variant="small" weight="semibold">{p.name}</AppText>
                    <AppText variant="small" weight="bold" color={colors.success}>{formatINR(p.monthlyRevenue)}</AppText>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%` }]}/>
                  </View>
                </View>);
            })}
          </Card>

          {/* 3. Occupancy Donut */}
          <Card style={styles.donutCard}>
            <View style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
              <ProgressRing progress={occupancyPct / 100} size={96} strokeWidth={10} color={colors.primary}/>
              <View style={styles.donutCenter}>
                <CountUp value={occupancyPct} suffix="%" style={{ fontSize: 18, fontWeight: '800', color: colors.primary }}/>
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="heading">Portfolio Occupancy</AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {occupiedUnits} of {totalUnits} units occupied
              </AppText>
            </View>
          </Card>

          <Button title={t('admin.downloadPdf')} leftIcon={<Download size={18} color="#fff"/>} onPress={() => void handleExportPdf()}/>
        </ScrollView>) : (<View style={{ flex: 1, padding: spacing.md }}>
          {auditLogs.length === 0 ? (<EmptyState title={t('common.emptyTitle')}/>) : (<FlashList data={auditLogs} keyExtractor={(item) => item.id} renderItem={({ item }) => (<PressableScale style={{ marginBottom: spacing.xs }}>
                  <Card style={styles.auditRow}>
                    <Avatar name={item.actorName} size={40}/>
                    <View style={{ flex: 1 }}>
                      <AppText variant="small" weight="semibold">{item.action}</AppText>
                      <AppText variant="caption" color={colors.textSecondary}>{item.target}</AppText>
                      <AppText variant="caption" color={colors.textMuted}>{formatDate(item.timestamp, 'DD MMM YYYY · HH:mm')}</AppText>
                    </View>
                  </Card>
                </PressableScale>)}/>)}
        </View>)}
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    kv: { flexDirection: 'row', justifyContent: 'space-between' },
    barTrack: { height: 8, borderRadius: radius.full, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
    barFill: { height: 8, borderRadius: radius.full, backgroundColor: colors.primary },
    donutCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    donutCenter: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
    auditRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
