import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Globe, Sparkles } from 'lucide-react-native';
import { useTheme } from '../../src/hooks/useTheme';
import { spacing } from '../../src/theme';
import { AppText, Card, Chip, ListItem, ScreenHeader } from '../../src/components/ui';
import { AppearanceCard } from '../../src/components/ui/AppearanceCard';
export default function AdminSettingsScreen() {
    const { t, i18n } = useTranslation();
    const router = useRouter();
    const { colors } = useTheme();
    const lang = i18n.language?.startsWith('ta') ? 'ta' : 'en';
    const switchLang = (next) => {
        void i18n.changeLanguage(next);
    };
    return (<SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ScreenHeader title={t('nav.settings')} onBack={() => router.back()}/>
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppText variant="caption" weight="semibold" color={colors.textMuted} style={styles.groupLabel}>
          APPEARANCE
        </AppText>
        <AppearanceCard />

        <AppText variant="caption" weight="semibold" color={colors.textMuted} style={styles.groupLabel}>
          LANGUAGE
        </AppText>
        <Card padded={false}>
          <ListItem title="App Language" subtitle={lang === 'ta' ? 'தமிழ் (Tamil)' : 'English'} left={<Globe size={18} color={colors.primary}/>} right={<View style={{ flexDirection: 'row', gap: 6 }}>
                <Chip label="English" selected={lang === 'en'} onPress={() => switchLang('en')}/>
                <Chip label="தமிழ்" selected={lang === 'ta'} onPress={() => switchLang('ta')}/>
              </View>}/>
        </Card>

        <AppText variant="caption" weight="semibold" color={colors.textMuted} style={styles.groupLabel}>
          ABOUT
        </AppText>
        <Card padded={false}>
          <ListItem title="Replay Intro" subtitle="View the animated Welcome screen" left={<Sparkles size={18} color={colors.primary}/>} onPress={() => router.push('/(auth)/welcome')}/>
        </Card>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    scroll: { padding: spacing.md, gap: spacing.sm },
    groupLabel: { marginTop: spacing.xs, letterSpacing: 0.6 },
});
