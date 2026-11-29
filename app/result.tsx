import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Bullet, Button, Callout, Card, Screen, text } from '@/components/ui';
import {
  GREENBOOK_URL,
  NAFDAC_COMPLAINTS_DISPLAY,
  NAFDAC_COMPLAINTS_TEL,
} from '@/constants/nafdac';
import { colors } from '@/constants/theme';
import { normalizeNrn } from '@/lib/nrn';
import { saveCheck, type Outcome } from '@/lib/storage';

export default function ResultScreen() {
  const params = useLocalSearchParams<{ nrn?: string }>();
  const nrn = params.nrn ? normalizeNrn(params.nrn) : null;

  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  if (!nrn) {
    return (
      <Screen>
        <Callout tone="danger" title="No valid number">
          This page needs a NAFDAC number such as 04-0758.
        </Callout>
        <Button label="Check a medicine" onPress={() => router.replace('/check')} />
      </Screen>
    );
  }

  const openGreenbook = async () => {
    try {
      await Clipboard.setStringAsync(nrn);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    await Linking.openURL(GREENBOOK_URL);
    setOpened(true);
  };

  const record = async (value: Outcome) => {
    setSaving(true);
    try {
      await saveCheck(nrn, value);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    } finally {
      setOutcome(value);
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Card style={styles.numberCard}>
        <Text style={text.label}>NAFDAC number</Text>
        <Text style={styles.number} selectable>
          {nrn}
        </Text>
      </Card>

      <Card>
        <Text style={text.h2}>Look it up in the NAFDAC Greenbook</Text>
        <Text style={text.body}>
          The Greenbook is NAFDAC’s official list of registered medicines. Search it for this
          number, then compare the result with your pack.
        </Text>
        <Button
          label="Copy number and open Greenbook"
          icon="external-link"
          onPress={openGreenbook}
        />
        {opened && (
          <Text style={text.muted}>
            {copied
              ? `${nrn} is copied. Paste it into the Greenbook search box.`
              : `Type ${nrn} into the Greenbook search box.`}
          </Text>
        )}
      </Card>

      {outcome === null ? (
        <Card>
          <Text style={text.h2}>What did the Greenbook show?</Text>
          <Text style={text.muted}>
            Count it as listed only if the product name, strength and manufacturer all match your
            pack.
          </Text>
          <Button
            label="Listed, and the details match"
            icon="check"
            onPress={() => record('listed')}
            loading={saving}
          />
          <Button
            label="Not listed, or details don’t match"
            icon="times"
            variant="secondary"
            onPress={() => record('not_listed')}
            disabled={saving}
          />
        </Card>
      ) : outcome === 'listed' ? (
        <Callout tone="ok" title="Registered with NAFDAC">
          <Text style={styles.calloutText}>
            NAFDAC has registered a product with this number. That is a good sign, but fake packs
            sometimes copy real numbers, so also:
          </Text>
          <Bullet>Check the expiry date and that the seal is unbroken.</Bullet>
          <Bullet>Look for poor printing, spelling mistakes or a different pack design.</Bullet>
          <Bullet>
            Buy from a licensed pharmacy, and ask the pharmacist if anything seems off.
          </Bullet>
        </Callout>
      ) : (
        <Callout tone="danger" title="Don’t take it yet">
          <Text style={styles.calloutText}>
            If the number isn’t in the Greenbook, or the details don’t match, the product may be
            unregistered or falsified.
          </Text>
          <Bullet>Show the pack to a pharmacist before using it.</Bullet>
          <Bullet>
            Report it to NAFDAC on{'\u00A0'}
            {NAFDAC_COMPLAINTS_DISPLAY.replace(/-/g, '\u2011')}.
          </Bullet>
          <View style={styles.reportButton}>
            <Button
              label="Call NAFDAC"
              icon="phone"
              variant="danger"
              onPress={() => Linking.openURL(NAFDAC_COMPLAINTS_TEL)}
            />
          </View>
        </Callout>
      )}

      {saveFailed && (
        <Callout tone="warn">This check couldn’t be saved to your history on this device.</Callout>
      )}

      {outcome !== null && (
        <View style={styles.actions}>
          <Button label="Check another medicine" onPress={() => router.replace('/check')} />
          <Button
            label="View history"
            variant="secondary"
            onPress={() => router.replace('/history')}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  numberCard: { alignItems: 'center', gap: 4 },
  number: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: 2,
    fontVariant: ['tabular-nums'],
  },
  calloutText: { fontSize: 15, lineHeight: 22, color: colors.ink, marginBottom: 4 },
  reportButton: { marginTop: 8 },
  actions: { gap: 12 },
});
