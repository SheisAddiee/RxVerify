import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bullet, Button, Callout, Card, Screen, text } from '@/components/ui';
import { colors } from '@/constants/theme';

const STEPS = [
  'Take or upload a photo of the pack, or type the NAFDAC number yourself.',
  'Confirm the number the app found.',
  'Look it up in the official NAFDAC Greenbook and record what you saw.',
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Screen>
        <View style={styles.hero}>
          <View style={styles.logo}>
            <FontAwesome name="medkit" size={28} color="#fff" />
          </View>
          <Text style={text.h1}>RxVerify</Text>
          <Text style={[text.body, styles.tagline]}>
            Check whether a medicine is registered with NAFDAC, using the registration number
            printed on its pack.
          </Text>
        </View>

        <Card>
          <Button label="Scan the pack" icon="camera" onPress={() => router.push('/check')} />
          <Button
            label="Type the number"
            icon="keyboard-o"
            variant="secondary"
            onPress={() => router.push({ pathname: '/check', params: { mode: 'type' } })}
          />
        </Card>

        <Card>
          <Text style={text.h2}>How it works</Text>
          {STEPS.map((step, i) => (
            <View key={step} style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{i + 1}</Text>
              </View>
              <Text style={[text.body, styles.stepText]}>{step}</Text>
            </View>
          ))}
        </Card>

        <Callout tone="warn" title="What this can and can't tell you">
          <Bullet>
            A listed number means NAFDAC registered a product with that number. It does not prove
            the pack in your hand is genuine, because fake packs can copy real numbers.
          </Bullet>
          <Bullet>RxVerify is not medical advice. Ask a pharmacist or doctor if unsure.</Bullet>
        </Callout>

        <Text style={[text.muted, styles.footer]}>
          Photos are read in your browser and never uploaded. History stays on this device.
        </Text>
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  hero: { alignItems: 'center', gap: 10, paddingTop: 16, paddingBottom: 4 },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagline: { textAlign: 'center', color: colors.muted },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: { color: colors.brandDark, fontWeight: '700', fontSize: 14 },
  stepText: { flex: 1 },
  footer: { textAlign: 'center' },
});
