import { Link, Stack } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Screen, text } from '@/components/ui';
import { colors } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Page not found' }} />
      <Screen>
        <Text style={text.h2}>This page doesn’t exist.</Text>
        <Link href="/" style={styles.link}>
          Go to the home screen
        </Link>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  link: { color: colors.brand, fontSize: 16, fontWeight: '600', paddingVertical: 8 },
});
