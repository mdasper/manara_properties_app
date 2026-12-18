import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CreditCard, Home, User, Wrench } from 'lucide-react-native';
import { colors, radius, shadows, spacing, useTheme } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { BottomNav, Dialog, } from '../../src/components/ui';
import { RoleHeader } from '../../src/components/ui/RoleHeader';
import { TenantHomeView } from '../../src/features/tenant/TenantHomeView';
import { TenantRentView } from '../../src/features/tenant/TenantRentView';
import { TenantMaintenanceView } from '../../src/features/tenant/TenantMaintenanceView';
import { TenantProfileView } from '../../src/features/tenant/TenantProfileView';
export default function TenantShellScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const logout = useAppStore((s) => s.logout);
    const [activeTab, setActiveTab] = useState('home');
    const [logoutOpen, setLogoutOpen] = useState(false);
    const handleLogout = () => {
        setLogoutOpen(false);
        logout();
        router.replace('/(auth)/login');
    };
    const { colors: themeColors } = useTheme();
    return (<SafeAreaView style={[styles.root, { backgroundColor: themeColors.background }]} edges={['top', 'bottom']}>
      {activeTab !== 'home' ? <RoleHeader minimal/> : null}

      <View style={{ flex: 1 }}>
        {activeTab === 'home' && <TenantHomeView />}
        {activeTab === 'rent' && <TenantRentView />}
        {activeTab === 'maintenance' && <TenantMaintenanceView />}
        {activeTab === 'profile' && <TenantProfileView />}
      </View>

      <View style={styles.navWrap}>
        <View style={styles.floatingNav}>
          <BottomNav activeKey={activeTab} onSelect={setActiveTab} items={[
            { key: 'home', label: t('nav.home'), icon: (a) => <Home size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'rent', label: t('nav.rent'), icon: (a) => <CreditCard size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'maintenance', label: t('nav.maintenance'), icon: (a) => <Wrench size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'profile', label: t('nav.profile'), icon: (a) => <User size={20} color={a ? colors.primary : colors.textSecondary}/> },
        ]}/>
        </View>
      </View>

      <Dialog visible={logoutOpen} title={t('common.logoutTitle')} message={t('common.logoutConfirm')} destructive confirmLabel={t('auth.signOut')} cancelLabel={t('common.cancel')} onCancel={() => setLogoutOpen(false)} onConfirm={handleLogout}/>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.md, paddingBottom: 100 },
    navWrap: { paddingHorizontal: spacing.md, paddingBottom: spacing.xs },
    floatingNav: { borderRadius: radius.lg, overflow: 'hidden', ...shadows.md },
});
