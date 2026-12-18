import React, { useRef, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { useTheme } from '../../src/hooks/useTheme';
import { spacing } from '../../src/theme';
import { AppText, Button } from '../../src/components/ui';
import { Illustration } from '../../src/components/ui/Illustrations';
import { haptics } from '../../src/utils/haptics';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDES = [
    {
        title: 'All your properties, one place',
        subtitle: 'Manage MANARA HOMES, MANARA CENTER, and GRANDEUR GOLD effortlessly.',
        illustration: 'welcome',
    },
    {
        title: 'Rent collected, effortlessly',
        subtitle: 'Track monthly collections, UPI payments, and instant PDF receipts.',
        illustration: 'empty-payments',
    },
    {
        title: 'Fix issues faster',
        subtitle: 'Submit, assign, and verify maintenance requests with live timelines.',
        illustration: 'empty-maintenance',
    },
    {
        title: 'Made for you, in your language',
        subtitle: 'Switch seamlessly between English and தமிழ், Light and Dark themes.',
        illustration: 'success',
    },
];
export default function OnboardingScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const setHasSeenOnboarding = useAppStore((s) => s.setHasSeenOnboarding);
    const scrollRef = useRef(null);
    const [page, setPage] = useState(0);
    const finish = () => {
        haptics.success();
        setHasSeenOnboarding(true);
        router.replace('/(auth)/login');
    };
    const next = () => {
        haptics.tap();
        if (page < SLIDES.length - 1) {
            scrollRef.current?.scrollTo({ x: (page + 1) * SCREEN_WIDTH, animated: true });
            setPage(page + 1);
        }
        else {
            finish();
        }
    };
    return (<SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={styles.topRow}>
        <Button title="Skip" variant="ghost" onPress={finish}/>
      </View>

      <ScrollView ref={scrollRef} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => {
            setPage(Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH));
        }}>
        {SLIDES.map((s) => (<View key={s.title} style={[styles.slide, { width: SCREEN_WIDTH }]}>
            <Illustration name={s.illustration} size={140}/>
            <AppText variant="title" color={colors.text} style={styles.title}>
              {s.title}
            </AppText>
            <AppText variant="body" color={colors.textSecondary} style={styles.sub}>
              {s.subtitle}
            </AppText>
          </View>))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, idx) => (<View key={String(idx)} style={[
                styles.dot,
                { backgroundColor: idx === page ? colors.primary : colors.border },
                idx === page ? { width: 24 } : {},
            ]}/>))}
        </View>
        <Button title={page === SLIDES.length - 1 ? 'Get started' : 'Next'} onPress={next} style={{ minHeight: 54 }}/>
      </View>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    topRow: { alignItems: 'flex-end', paddingHorizontal: spacing.md },
    slide: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
    title: { textAlign: 'center', marginTop: spacing.lg },
    sub: { textAlign: 'center', marginTop: spacing.xs },
    footer: { padding: spacing.lg, gap: spacing.lg },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
    dot: { width: 8, height: 8, borderRadius: 4 },
});
