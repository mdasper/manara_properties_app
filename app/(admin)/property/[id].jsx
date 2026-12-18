import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, Linking, Modal, Pressable, ScrollView, StyleSheet, View, } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withTiming, ZoomIn, ZoomOut, } from 'react-native-reanimated';
import { ArrowLeft, Edit3, Phone, Trash2 } from 'lucide-react-native';
import { colors, durations, radius, shadows, spacing } from '../../../src/theme';
import { usePropertyStore } from '../../../src/store/usePropertyStore';
import { operationsRepository, tenantRepository } from '../../../src/data/repositories';
import { formatDate, formatINR } from '../../../src/utils/format';
import { AppText, Avatar, Button, Card, EmptyState, IconButton, ListItem, PropertyUnitsSection, SegmentedTabs, StatusChip, Toast, Toggle, } from '../../../src/components/ui';
import { usePressHaptics } from '../../../src/components/motion';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
export default function PropertyDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { properties, updateProperty, deleteProperty } = usePropertyStore();
    const { triggerSuccess, triggerError } = usePressHaptics();
    const property = properties.find((p) => p.id === id);
    const [activeSlide, setActiveSlide] = useState(0);
    const [tab, setTab] = useState('overview');
    const [tenants, setTenants] = useState([]);
    const [agreements, setAgreements] = useState([]);
    const [maintenance, setMaintenance] = useState([]);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const holdProgress = useSharedValue(0);
    const holdTimer = useRef(null);
    useEffect(() => {
        if (!id)
            return;
        void tenantRepository.getAll().then((list) => {
            setTenants(list.filter((ten) => ten.propertyId === id));
        });
        void operationsRepository.getAgreements().then((list) => {
            setAgreements(list.filter((a) => a.propertyId === id));
        });
        void operationsRepository.getMaintenance().then((list) => {
            setMaintenance(list.filter((m) => m.propertyId === id));
        });
    }, [id]);
    const startHoldDelete = () => {
        holdProgress.value = withTiming(1, { duration: 800 });
        holdTimer.current = setTimeout(async () => {
            if (!property)
                return;
            triggerError();
            await deleteProperty(property.id);
            setDeleteOpen(false);
            setToastOpen(true);
            setTimeout(() => router.back(), 600);
        }, 800);
    };
    const cancelHoldDelete = () => {
        if (holdTimer.current) {
            clearTimeout(holdTimer.current);
            holdTimer.current = null;
        }
        holdProgress.value = withTiming(0, { duration: 150 });
    };
    const holdFillStyle = useAnimatedStyle(() => ({
        width: `${holdProgress.value * 100}%`,
    }));
    if (!property) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    const photos = property.photos.length > 0 ? property.photos : [property.imageUrl];
    const primaryTenant = tenants[0];
    const primaryAgreement = agreements[0];
    return (<SafeAreaView style={styles.root} edges={['bottom']}>
      <Toast visible={toastOpen} message={t('admin.propertyDeleted')} type="success" onHide={() => setToastOpen(false)}/>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Photo Carousel */}
        <View style={styles.carouselWrap}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setActiveSlide(idx);
        }}>
            {photos.map((uri) => (<Image key={uri} source={{ uri }} style={{ width: SCREEN_WIDTH, height: 260 }} contentFit="cover"/>))}
          </ScrollView>

          {/* Blurred Header Overlay */}
          <BlurView intensity={40} tint="dark" style={styles.topOverlay}>
            <IconButton icon={<ArrowLeft size={20} color="#fff"/>} backgroundColor="rgba(255,255,255,0.2)" onPress={() => router.back()}/>
            <View style={{ flexDirection: 'row', gap: spacing.xs }}>
              <IconButton icon={<Edit3 size={18} color="#fff"/>} backgroundColor="rgba(255,255,255,0.2)" onPress={() => router.push(`/(admin)/property-form?id=${property.id}`)}/>
              <IconButton icon={<Trash2 size={18} color="#FCA5A5"/>} backgroundColor="rgba(220,38,38,0.35)" onPress={() => setDeleteOpen(true)}/>
            </View>
          </BlurView>

          {/* Stretching Pagination Dots */}
          <View style={styles.dots}>
            {photos.map((_, idx) => (<View key={String(idx)} style={[styles.dot, idx === activeSlide && styles.dotActive]}/>))}
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <AppText variant="title">{property.name}</AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {property.address}
              </AppText>
            </View>
            <StatusChip status={property.vacantUnits > 0 ? 'vacant' : 'occupied'} label={property.vacantUnits > 0
            ? `${property.vacantUnits} ${t('common.vacant')}`
            : t('common.occupied')}/>
          </View>

          <SegmentedTabs tabs={[
            { key: 'overview', label: t('admin.overview') },
            { key: 'units', label: 'Units' },
            { key: 'tenant', label: t('nav.tenants') },
            { key: 'agreement', label: t('admin.agreement') },
            { key: 'maintenance', label: t('nav.maintenance') },
            { key: 'availability', label: t('admin.availability') },
        ]} activeKey={tab} onChange={setTab}/>

          <View style={{ marginTop: spacing.md }}>
            {tab === 'units' && (<PropertyUnitsSection propertyId={property.id} tenants={tenants}/>)}
            {tab === 'overview' && (<View style={{ gap: spacing.md }}>
                <Card style={{ gap: spacing.xs }}>
                  <View style={styles.kv}>
                    <AppText variant="small" color={colors.textSecondary}>{t('admin.monthlyRent')}</AppText>
                    <AppText variant="heading" color={colors.success}>{formatINR(property.monthlyRevenue)}</AppText>
                  </View>
                  <View style={styles.kv}>
                    <AppText variant="small" color={colors.textSecondary}>{t('admin.deposit')}</AppText>
                    <AppText variant="body" weight="semibold">{formatINR(property.depositTotal)}</AppText>
                  </View>
                  <View style={styles.kv}>
                    <AppText variant="small" color={colors.textSecondary}>{t('admin.areaSqFt')}</AppText>
                    <AppText variant="body" weight="semibold">{property.areaSqFt} sq ft</AppText>
                  </View>
                </Card>

                <Card padded={false}>
                  <ListItem title="Imran Khan (Manager)" subtitle="Assigned Property Manager" left={<Avatar name="Imran Khan"/>} right={<IconButton icon={<Phone size={16} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => void Linking.openURL('tel:9840000002')}/>}/>
                </Card>
              </View>)}

            {tab === 'tenant' && (<Card padded={false}>
                {tenants.length > 0 ? (tenants.map((ten) => (<ListItem key={ten.id} title={ten.name} subtitle={`Unit ${ten.unitNumber} · ${formatINR(ten.rent)}/mo`} left={<Avatar name={ten.name}/>} right={<StatusChip status="active"/>} onPress={() => router.push(`/(admin)/tenant/${ten.id}`)}/>))) : (<EmptyState title={t('common.emptyTitle')}/>)}
              </Card>)}

            {tab === 'agreement' && (<View style={{ gap: spacing.sm }}>
                {agreements.length > 0 ? (agreements.map((agr) => (<Card key={agr.id} style={{ gap: spacing.xs }}>
                    <View style={styles.kv}>
                      <AppText variant="heading">Unit {agr.unitNumber}</AppText>
                      <StatusChip status={agr.status}/>
                    </View>
                    <AppText variant="small" color={colors.textSecondary}>
                      {formatDate(agr.startDate)} → {formatDate(agr.endDate)}
                    </AppText>
                  </Card>))) : (<Card><EmptyState title={t('common.emptyTitle')}/></Card>)}
              </View>)}

            {tab === 'maintenance' && (<Card padded={false}>
                {maintenance.length === 0 ? (<EmptyState title={t('common.emptyTitle')}/>) : (maintenance.map((m) => (<ListItem key={m.id} title={m.title} subtitle={`Unit ${m.unitNumber} · ${formatINR(m.cost)}`} right={<StatusChip status={m.status}/>}/>)))}
              </Card>)}

            {tab === 'availability' && (<PropertyUnitsSection propertyId={property.id} tenants={tenants} showLeaseToggle/>)}
          </View>
        </View>
      </ScrollView>

      {/* Hold-to-Delete Dialog */}
      <Modal visible={deleteOpen} transparent animationType="none" onRequestClose={() => setDeleteOpen(false)}>
        <View style={styles.modalRoot}>
          <Animated.View entering={FadeIn.duration(durations.micro)} exiting={FadeOut.duration(durations.micro)} style={StyleSheet.absoluteFill}>
            <BlurView intensity={16} tint="dark" style={StyleSheet.absoluteFill}/>
            <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={() => setDeleteOpen(false)}/>
          </Animated.View>

          <Animated.View entering={ZoomIn.duration(durations.standard)} exiting={ZoomOut.duration(durations.micro)} style={styles.dialogCard}>
            <AppText variant="heading" color={colors.danger}>
              {t('common.delete')} {property.name}?
            </AppText>
            <AppText variant="small" color={colors.textSecondary} style={{ marginVertical: spacing.sm }}>
              This action cannot be undone. Press and hold for 800ms to confirm.
            </AppText>

            <Pressable onPressIn={startHoldDelete} onPressOut={cancelHoldDelete} style={styles.holdBtn}>
              <Animated.View style={[styles.holdFill, holdFillStyle]}/>
              <AppText variant="body" weight="bold" color={colors.danger}>
                {t('admin.holdToDelete')}
              </AppText>
            </Pressable>

            <Button title={t('common.cancel')} variant="secondary" onPress={() => setDeleteOpen(false)} style={{ marginTop: spacing.sm }}/>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    carouselWrap: { position: 'relative', height: 260 },
    topOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        paddingTop: 46,
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dots: {
        position: 'absolute',
        bottom: 12,
        alignSelf: 'center',
        flexDirection: 'row',
        gap: 6,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    dotActive: {
        width: 22,
        backgroundColor: '#fff',
    },
    body: { padding: spacing.md },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    kv: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    modalRoot: { flex: 1, justifyContent: 'center', padding: spacing.lg },
    dialogCard: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.lg,
        ...shadows.lg,
    },
    holdBtn: {
        height: 48,
        borderRadius: radius.md,
        backgroundColor: colors.dangerTint,
        borderWidth: 1,
        borderColor: colors.danger,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    holdFill: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        backgroundColor: 'rgba(220,38,38,0.22)',
    },
});
