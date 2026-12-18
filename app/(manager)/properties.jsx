import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { colors, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { formatINR } from '../../src/utils/format';
import { FadeInStagger, PressableScale } from '../../src/components/motion';
import { AppText, Card, CardSkeleton, EmptyState, ScreenHeader, StatusChip, } from '../../src/components/ui';
export default function ManagerPropertiesScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { properties, loading, fetchProperties } = usePropertyStore();
    const [refreshing, setRefreshing] = useState(false);
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    useEffect(() => {
        if (properties.length === 0)
            void fetchProperties();
    }, [fetchProperties, properties.length]);
    const myProperties = properties.filter((p) => assignedIds.includes(p.id));
    const renderItem = ({ item, index }) => (<FadeInStagger index={index}>
      <PressableScale onPress={() => router.push(`/(manager)/property/${item.id}`)}>
        <Card padded={false} style={{ overflow: 'hidden' }}>
          <Image source={{ uri: item.imageUrl }} style={{ width: '100%', height: 150 }} contentFit="cover"/>
          <View style={{ padding: spacing.md, gap: 4 }}>
            <View style={styles.rowBetween}>
              <AppText variant="heading">{item.name}</AppText>
              <StatusChip status={item.vacantUnits > 0 ? 'vacant' : 'occupied'} label={`${item.occupiedUnits}/${item.totalUnits} ${t('common.occupied')}`}/>
            </View>
            <AppText variant="small" color={colors.textSecondary}>{item.address}</AppText>
            <AppText variant="heading" color={colors.success} style={{ marginTop: 4 }}>
              {formatINR(item.monthlyRevenue)} {t('common.perMonth')}
            </AppText>
          </View>
        </Card>
      </PressableScale>
    </FadeInStagger>);
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('manager.assignedProperties')} onBack={() => router.back()}/>

      {loading && properties.length === 0 ? (<View style={styles.listPad}>
          <CardSkeleton />
          <CardSkeleton />
        </View>) : (<FlatList data={myProperties} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
                    setRefreshing(true);
                    await fetchProperties();
                    setRefreshing(false);
                }} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    listPad: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
