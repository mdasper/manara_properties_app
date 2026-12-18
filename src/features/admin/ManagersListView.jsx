import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Animated, { LinearTransition, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { MoreVertical } from 'lucide-react-native';
import { colors, durations, radius, shadows, spacing } from '../../theme';
import { useManagerStore } from '../../store/useManagerStore';
import { usePropertyStore } from '../../store/usePropertyStore';
import { FadeInStagger, PressableScale } from '../../components/motion';
import { AppText, Avatar, Button, Card, Dialog, EmptyState, IconButton, ListRowSkeleton, StatusChip, } from '../../components/ui';
export function ManagersListView() {
    const { t } = useTranslation();
    const router = useRouter();
    const { managers, loading, error, fetchManagers, updateManager, deleteManager } = useManagerStore();
    const { properties } = usePropertyStore();
    const [refreshing, setRefreshing] = useState(false);
    const [menuId, setMenuId] = useState(null);
    const [confirmDeactivate, setConfirmDeactivate] = useState(null);
    useEffect(() => {
        void fetchManagers();
    }, [fetchManagers]);
    const onRefresh = async () => {
        setRefreshing(true);
        await fetchManagers();
        setRefreshing(false);
    };
    const renderItem = ({ item, index }) => {
        const menuOpen = menuId === item.id;
        return (<FadeInStagger index={index}>
        <Animated.View layout={LinearTransition.springify()}>
        <Card style={{ ...styles.card, opacity: item.active ? 1 : 0.55 }} onPress={() => router.push(`/(admin)/manager-form?id=${item.id}`)}>
          <View style={styles.row}>
            <Avatar name={item.name} size={46}/>
            <View style={{ flex: 1 }}>
              <View style={styles.titleRow}>
                <AppText variant="heading" numberOfLines={1} style={{ flex: 1 }}>
                  {item.name}
                </AppText>
                <StatusChip status={item.active ? 'active' : 'rejected'} label={item.active ? t('admin.active') : t('admin.inactive')}/>
              </View>
              <AppText variant="caption" color={colors.textSecondary}>
                {item.phone} · {item.email}
              </AppText>
              <View style={styles.chipsRow}>
                {item.assignedPropertyIds.map((pid) => {
                const prop = properties.find((p) => p.id === pid);
                return (<View key={pid} style={styles.photoChip}>
                    {prop?.imageUrl ? (<Image source={{ uri: prop.imageUrl }} style={styles.photoChipImg} contentFit="cover"/>) : null}
                    <AppText variant="caption" weight="medium" numberOfLines={1}>
                      {prop?.name ?? pid}
                    </AppText>
                  </View>);
            })}
              </View>
            </View>

            <IconButton icon={<MoreVertical size={16} color={colors.textSecondary}/>} size={34} backgroundColor={colors.surfaceMuted} onPress={() => setMenuId(menuOpen ? null : item.id)}/>
          </View>

          {menuOpen ? (<Animated.View entering={ZoomIn.duration(durations.micro)} exiting={ZoomOut.duration(durations.micro)} style={styles.popover}>
              <PressableScale style={styles.popItem} onPress={() => {
                    setMenuId(null);
                    router.push(`/(admin)/manager-form?id=${item.id}`);
                }}>
                <AppText variant="small" weight="semibold">{t('common.edit')}</AppText>
              </PressableScale>
              <PressableScale style={styles.popItem} onPress={() => {
                    setMenuId(null);
                    setConfirmDeactivate(item);
                }}>
                <AppText variant="small" weight="semibold" color={colors.warning}>
                  {item.active ? t('admin.deactivate') : t('admin.activate')}
                </AppText>
              </PressableScale>
              <PressableScale style={styles.popItem} onPress={() => {
                    setMenuId(null);
                    void deleteManager(item.id);
                }}>
                <AppText variant="small" weight="semibold" color={colors.danger}>
                  {t('common.delete')}
                </AppText>
              </PressableScale>
            </Animated.View>) : null}
        </Card>
        </Animated.View>
      </FadeInStagger>);
    };
    if (error && managers.length === 0) {
        return (<EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void fetchManagers()}/>);
    }
    return (<View style={styles.root}>
      <View style={styles.topAction}>
        <Button title={`+ ${t('admin.addManager')}`} onPress={() => router.push('/(admin)/manager-form')} style={{ minHeight: 40 }}/>
      </View>

      {loading && managers.length === 0 ? (<View style={styles.listPad}>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </View>) : (<FlatList data={managers} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')} ctaLabel={t('admin.addManager')} onCtaPress={() => router.push('/(admin)/manager-form')}/>}/>)}

      <Dialog visible={Boolean(confirmDeactivate)} title={confirmDeactivate?.active ? t('admin.deactivate') : t('admin.activate')} message={`${confirmDeactivate?.active ? 'Deactivate' : 'Activate'} ${confirmDeactivate?.name ?? ''}?`} destructive={Boolean(confirmDeactivate?.active)} confirmLabel={t('common.confirm')} cancelLabel={t('common.cancel')} onCancel={() => setConfirmDeactivate(null)} onConfirm={() => {
            if (confirmDeactivate) {
                void updateManager(confirmDeactivate.id, { active: !confirmDeactivate.active });
            }
            setConfirmDeactivate(null);
        }}/>
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    topAction: { paddingHorizontal: spacing.md, paddingBottom: spacing.xs, alignItems: 'flex-end' },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 100 },
    card: { position: 'relative' },
    row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
    photoChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 3,
        paddingHorizontal: 8,
        paddingLeft: 4,
        borderRadius: radius.pill,
        backgroundColor: colors.surfaceMuted,
        borderWidth: 1,
        borderColor: colors.borderLight,
    },
    photoChipImg: {
        width: 18,
        height: 18,
        borderRadius: 9,
    },
    popover: {
        position: 'absolute',
        right: 12,
        top: 44,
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
