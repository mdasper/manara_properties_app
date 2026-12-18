import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../hooks/useTheme';
import { radius, spacing } from '../../theme';
import { PressableScale } from '../motion/PressableScale';
import { AppText } from './AppText';
import { Card } from './Card';
import { SegmentedTabs } from './SegmentedTabs';
import { Toggle } from './Toggle';
const ACCENTS = [
    { key: 'royal', color: '#1E3A8A', label: 'Royal' },
    { key: 'emerald', color: '#16A34A', label: 'Emerald' },
    { key: 'violet', color: '#7C3AED', label: 'Violet' },
    { key: 'rose', color: '#E11D48', label: 'Rose' },
    { key: 'amber', color: '#D97706', label: 'Amber' },
];
export function AppearanceCard() {
    const { colors } = useTheme();
    const { themeMode, setThemeMode, accentPreset, setAccentPreset, motionMode, setMotionMode, hapticsEnabled, setHapticsEnabled, effectsMode, setEffectsMode, textScale, setTextScale, } = useAppStore();
    return (<Card style={{ gap: spacing.md }}>
      <AppText variant="heading">Appearance & Personalisation</AppText>

      <View style={{ gap: 6 }}>
        <AppText variant="caption" color={colors.textSecondary}>Accent Colour</AppText>
        <View style={styles.accentRow}>
          {ACCENTS.map((a) => (<PressableScale key={a.key} onPress={() => setAccentPreset(a.key)} style={[
                styles.swatch,
                { backgroundColor: a.color },
                accentPreset === a.key ? { borderWidth: 3, borderColor: colors.text } : {},
            ]}>
              <View />
            </PressableScale>))}
        </View>
      </View>

      <View style={styles.kv}>
        <AppText variant="body">Reduced Motion</AppText>
        <Toggle value={motionMode === 'reduced'} onValueChange={(v) => setMotionMode(v ? 'reduced' : 'full')}/>
      </View>

      <View style={styles.kv}>
        <AppText variant="body">Haptics</AppText>
        <Toggle value={hapticsEnabled} onValueChange={setHapticsEnabled}/>
      </View>

      <View style={styles.kv}>
        <AppText variant="body">Minimal Effects (Low Tier)</AppText>
        <Toggle value={effectsMode === 'minimal'} onValueChange={(v) => setEffectsMode(v ? 'minimal' : 'auto')}/>
      </View>

      <View style={styles.kv}>
        <AppText variant="body">Large Text</AppText>
        <Toggle value={textScale === 'large'} onValueChange={(v) => setTextScale(v ? 'large' : 'default')}/>
      </View>
    </Card>);
}
const styles = StyleSheet.create({
    accentRow: { flexDirection: 'row', gap: spacing.sm },
    swatch: { width: 34, height: 34, borderRadius: radius.full },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
