import React from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MessageCircle, Phone } from 'lucide-react-native';
import { colors, spacing } from '../../src/theme';
import { Avatar, Card, Divider, IconButton, ListItem, ScreenHeader, SectionHeader, StatusChip, } from '../../src/components/ui';
const EMERGENCY_NUMBERS = [
    { label: 'Police', number: '100' },
    { label: 'Fire & Rescue', number: '101' },
    { label: 'Ambulance', number: '108' },
    { label: 'TANGEDCO Electricity', number: '1912' },
];
export default function TenantContactScreen() {
    const router = useRouter();
    const hour = new Date().getHours();
    const isOpen = hour >= 9 && hour < 18;
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="Contact & Emergency" onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card padded={false}>
          <ListItem title="Imran Khan (Property Manager)" subtitle="MANARA Properties" left={<Avatar name="Imran Khan"/>} right={<View style={{ flexDirection: 'row', gap: 8 }}>
                <IconButton icon={<Phone size={18} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => void Linking.openURL('tel:9840000002')}/>
                <IconButton icon={<MessageCircle size={18} color={colors.success}/>} backgroundColor={colors.successTint} onPress={() => void Linking.openURL('https://wa.me/919840000002')}/>
              </View>}/>
          <Divider style={{ marginVertical: 0 }}/>
          <ListItem title="MANARA Owner Office" subtitle="Mon–Sat, 9:00 AM – 6:00 PM" right={<StatusChip status={isOpen ? 'active' : 'rejected'} label={isOpen ? 'Open now' : 'Closed'}/>}/>
        </Card>

        <Card padded={false}>
          <View style={{ padding: spacing.md, paddingBottom: 0 }}>
            <SectionHeader title="Emergency Numbers"/>
          </View>
          {EMERGENCY_NUMBERS.map((item) => (<ListItem key={item.number} title={item.label} subtitle={`Tap to call ${item.number}`} right={<IconButton icon={<Phone size={18} color={colors.danger}/>} backgroundColor={colors.dangerTint} onPress={() => void Linking.openURL(`tel:${item.number}`)}/>}/>))}
        </Card>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md },
});
