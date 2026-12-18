import React from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { Edit3 } from 'lucide-react-native';
import { colors, spacing } from '../../../src/theme';
import { usePropertyStore } from '../../../src/store/usePropertyStore';
import { useTenantStore } from '../../../src/store/useTenantStore';
import { useOperationsStore } from '../../../src/store/useOperationsStore';
import { usePermissions } from '../../../src/hooks/usePermissions';
import { formatDate, formatINR } from '../../../src/utils/format';
import { AppText, Avatar, Card, EmptyState, ListItem, LockedAction, PropertyUnitsSection, ScreenHeader, SectionHeader, StatusChip, } from '../../../src/components/ui';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
export default function ManagerPropertyDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { properties } = usePropertyStore();
    const { tenants } = useTenantStore();
    const { agreements, maintenance } = useOperationsStore();
    const perms = usePermissions();
    const property = properties.find((p) => p.id === id);
    const propTenants = tenants.filter((ten) => ten.propertyId === id);
    const propAgreements = agreements.filter((a) => a.propertyId === id);
    const propMaint = maintenance.filter((m) => m.propertyId === id);
    if (!property) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={property.name} onBack={() => router.back()} showLanguageToggle={false} rightSlot={<LockedAction permission={perms.addTenant === 'allowed' ? 'allowed' : 'needsApproval'} onAllowed={() => { }} onRequestApproval={() => router.push(`/(manager)/request-form?type=edit_details&propertyId=${property.id}`)}>
            <View style={styles.editChip}>
              <Edit3 size={16} color={colors.primary}/>
              <AppText variant="caption" weight="semibold" color={colors.primary}>
                {t('common.edit')}
              </AppText>
            </View>
          </LockedAction>}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {(property.photos.length > 0 ? property.photos : [property.imageUrl]).map((uri) => (<Image key={uri} source={{ uri }} style={{ width: SCREEN_WIDTH - 32, height: 200, borderRadius: 16, marginRight: 8 }} contentFit="cover"/>))}
        </ScrollView>

        <Card style={{ gap: 6 }}>
          <View style={styles.kv}>
            <AppText variant="heading">{property.name}</AppText>
            <StatusChip status={property.vacantUnits > 0 ? 'vacant' : 'occupied'}/>
          </View>
          <AppText variant="small" color={colors.textSecondary}>{property.address}</AppText>
          <AppText variant="title" color={colors.success}>{formatINR(property.monthlyRevenue)} / mo</AppText>
        </Card>

        <SectionHeader title="Units & Availability"/>
        <PropertyUnitsSection propertyId={property.id} tenants={propTenants} showLeaseToggle/>

        {propTenants.length > 0 ? (<Card padded={false}>
            <View style={{ padding: spacing.md, paddingBottom: 0 }}>
              <SectionHeader title={`${t('nav.tenants')} (${propTenants.length})`}/>
            </View>
            {propTenants.map((ten) => (<ListItem key={ten.id} title={ten.name} subtitle={`Unit ${ten.unitNumber} · ${formatINR(ten.rent)}/mo`} left={<Avatar name={ten.name}/>} right={<StatusChip status="active"/>} onPress={() => router.push(`/(manager)/tenant/${ten.id}`)}/>))}
          </Card>) : null}

        {propAgreements.length > 0 ? (<Card style={{ gap: spacing.xs }}>
            <SectionHeader title={`${t('admin.agreement')} (${propAgreements.length})`}/>
            {propAgreements.map((agr) => (<View key={agr.id} style={styles.kv}>
                <View>
                  <AppText variant="body" weight="semibold">Unit {agr.unitNumber}</AppText>
                  <AppText variant="small" color={colors.textSecondary}>
                    {formatDate(agr.startDate)} → {formatDate(agr.endDate)}
                  </AppText>
                </View>
                <StatusChip status={agr.status}/>
              </View>))}
          </Card>) : null}

        <Card padded={false}>
          <View style={{ padding: spacing.md, paddingBottom: 0 }}>
            <SectionHeader title={t('nav.maintenance')}/>
          </View>
          {propMaint.length === 0 ? (<EmptyState title={t('common.emptyTitle')}/>) : (propMaint.map((m) => (<ListItem key={m.id} title={m.title} subtitle={`Unit ${m.unitNumber}`} right={<StatusChip status={m.status}/>}/>)))}
        </Card>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    editChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: colors.primaryTint, borderRadius: 12 },
});
