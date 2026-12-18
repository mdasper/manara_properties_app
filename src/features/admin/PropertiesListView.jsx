import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { Edit3, Plus, Trash2 } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';
import { usePropertyStore } from '../../store/usePropertyStore';
import { formatINR } from '../../utils/format';
import { FadeInStagger, PressableScale } from '../../components/motion';
import { AppText, Button, Card, CardSkeleton, EmptyState, FilterChipRow, IconButton, SearchBar, StatusChip, } from '../../components/ui';
const BLURHASH = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';
export function PropertiesListView() {
    const { t } = useTranslation();
    const router = useRouter();
    const { properties, loading, error, fetchProperties, deleteProperty } = usePropertyStore();
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    useEffect(() => {
        if (properties.length === 0) {
            void fetchProperties();
        }
    }, [fetchProperties, properties.length]);
    const onRefresh = async () => {
        setRefreshing(true);
        await fetchProperties();
        setRefreshing(false);
    };
    const filtered = properties.filter((p) => {
        const matchesSearch = `${p.name} ${p.address} ${p.area}`
            .toLowerCase()
            .includes(search.toLowerCase());
        if (!matchesSearch)
            return false;
        if (filter === 'occupied')
            return p.vacantUnits === 0;
        if (filter === 'vacant')
            return p.vacantUnits > 0;
        return true;
    });
    const renderItem = ({ item, index }) => {
        const hasVacancy = item.vacantUnits > 0;
        return (<FadeInStagger index={index}>
        <PressableScale onPress={() => router.push(`/(admin)/property/${item.id}`)}>
          <Card padded={false} style={styles.card}>
            <Image source={{ uri: item.imageUrl }} placeholder={{ blurhash: BLURHASH }} style={styles.cover} contentFit="cover" transition={250}/>
            <View style={styles.body}>
              <View style={styles.rowBetween}>
                <AppText variant="heading" style={{ flex: 1 }} numberOfLines={1}>
                  {item.name}
                </AppText>
                <StatusChip status={hasVacancy ? 'vacant' : 'occupied'} label={hasVacancy
                ? `${item.vacantUnits} ${t('common.vacant')}`
                : t('common.occupied')}/>
              </View>
              <AppText variant="small" color={colors.textSecondary} numberOfLines={1}>
                {item.address}
              </AppText>
              <View style={styles.footer}>
                <View>
                  <AppText variant="caption" color={colors.textMuted}>
                    {item.occupiedUnits}/{item.totalUnits} {t('common.units')}
                  </AppText>
                  <AppText variant="heading" color={colors.success}>
                    {formatINR(item.monthlyRevenue)} {t('common.perMonth')}
                  </AppText>
                </View>
                <View style={styles.actions}>
                  <IconButton icon={<Edit3 size={16} color={colors.primary}/>} size={36} backgroundColor={colors.primaryTint} onPress={() => router.push(`/(admin)/property-form?id=${item.id}`)} accessibilityLabel="Edit property"/>
                  <IconButton icon={<Trash2 size={16} color={colors.danger}/>} size={36} backgroundColor={colors.dangerTint} onPress={() => void deleteProperty(item.id)} accessibilityLabel="Delete property"/>
                </View>
              </View>
            </View>
          </Card>
        </PressableScale>
      </FadeInStagger>);
    };
    if (error && properties.length === 0) {
        return (<EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void fetchProperties()}/>);
    }
    const headerEl = (<View style={[styles.headerControls, { paddingHorizontal: 0 }]}>
        <View style={styles.topRow}>
          <SearchBar value={search} onChangeText={setSearch} placeholder={t('common.search')}/>
        </View>
        <View style={styles.filterRow}>
          <FilterChipRow options={[
            { key: 'all', label: t('common.all') },
            { key: 'occupied', label: t('common.occupied') },
            { key: 'vacant', label: t('common.vacant') },
        ]} selectedKey={filter} onSelect={(k) => setFilter(k)}/>
          <Button title={`+ ${t('admin.addProperty')}`} onPress={() => router.push('/(admin)/property-form')} style={{ minHeight: 38, paddingHorizontal: 12 }}/>
        </View>
      </View>);
    return (<View style={styles.root}>
      {loading && properties.length === 0 ? (<View style={styles.listPad}>
          {headerEl}
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </View>) : (<FlatList data={filtered} keyExtractor={(item) => item.id} renderItem={renderItem} ListHeaderComponent={headerEl} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')} subtitle={t('common.emptySubtitle')} ctaLabel={t('admin.addProperty')} onCtaPress={() => router.push('/(admin)/property-form')}/>}/>)}

      <PressableScale onPress={() => router.push('/(admin)/property-form')} style={styles.fab}>
        <Plus size={24} color="#fff"/>
      </PressableScale>
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    headerControls: {
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.xs,
        gap: spacing.xs,
    },
    topRow: { width: '100%' },
    filterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.xs,
    },
    listPad: {
        padding: spacing.md,
        gap: spacing.md,
        paddingBottom: 96,
    },
    card: { overflow: 'hidden' },
    cover: { width: '100%', height: 150 },
    body: { padding: spacing.md, gap: 4 },
    rowBetween: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.xs,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: spacing.xs,
        paddingTop: spacing.xs,
        borderTopWidth: 1,
        borderTopColor: colors.borderLight,
    },
    actions: { flexDirection: 'row', gap: spacing.xs },
    fab: {
        position: 'absolute',
        right: spacing.md,
        bottom: spacing.md,
        width: 52,
        height: 52,
        borderRadius: radius.full,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
