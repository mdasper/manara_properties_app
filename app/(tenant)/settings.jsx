import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp, LogOut } from 'lucide-react-native';
import { colors, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { PressableScale } from '../../src/components/motion';
import { AppText, BottomSheet, Button, Card, Dialog, Input, PasswordInput, ScreenHeader, SectionHeader, Toast, Toggle, } from '../../src/components/ui';
const FAQS = [
    { id: '1', q: 'How do I pay rent?', a: 'Go to Home -> Pay Rent, choose GPay/PhonePe/Paytm and confirm.' },
    { id: '2', q: 'How do I download receipts?', a: 'Open Rent tab, tap any paid month, and tap Download PDF.' },
];
export default function TenantSettingsScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { language, toggleLanguage, logout } = useAppStore();
    const [rentAlerts, setRentAlerts] = useState(true);
    const [openFaq, setOpenFaq] = useState('1');
    const [pwOpen, setPwOpen] = useState(false);
    const [reportOpen, setReportOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message="Submitted!" type="success" onHide={() => setToastOpen(false)}/>
      <ScreenHeader title="Settings & Help" onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ gap: spacing.sm }}>
          <View style={styles.kv}>
            <AppText variant="body" weight="semibold">{t('common.language')} (தமிழ்)</AppText>
            <Toggle value={language === 'ta'} onValueChange={toggleLanguage}/>
          </View>
          <View style={styles.kv}>
            <AppText variant="body" weight="semibold">Rent Due Alerts</AppText>
            <Toggle value={rentAlerts} onValueChange={setRentAlerts}/>
          </View>
          <Button title="Change Password" variant="outline" onPress={() => setPwOpen(true)} style={{ minHeight: 52 }}/>
        </Card>

        <Card style={{ gap: spacing.xs }}>
          <SectionHeader title="Frequently Asked Questions"/>
          {FAQS.map((f) => {
            const open = openFaq === f.id;
            return (<PressableScale key={f.id} onPress={() => setOpenFaq(open ? null : f.id)} style={styles.faqRow}>
                <View style={styles.kv}>
                  <AppText variant="body" weight="semibold" style={{ flex: 1 }}>{f.q}</AppText>
                  {open ? <ChevronUp size={18} color={colors.textSecondary}/> : <ChevronDown size={18} color={colors.textSecondary}/>}
                </View>
                {open ? <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 4 }}>{f.a}</AppText> : null}
              </PressableScale>);
        })}
        </Card>

        <Button title="Report a Problem" variant="secondary" onPress={() => setReportOpen(true)} style={{ minHeight: 52 }}/>
        <Button title={t('auth.signOut')} variant="danger" leftIcon={<LogOut size={18} color="#fff"/>} onPress={() => setLogoutOpen(true)} style={{ minHeight: 54 }}/>
      </ScrollView>

      <BottomSheet visible={pwOpen} onClose={() => setPwOpen(false)}>
        <AppText variant="heading" style={{ marginBottom: spacing.sm }}>Change Password</AppText>
        <PasswordInput label="New Password" placeholder="••••••••"/>
        <Button title={t('common.save')} onPress={() => { setPwOpen(false); setToastOpen(true); }}/>
      </BottomSheet>

      <BottomSheet visible={reportOpen} onClose={() => setReportOpen(false)}>
        <AppText variant="heading" style={{ marginBottom: spacing.sm }}>Report a Problem</AppText>
        <Input label="Describe issue" placeholder="Tell us what went wrong"/>
        <Button title="Send" onPress={() => { setReportOpen(false); setToastOpen(true); }}/>
      </BottomSheet>

      <Dialog visible={logoutOpen} title={t('common.logoutTitle')} message={t('common.logoutConfirm')} destructive confirmLabel={t('auth.signOut')} cancelLabel={t('common.cancel')} onCancel={() => setLogoutOpen(false)} onConfirm={() => {
            setLogoutOpen(false);
            logout();
            router.replace('/(auth)/login');
        }}/>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    faqRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
});
