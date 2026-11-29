import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Callout, Card, Screen, text } from '@/components/ui';
import { colors, radius } from '@/constants/theme';
import { extractNrns, normalizeNrn } from '@/lib/nrn';
import { OcrUnavailableError, recognizeText } from '@/lib/ocr';

type ReadState =
  | { kind: 'idle' }
  | { kind: 'reading'; progress: number }
  | { kind: 'done'; found: string[] }
  | { kind: 'error'; message: string };

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 1,
};

export default function CheckScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [read, setRead] = useState<ReadState>({ kind: 'idle' });
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const readPhoto = async (uri: string) => {
    setImageUri(uri);
    setRead({ kind: 'reading', progress: 0 });
    try {
      const ocrText = await recognizeText(uri, (progress) =>
        setRead({ kind: 'reading', progress }),
      );
      const found = extractNrns(ocrText);
      setRead({ kind: 'done', found });
      if (found.length > 0) {
        setInput(found[0]);
        setInputError(null);
      }
    } catch (error) {
      const message =
        error instanceof OcrUnavailableError
          ? error.message
          : "Couldn't read the photo. Check your connection (the first scan downloads the text reader) and try again, or type the number.";
      setRead({ kind: 'error', message });
    }
  };

  const pick = async (source: 'camera' | 'library') => {
    if (Platform.OS !== 'web' && source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setRead({
          kind: 'error',
          message: 'Camera access was denied. Upload a photo or type the number instead.',
        });
        return;
      }
    }
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS)
        : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
    if (!result.canceled && result.assets[0]) {
      await readPhoto(result.assets[0].uri);
    }
  };

  const submit = () => {
    const nrn = normalizeNrn(input);
    if (!nrn) {
      setInputError(
        'That doesn’t look like a NAFDAC number. It should look like 04-0758 or A11-0459.',
      );
      return;
    }
    router.push({ pathname: '/result', params: { nrn } });
  };

  const reading = read.kind === 'reading';

  return (
    <Screen>
      {mode !== 'type' && (
        <Card>
          <Text style={text.h2}>1. Photo of the pack</Text>
          <Text style={text.muted}>
            Get the side with “NAFDAC Reg. No.” in focus, in good light, filling most of the frame.
          </Text>

          {imageUri && (
            <Image
              source={{ uri: imageUri }}
              style={styles.preview}
              resizeMode="contain"
              accessibilityLabel="Photo of the medicine pack"
            />
          )}

          {reading && (
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{ now: Math.round(read.progress * 100), min: 0, max: 100 }}>
              <Text style={text.muted}>Reading text… {Math.round(read.progress * 100)}%</Text>
              <View style={styles.track}>
                <View style={[styles.bar, { width: `${Math.max(4, read.progress * 100)}%` }]} />
              </View>
            </View>
          )}

          {read.kind === 'error' && <Callout tone="danger">{read.message}</Callout>}

          {read.kind === 'done' && read.found.length === 0 && (
            <Callout tone="warn">
              No NAFDAC number found in that photo. Try a closer, sharper photo, or type it below.
            </Callout>
          )}

          {read.kind === 'done' && read.found.length > 1 && (
            <View style={styles.chips}>
              <Text style={text.muted}>Several numbers found. Tap the one next to “NAFDAC”:</Text>
              <View style={styles.chipRow}>
                {read.found.map((nrn) => (
                  <Pressable
                    key={nrn}
                    accessibilityRole="button"
                    onPress={() => {
                      setInput(nrn);
                      setInputError(null);
                    }}
                    style={[styles.chip, input === nrn && styles.chipActive]}>
                    <Text style={[styles.chipText, input === nrn && styles.chipTextActive]}>
                      {nrn}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          <Button
            label={imageUri ? 'Take another photo' : 'Take a photo'}
            icon="camera"
            onPress={() => pick('camera')}
            disabled={reading}
          />
          <Button
            label="Upload a photo"
            icon="upload"
            variant="secondary"
            onPress={() => pick('library')}
            disabled={reading}
          />
        </Card>
      )}

      <Card>
        <Text style={text.h2}>{mode === 'type' ? 'NAFDAC number' : '2. Confirm the number'}</Text>
        <Text style={text.muted}>
          {mode === 'type'
            ? 'Type the number printed after “NAFDAC Reg. No.” on the pack.'
            : 'Check it against the pack and correct it if needed. Photos can be misread.'}
        </Text>
        <TextInput
          value={input}
          onChangeText={(value) => {
            setInput(value);
            setInputError(null);
          }}
          onSubmitEditing={submit}
          placeholder="e.g. A11-0459"
          placeholderTextColor={colors.muted}
          autoCapitalize="characters"
          autoCorrect={false}
          autoFocus={mode === 'type'}
          returnKeyType="go"
          accessibilityLabel="NAFDAC registration number"
          style={[styles.input, inputError && styles.inputError]}
        />
        {inputError && <Text style={styles.errorText}>{inputError}</Text>}
        <Button
          label="Continue"
          icon="arrow-right"
          onPress={submit}
          disabled={!input.trim() || reading}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: '100%',
    height: 220,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.brandTint,
    overflow: 'hidden',
    marginTop: 6,
  },
  bar: { height: 8, backgroundColor: colors.brand },
  chips: { gap: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { borderColor: colors.brand, backgroundColor: colors.brandTint },
  chipText: { fontSize: 15, fontWeight: '600', color: colors.ink, fontVariant: ['tabular-nums'] },
  chipTextActive: { color: colors.brandDark },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 1,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  inputError: { borderColor: colors.danger },
  errorText: { color: colors.danger, fontSize: 14 },
});
