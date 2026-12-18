import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Bell, ChevronRight, HelpCircle, Lock, LogOut, Pencil, Phone } from 'lucide-react-native';
import { colors, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { useTenantStore } from '../../store/useTenantStore';
import { formatINR } from '../../utils/format';
import { AppText, Avatar, Button, Card, Dialog, Divider, IconButton, ListItem, StatusChip, } from '../../components/ui';
export function TenantProfileView() {
    const { t } = useTranslation();
    const router = useRouter();
    const { user, logout } = useAppStore();
    const { tenants } = useTenantStore();
    const [logoutOpen, setLogoutOpen] = useState(false);
    const tenant = tenants.find((ten) => ten.id === (user?.tenantId ?? 'ten-sbi')) ?? tenants[0];
    return (<ScrollView contentContainerStyle={styles.scroll}>
      <Card style={styles.hero}>
        <Avatar name={tenant?.name ?? user?.name ?? 'Tenant'} size={72}/>
        <AppText variant="title" style={{ marginTop: 8 }}>
          {tenant?.name ?? user?.name}
        </AppText>
        <View style={{ marginTop: 4 }}>
          <StatusChip status="active" label="Tenant"/>
        </View>
      </Card>

      <Card style={{ gap: spacing.xs }}>
        <View style={styles.kv}>
          <View>
            <AppText variant="caption" color={colors.textMuted}>Phone (Editable)</AppText>
            <AppText variant="body" weight="semibold">{tenant?.phone ?? '—'}</AppText>
          </View>
          <IconButton icon={<Pencil size={16} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => router.push('/(tenant)/edit-contact')}/>
        </View>
        <Divider />
        <View style={styles.kv}>
          <View>
            <AppText variant="caption" color={colors.textMuted}>{t('admin.emergencyContact')}</AppText>
            <AppText variant="body" weight="semibold">{tenant?.emergencyContactPhone ?? 'On file'}</AppText>
          </View>
          <IconButton icon={<Pencil size={16} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => router.push('/(tenant)/edit-contact')}/>
        </View>
        <Divider />
        <View style={styles.kv}>
          <View>
            <AppText variant="caption" color={colors.textMuted}>{t('auth.email')}</AppText>
            <AppText variant="body">{tenant?.email ?? user?.email}</AppText>
          </View>
          <Lock size={16} color={colors.textMuted}/>
        </View>
        <Divider />
        <View style={styles.kv}>
          <View>
            <AppText variant="caption" color={colors.textMuted}>Property & Deposit</AppText>
            <AppText variant="body">
              {tenant?.propertyName ?? 'MANARA HOMES'} · {formatINR(tenant?.deposit ?? 74800)}
            </AppText>
          </View>
          <Lock size={16} color={colors.textMuted}/>
        </View>
      </Card>

      <Card padded={false}>
        <ListItem title="Contact & Emergency" left={<Phone size={20} color={colors.primary}/>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(tenant)/contact')}/>
        <Divider style={{ marginVertical: 0 }}/>
        <ListItem title="Notifications" left={<Bell size={20} color={colors.primary}/>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(tenant)/notifications')}/>
        <Divider style={{ marginVertical: 0 }}/>
        <ListItem title="Settings & Help" left={<HelpCircle size={20} color={colors.primary}/>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(tenant)/settings')}/>
      </Card>

      <Button title={t('auth.signOut')} variant="danger" leftIcon={<LogOut size={18} color="#fff"/>} onPress={() => setLogoutOpen(true)} style={{ minHeight: 54 }}/>

      <Dialog visible={logoutOpen} title={t('common.logoutTitle')} message={t('common.logoutConfirm')} destructive confirmLabel={t('auth.signOut')} cancelLabel={t('common.cancel')} onCancel={() => setLogoutOpen(false)} onConfirm={() => {
            setLogoutOpen(false);
            logout();
            router.replace('/(auth)/login');
        }}/>
    </ScrollView>);
}
const styles = StyleSheet.create({
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 110 },
    hero: { alignItems: 'center', padding: spacing.lg },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
