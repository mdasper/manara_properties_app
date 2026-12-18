import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing } from '../../src/theme';
import { AppText, Card, ScreenHeader } from '../../src/components/ui';
export default function ManagerSectionScreen() {
    const { section } = useLocalSearchParams();
    const router = useRouter();
    const title = (section ?? 'Section').replace('-', ' ').toUpperCase();
    return (<SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={title} onBack={() => router.back()}/>
      <View style={{ padding: spacing.md }}>
        <Card>
          <AppText variant="heading">{title}</AppText>
          <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 4 }}>
            Stacked Manager route placeholder.
          </AppText>
        </Card>
      </View>
    </SafeAreaView>);
}
