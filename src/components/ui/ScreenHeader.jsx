import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ArrowLeft, Languages } from 'lucide-react-native';
import { colors, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { AppText } from './AppText';
import { IconButton } from './IconButton';
export function ScreenHeader({ title, subtitle, onBack, rightSlot, showLanguageToggle = true, }) {
    const language = useAppStore((s) => s.language);
    const toggleLanguage = useAppStore((s) => s.toggleLanguage);
    return (<View style={styles.header}>
      <View style={styles.left}>
        {onBack ? (<IconButton icon={<ArrowLeft size={20} color={colors.textPrimary}/>} onPress={onBack} accessibilityLabel="Go back"/>) : null}
        <View style={{ flex: 1 }}>
          <AppText variant="title" numberOfLines={1}>
            {title}
          </AppText>
          {subtitle ? (<AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
              {subtitle}
            </AppText>) : null}
        </View>
      </View>
      <View style={styles.right}>
        {showLanguageToggle ? (<IconButton icon={<View style={styles.langBadge}>
                <Languages size={14} color={colors.primary}/>
                <AppText variant="caption" weight="bold" color={colors.primary}>
                  {language.toUpperCase()}
                </AppText>
              </View>} onPress={toggleLanguage} size={44} backgroundColor={colors.primaryTint} accessibilityLabel="Toggle language"/>) : null}
        {rightSlot}
      </View>
    </View>);
}
const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: colors.background,
        gap: spacing.sm,
    },
    left: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: spacing.sm,
    },
    right: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    langBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
});
