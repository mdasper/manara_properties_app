import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Bell, LogOut } from 'lucide-react-native';
import { colors, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useApprovalStore } from '../../src/store/useApprovalStore';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { AppText, Avatar, BottomSheet, Button, Card, Chip, Dialog, ListItem, PasswordInput, ScreenHeader, SectionHeader, StatusChip, Toggle, } from '../../src/components/ui';
export default function ManagerNotificationsProfileScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { user, language, toggleLanguage, logout } = useAppStore();
    const { notifications } = useApprovalStore();
    const { properties } = usePropertyStore();
    const perms = usePermissions();
    const [readIds, setReadIds] = useState([]);
    const [pwOpen, setPwOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    const assignedProps = properties.filter((p) => assignedIds.includes(p.id));
    const permRows = [
        { label: 'Add Tenant', level: perms.addTenant },
        { label: 'Remove Tenant', level: perms.removeTenant },
        { label: 'Record Payment', level: perms.recordPayment },
        { label: 'Update Maintenance', level: perms.updateMaintenance },
    ];
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('nav.notificationsProfile')} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Profile Card */}
        <Card style={styles.profileCard}>
          <Avatar name={user?.name ?? 'Manager'} size={64}/>
          <AppText variant="title" style={{ marginTop: 8 }}>{user?.name}</AppText>
          <View style={{ marginTop: 4 }}>
            <StatusChip status="open" label="Manager"/>
          </View>
          <View style={styles.chipsRow}>
            {assignedProps.map((p) => (<Chip key={p.id} label={p.name} onPress={() => { }} style={{ paddingVertical: 3 }}/>))}
          </View>
        </Card>

        {/* Permissions */}
        <Card style={{ gap: spacing.xs }}>
          <SectionHeader title={t('admin.permissions')}/>
          {permRows.map((r) => (<View key={r.label} style={styles.kv}>
              <AppText variant="small">{r.label}</AppText>
              <StatusChip status={r.level === 'allowed' ? 'approved' : r.level === 'needsApproval' ? 'pending' : 'rejected'} label={r.level === 'allowed' ? 'Allowed' : r.level === 'needsApproval' ? 'Needs approval' : 'Not allowed'}/>
            </View>))}
        </Card>

        {/* Notifications */}
        <Card padded={false}>
          <View style={{ padding: spacing.md, paddingBottom: 0 }}>
            <SectionHeader title="Notifications" actionLabel="Mark all read" onActionPress={() => setReadIds(notifications.map((n) => n.id))}/>
          </View>
          {notifications.map((n) => {
            const isRead = n.read || readIds.includes(n.id);
            return (<ListItem key={n.id} title={n.title} subtitle={n.body} left={<Bell size={18} color={isRead ? colors.textMuted : colors.primary}/>} right={!isRead ? <View style={styles.unreadDot}/> : undefined} onPress={() => setReadIds((prev) => [...prev, n.id])}/>);
        })}
        </Card>

        {/* Settings */}
        <Card style={{ gap: spacing.sm }}>
          <View style={styles.kv}>
            <AppText variant="body" weight="semibold">{t('common.language')} (தமிழ்)</AppText>
            <Toggle value={language === 'ta'} onValueChange={toggleLanguage}/>
          </View>
          <Button title="Change Password" variant="outline" onPress={() => setPwOpen(true)}/>
          <Button title={t('auth.signOut')} variant="danger" leftIcon={<LogOut size={18} color="#fff"/>} onPress={() => setLogoutOpen(true)}/>
        </Card>
      </ScrollView>

      <BottomSheet visible={pwOpen} onClose={() => setPwOpen(false)}>
        <AppText variant="heading" style={{ marginBottom: spacing.sm }}>Change Password</AppText>
        <PasswordInput label="New Password" placeholder="••••••••"/>
        <Button title={t('common.save')} onPress={() => setPwOpen(false)}/>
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
    profileCard: { alignItems: 'center', padding: spacing.lg },
    chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
});
