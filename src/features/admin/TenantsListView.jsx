import React, { useEffect, useState } from 'react';
import { FlatList, Linking, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { MessageCircle, MoreVertical, Phone } from 'lucide-react-native';
import { colors, durations, radius, shadows, spacing } from '../../theme';
import { useTenantStore } from '../../store/useTenantStore';
import { formatINR } from '../../utils/format';
import { FadeInStagger, PressableScale } from '../../components/motion';
import { AppText, Avatar, Button, Card, Dialog, EmptyState, FilterChipRow, IconButton, ListRowSkeleton, SearchBar, StatusChip, } from '../../components/ui';
export function TenantsListView() {
    const { t } = useTranslation();
    const router = useRouter();
    const { tenants, loading, error, fetchTenants, deleteTenant } = useTenantStore();
    const [search, setSearch] = useState('');
    const [propFilter, setPropFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    const [menuTenantId, setMenuTenantId] = useState(null);
    const [confirmTarget, setConfirmTarget] = useState(null);
    useEffect(() => {
        if (tenants.length === 0) {
            void fetchTenants();
        }
    }, [fetchTenants, tenants.length]);
    const onRefresh = async () => {
        setRefreshing(true);
        await fetchTenants();
        setRefreshing(false);
    };
    const filtered = tenants.filter((ten) => {
        const matchesSearch = `${ten.name} ${ten.propertyName} ${ten.unitNumber}`
            .toLowerCase()
            .includes(search.toLowerCase());
        if (!matchesSearch)
            return false;
        if (propFilter !== 'all' && ten.propertyId !== propFilter)
            return false;
        return true;
    });
    const renderItem = ({ item, index }) => {
        const menuOpen = menuTenantId === item.id;
        return (<FadeInStagger index={index}>
        <PressableScale onPress={() => router.push(`/(admin)/tenant/${item.id}`)}>
          <Card style={styles.card}>
            <View style={styles.row}>
              <Avatar name={item.name} uri={item.photoUrl} size={46}/>
              <View style={{ flex: 1 }}>
                <AppText variant="heading" numberOfLines={1}>
                  {item.name}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  {item.propertyName} · Unit {item.unitNumber}
                </AppText>
                <View style={{ marginTop: 4 }}>
                  <StatusChip status="paid" label={`${formatINR(item.rent)}/mo`}/>
                </View>
              </View>

              <View style={styles.actions}>
                <IconButton icon={<Phone size={16} color={colors.primary}/>} size={34} backgroundColor={colors.primaryTint} onPress={() => void Linking.openURL(`tel:${item.phone}`)}/>
                <IconButton icon={<MessageCircle size={16} color={colors.success}/>} size={34} backgroundColor={colors.successTint} onPress={() => void Linking.openURL(`https://wa.me/91${item.phone.replace(/\D/g, '')}`)}/>
                <IconButton icon={<MoreVertical size={16} color={colors.textSecondary}/>} size={34} backgroundColor={colors.surfaceMuted} onPress={() => setMenuTenantId(menuOpen ? null : item.id)}/>
              </View>
            </View>

            {menuOpen ? (<Animated.View entering={ZoomIn.duration(durations.micro)} exiting={ZoomOut.duration(durations.micro)} style={styles.popover}>
                <PressableScale style={styles.popItem} onPress={() => {
                    setMenuTenantId(null);
                    router.push(`/(admin)/tenant-form?id=${item.id}`);
                }}>
                  <AppText variant="small" weight="semibold">{t('common.edit')}</AppText>
                </PressableScale>
                <PressableScale style={styles.popItem} onPress={() => {
                    setMenuTenantId(null);
                    setConfirmTarget(item);
                }}>
                  <AppText variant="small" weight="semibold" color={colors.danger}>
                    {t('common.delete')}
                  </AppText>
                </PressableScale>
              </Animated.View>) : null}
          </Card>
        </PressableScale>
      </FadeInStagger>);
    };
    if (error && tenants.length === 0) {
        return (<EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void fetchTenants()}/>);
    }
    const headerEl = (<View style={[styles.controls, { paddingHorizontal: 0 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <SearchBar value={search} onChangeText={setSearch} placeholder={t('common.search')}/>
          </View>
          <Button title={`+ ${t('admin.addTenant')}`} onPress={() => router.push('/(admin)/tenant-form')} style={{ minHeight: 40, paddingHorizontal: 12 }}/>
        </View>
        <FilterChipRow options={[
            { key: 'all', label: t('common.all') },
            { key: 'prop-homes', label: 'MANARA HOMES' },
            { key: 'prop-center', label: 'MANARA CENTER' },
            { key: 'prop-grandeur', label: 'GRANDEUR GOLD' },
        ]} selectedKey={propFilter} onSelect={setPropFilter}/>
      </View>);
    return (<View style={styles.root}>
      {loading && tenants.length === 0 ? (<View style={styles.listPad}>
          {headerEl}
          <ListRowSkeleton />
          <ListRowSkeleton />
          <ListRowSkeleton />
        </View>) : (<FlatList data={filtered} keyExtractor={(item) => item.id} renderItem={renderItem} ListHeaderComponent={headerEl} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')} subtitle={t('common.emptySubtitle')} ctaLabel={t('admin.addTenant')} onCtaPress={() => router.push('/(admin)/tenant-form')}/>}/>)}

      <Dialog visible={Boolean(confirmTarget)} title={t('admin.removeTenant')} message={`Remove ${confirmTarget?.name ?? ''}?`} destructive confirmLabel={t('common.delete')} cancelLabel={t('common.cancel')} onCancel={() => setConfirmTarget(null)} onConfirm={() => {
            if (confirmTarget) {
                void deleteTenant(confirmTarget.id);
            }
            setConfirmTarget(null);
        }}/>
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    controls: { paddingHorizontal: spacing.md, gap: spacing.xs, paddingBottom: spacing.xs },
    filterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 100 },
    card: { position: 'relative' },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    actions: { flexDirection: 'row', gap: 6 },
    popover: {
        position: 'absolute',
        right: 12,
        top: 48,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 4,
        zIndex: 20,
        ...shadows.lg,
    },
    popItem: { paddingHorizontal: 14, paddingVertical: 8 },
});
