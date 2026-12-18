import React, { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { colors, durations, radius, shadows, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { AppText } from './AppText';
import { Button } from './Button';
const STEPS = [
    { title: 'Quick Overview', body: 'Tap any stat card or property to drill down into live details.' },
    { title: 'Switch Languages', body: 'Use the EN / தமிழ் button in the header anytime.' },
    { title: 'Role Actions', body: 'Everything stays synced across Admin, Manager, and Tenant.' },
];
export function CoachMarks() {
    const hasSeenCoachMarks = useAppStore((s) => s.hasSeenCoachMarks);
    const setHasSeenCoachMarks = useAppStore((s) => s.setHasSeenCoachMarks);
    const [step, setStep] = useState(0);
    if (hasSeenCoachMarks)
        return null;
    const current = STEPS[step];
    const isLast = step === STEPS.length - 1;
    return (<Modal visible transparent animationType="none">
      <View style={styles.root}>
        <Animated.View entering={FadeIn.duration(durations.micro)} exiting={FadeOut.duration(durations.micro)} style={StyleSheet.absoluteFill}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill}/>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}/>
        </Animated.View>

        <Animated.View entering={ZoomIn.duration(durations.standard)} style={styles.card}>
          <AppText variant="caption" weight="bold" color={colors.primary}>
            TIP {step + 1} OF {STEPS.length}
          </AppText>
          <AppText variant="heading" style={{ marginTop: 4 }}>{current.title}</AppText>
          <AppText variant="small" color={colors.textSecondary} style={{ marginVertical: spacing.sm }}>
            {current.body}
          </AppText>
          <View style={styles.actions}>
            <Button title="Skip" variant="ghost" onPress={() => setHasSeenCoachMarks(true)} style={{ flex: 1 }}/>
            <Button title={isLast ? 'Got it' : 'Next'} onPress={() => {
            if (isLast)
                setHasSeenCoachMarks(true);
            else
                setStep((s) => s + 1);
        }} style={{ flex: 1 }}/>
          </View>
        </Animated.View>
      </View>
    </Modal>);
}
const styles = StyleSheet.create({
    root: { flex: 1, justifyContent: 'center', padding: spacing.lg },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadows.lg },
    actions: { flexDirection: 'row', gap: spacing.sm },
});
