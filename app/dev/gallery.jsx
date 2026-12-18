import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { colors, radius, spacing } from '../../src/theme';
import {
    AppImage, AppText, Avatar, BottomSheet, Button, Card, Chip, EmptyState, FAB,
    GlassCard, Input, ListItem, ListRowSkeleton, ScreenHeader, SearchBar,
    SectionHeader, SegmentedTabs, StatusChip, Toast,
} from '../../src/components/ui';

export default function DevGalleryScreen() {
    const router = useRouter();
    const [tab, setTab] = useState('one');
    const [search, setSearch] = useState('');
    const [inputVal, setInputVal] = useState('');
    const [sheetOpen, setSheetOpen] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);

    return (
        <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
            <Toast visible={toastOpen} message="Action completed!" type="success" onHide={() => setToastOpen(false)} />
            <ScreenHeader title="Core Components Gallery" onBack={() => router.back()} />

            <ScrollView contentContainerStyle={styles.scroll}>
                <SectionHeader title="Search & Segmented Control" />
                <SearchBar value={search} onChangeText={setSearch} placeholder="Search properties, units..." />
                <SegmentedTabs
                    tabs={[{ key: 'one', label: 'Overview' }, { key: 'two', label: 'Units' }, { key: 'three', label: 'Receipts' }]}
                    activeKey={tab}
                    onChange={setTab}
                />

                <SectionHeader title="Buttons (All States)" />
                <Card style={styles.stack}>
                    <Button title="Primary Button" onPress={() => setToastOpen(true)} />
                    <Button title="Secondary Button" variant="secondary" onPress={() => setSheetOpen(true)} />
                    <Button title="Outline Button" variant="outline" onPress={() => {}} />
                    <Button title="Danger Button" variant="danger" onPress={() => {}} />
                    <Button title="Disabled Button" disabled onPress={() => {}} />
                    <Button title="Loading Button" loading onPress={() => {}} />
                </Card>

                <SectionHeader title="Inputs" />
                <Card style={styles.stack}>
                    <Input label="Property Name" placeholder="e.g. MANARA HOMES" value={inputVal} onChangeText={setInputVal} />
                    <Input label="With Error" placeholder="Enter amount" value="" onChangeText={() => {}} error="Amount is required" />
                </Card>

                <SectionHeader title="Chips, Badges & Avatars" />
                <GlassCard variant="tile">
                    <View style={styles.row}>
                        <Chip label="All" selected onPress={() => {}} />
                        <Chip label="Occupied" onPress={() => {}} />
                        <StatusChip status="paid" label="Paid" />
                        <StatusChip status="pending" label="Pending" />
                        <StatusChip status="overdue" label="Overdue" />
                    </View>
                    <View style={[styles.row, { marginTop: 12 }]}>
                        <Avatar name="Zahir Hussain" size={44} />
                        <Avatar name="Imran Khan" size={44} />
                        <Avatar name="Salman Farook" size={44} />
                    </View>
                </GlassCard>

                <SectionHeader title="List Rows & Skeleton" />
                <Card padded={false}>
                    <ListItem
                        title="STATE BANK OF INDIA"
                        subtitle="Unit G01 · ₹37,400/mo"
                        left={<Avatar name="STATE BANK OF INDIA" size={42} />}
                        right={<StatusChip status="paid" label="Paid" />}
                    />
                    <ListRowSkeleton />
                </Card>

                <SectionHeader title="AppImage & EmptyState" />
                <AppImage uri="" monogram="MH" style={styles.img} />
                <EmptyState title="No records yet" subtitle="Add your first property to get started." ctaLabel="Add Property" onCtaPress={() => {}} />
            </ScrollView>

            <FAB icon={<Plus size={22} color="#FFFFFF" />} onPress={() => setSheetOpen(true)} />

            <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)}>
                <AppText variant="heading">Interactive Bottom Sheet</AppText>
                <AppText variant="body" color={colors.textSecondary} style={{ marginVertical: 10 }}>
                    Spring-animated sheet with drag-to-dismiss.
                </AppText>
                <Button title="Close Sheet" onPress={() => setSheetOpen(false)} />
            </BottomSheet>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 100 },
    stack: { gap: spacing.sm },
    row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
    img: { width: '100%', height: 110, borderRadius: radius.md },
});
