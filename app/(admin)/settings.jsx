import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../src/hooks/useTheme';
import { spacing } from '../../src/theme';
import { Card, ListItem, ScreenHeader } from '../../src/components/ui';
import { AppearanceCard } from '../../src/components/ui/AppearanceCard';
export default function AdminSettingsScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { colors } = useTheme();
    return (<SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ScreenHeader title={t('nav.settings')} onBack={() => router.back()}/>
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppearanceCard />
        <Card padded={false}>
          <ListItem title="Replay Intro" subtitle="View the animated Welcome screen" onPress={() => router.push('/(auth)/welcome')}/>
        </Card>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    scroll: { padding: spacing.md, gap: spacing.md },
});
