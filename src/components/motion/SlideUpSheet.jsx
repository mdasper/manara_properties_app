import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { SlideInDown, SlideOutDown, FadeIn, FadeOut } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { colors, radius, shadows, spacing } from '../../theme';
import { durations } from '../../theme/motion';
export function SlideUpSheet({ visible, onClose, children }) {
    return (<Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.root}>
        <Animated.View entering={FadeIn.duration(durations.micro)} exiting={FadeOut.duration(durations.micro)} style={StyleSheet.absoluteFill}>
          <BlurView intensity={18} tint="dark" style={StyleSheet.absoluteFill}/>
          <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={onClose}/>
        </Animated.View>

        <Animated.View entering={SlideInDown.duration(durations.standard)} exiting={SlideOutDown.duration(durations.micro)} style={styles.sheet}>
          <View style={styles.handle}/>
          {children}
        </Animated.View>
      </View>
    </Modal>);
}
const styles = StyleSheet.create({
    root: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: colors.surface,
        borderTopLeftRadius: radius.xl,
        borderTopRightRadius: radius.xl,
        padding: spacing.lg,
        paddingTop: spacing.sm,
        ...shadows.lg,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: radius.full,
        backgroundColor: colors.border,
        alignSelf: 'center',
        marginBottom: spacing.md,
    },
});
