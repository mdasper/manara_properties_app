import React, { useEffect, useState } from 'react';
import { FlatList, Linking, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { MessageCircle, Phone, UserPlus } from 'lucide-react-native';
import { colors, radius, shadows, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { useTenantStore } from '../../store/useTenantStore';
import { usePermissions } from '../../hooks/usePermissions';
import { formatINR } from '../../utils/format';
import { FadeInStagger, PressableScale } from '../../components/motion';
import { AppText, Avatar, Card, EmptyState, FilterChipRow, IconButton, ListRowSkeleton, LockedAction, SearchBar, StatusChip, } from '../../components/ui';
export function ManagerTenantsView() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { tenants, loading, error, fetchTenants } = useTenantStore();
    const perms = usePermissions();
    const [search, setSearch] = useState('');
    const [propFilter, setPropFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    const [fabExpanded, setFabExpanded] = useState(true);
    const [lastY, setLastY] = useState(0);
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    useEffect(() => {
        if (tenants.length === 0)
            void fetchTenants();
    }, [fetchTenants, tenants.length]);
    const filtered = tenants.filter((ten) => {
        if (!assignedIds.includes(ten.propertyId))
            return false;
        if (propFilter !== 'all' && ten.propertyId !== propFilter)
            return false;
        return `${ten.name} ${ten.unitNumber}`.toLowerCase().includes(search.toLowerCase());
    });
    const handleScroll = (e) => {
        const y = e.nativeEvent.contentOffset.y;
        if (y > lastY + 10)
            setFabExpanded(false);
        else if (y < lastY - 10)
            setFabExpanded(true);
        setLastY(y);
    };
    const renderItem = ({ item, index }) => (<FadeInStagger index={index}>
      <PressableScale onPress={() => router.push(`/(manager)/tenant/${item.id}`)}>
        <Card>
          <View style={styles.row}>
            <Avatar name={item.name} size={44}/>
            <View style={{ flex: 1 }}>
              <AppText variant="heading" numberOfLines={1}>{item.name}</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {item.propertyName} · Unit {item.unitNumber}
              </AppText>
              <View style={{ marginTop: 4 }}>
                <StatusChip status="paid" label={`${formatINR(item.rent)}/mo`}/>
              </View>
            </View>
            <IconButton icon={<Phone size={16} color={colors.primary}/>} size={34} backgroundColor={colors.primaryTint} onPress={() => void Linking.openURL(`tel:${item.phone}`)}/>
            <IconButton icon={<MessageCircle size={16} color={colors.success}/>} size={34} backgroundColor={colors.successTint} onPress={() => void Linking.openURL(`https://wa.me/91${item.phone.replace(/\D/g, '')}`)}/>
          </View>
        </Card>
      </PressableScale>
    </FadeInStagger>);
    if (error && tenants.length === 0) {
        return <EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void fetchTenants()}/>;
    }
    return (<View style={styles.root}>
      <View style={styles.controls}>
        <SearchBar value={search} onChangeText={setSearch} placeholder={t('common.search')}/>
        <FilterChipRow options={[
            { key: 'all', label: t('common.all') },
            { key: 'prop-homes', label: 'MANARA HOMES' },
            { key: 'prop-center', label: 'MANARA CENTER' },
        ]} selectedKey={propFilter} onSelect={setPropFilter}/>
      </View>

      {loading && tenants.length === 0 ? (<View style={styles.listPad}>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </View>) : (<FlatList data={filtered} keyExtractor={(item) => item.id} renderItem={renderItem} onScroll={handleScroll} scrollEventThrottle={16} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
                    setRefreshing(true);
                    await fetchTenants();
                    setRefreshing(false);
                }} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}

      <View style={styles.fabWrap}>
        <LockedAction permission={perms.addTenant} onAllowed={() => router.push('/(manager)/request-form?type=add_tenant')} onRequestApproval={() => router.push('/(manager)/request-form?type=add_tenant')}>
          <View style={styles.extFab}>
            <UserPlus size={18} color="#fff"/>
            {fabExpanded ? (<AppText variant="small" weight="bold" color="#fff">
                Request Add Tenant
              </AppText>) : null}
          </View>
        </LockedAction>
      </View>
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    controls: { paddingHorizontal: spacing.md, gap: spacing.xs, paddingBottom: spacing.xs },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 100 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    fabWrap: { position: 'absolute', right: spacing.md, bottom: spacing.md },
    extFab: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: colors.primary,
        paddingHorizontal: 16,
        height: 48,
        borderRadius: radius.full,
        ...shadows.lg,
    },
});
