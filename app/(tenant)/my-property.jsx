import React, { useState } from 'react';
import { Dimensions, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { ChevronDown, ChevronUp, Phone } from 'lucide-react-native';
import { colors, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useTenantStore } from '../../src/store/useTenantStore';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { formatINR } from '../../src/utils/format';
import { PressableScale } from '../../src/components/motion';
import { AppText, Avatar, Card, Chip, IconButton, ListItem, ScreenHeader, SectionHeader, } from '../../src/components/ui';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const RULES = [
    { id: '1', title: 'Rent Due Date', body: 'Monthly rent is due on or before the 5th of every month.' },
    { id: '2', title: 'Visitor Parking', body: 'Guest vehicles may be parked in designated visitor bays only.' },
    { id: '3', title: 'Maintenance Support', body: 'Raise plumbing or electrical tickets anytime from the Maintenance tab.' },
];
export default function TenantMyPropertyScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { tenants } = useTenantStore();
    const { properties } = usePropertyStore();
    const [openRule, setOpenRule] = useState('1');
    const tenant = tenants.find((ten) => ten.id === (user?.tenantId ?? 'ten-sbi')) ?? tenants[0];
    const property = properties.find((p) => p.id === (tenant?.propertyId ?? 'prop-homes')) ?? properties[0];
    const photos = property?.photos ?? ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800'];
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="My Property" onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {photos.map((uri) => (<Image key={uri} source={{ uri }} style={{ width: SCREEN_WIDTH - 32, height: 210, borderRadius: 16, marginRight: 8 }} contentFit="cover"/>))}
        </ScrollView>

        <Card style={{ gap: 6 }}>
          <AppText variant="title">{property?.name ?? 'MANARA HOMES'}</AppText>
          <AppText variant="body" color={colors.textSecondary}>
            {property?.address ?? 'Anna Nagar, Chennai'} · Unit {tenant?.unitNumber ?? 'G01'}
          </AppText>
          <View style={styles.amenities}>
            <Chip label="24/7 Power" onPress={() => { }}/>
            <Chip label="Parking" onPress={() => { }}/>
            <Chip label="CCTV" onPress={() => { }}/>
          </View>
          <View style={styles.kv}>
            <AppText variant="body" color={colors.textSecondary}>{t('tenant.monthlyRent')}</AppText>
            <AppText variant="heading" color={colors.success}>{formatINR(tenant?.rent ?? 37400)}</AppText>
          </View>
          <View style={styles.kv}>
            <AppText variant="body" color={colors.textSecondary}>{t('admin.deposit')}</AppText>
            <AppText variant="body" weight="semibold">{formatINR(tenant?.deposit ?? 74800)}</AppText>
          </View>
        </Card>

        <Card padded={false}>
          <ListItem title="Imran Khan (Property Manager)" subtitle="Tap to call for assistance" left={<Avatar name="Imran Khan"/>} right={<IconButton icon={<Phone size={18} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => void Linking.openURL('tel:9840000002')}/>}/>
        </Card>

        <Card style={{ gap: spacing.xs }}>
          <SectionHeader title="Rules & Notices"/>
          {RULES.map((rule) => {
            const expanded = openRule === rule.id;
            return (<PressableScale key={rule.id} onPress={() => setOpenRule(expanded ? null : rule.id)} style={styles.ruleRow}>
                <View style={styles.kv}>
                  <AppText variant="body" weight="semibold">{rule.title}</AppText>
                  {expanded ? <ChevronUp size={18} color={colors.textSecondary}/> : <ChevronDown size={18} color={colors.textSecondary}/>}
                </View>
                {expanded ? (<AppText variant="body" color={colors.textSecondary} style={{ marginTop: 6 }}>
                    {rule.body}
                  </AppText>) : null}
              </PressableScale>);
        })}
        </Card>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 6 },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    ruleRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
});
