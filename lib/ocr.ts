import { Platform } from 'react-native';
import type { Worker } from 'tesseract.js';

export class OcrUnavailableError extends Error {
  constructor() {
    super('Reading text from photos only works in the web version. Type the number instead.');
    this.name = 'OcrUnavailableError';
  }
}

let workerPromise: Promise<Worker> | null = null;
let progressListener: ((progress: number) => void) | null = null;

/**
 * Tesseract.js runs entirely in the browser. On first use it downloads the
 * OCR engine and English language data (about 10 MB), then caches them.
 * The photo itself never leaves the device.
 */
async function getWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = import('tesseract.js')
      .then(({ createWorker }) =>
        createWorker('eng', 1, {
          logger: (m) => {
            if (m.status === 'recognizing text') progressListener?.(m.progress);
          },
        }),
      )
      .catch((error: unknown) => {
        workerPromise = null; // allow a retry, e.g. after the connection comes back
        throw error;
      });
  }
  return workerPromise;
}

/** Reads all text from an image URI (blob:, data: or http(s): URL). */
export async function recognizeText(
  imageUri: string,
  onProgress?: (progress: number) => void,
): Promise<string> {
  if (Platform.OS !== 'web') throw new OcrUnavailableError();

  const worker = await getWorker();
  progressListener = onProgress ?? null;
  try {
    const { data } = await worker.recognize(imageUri);
    return data.text;
  } finally {
    progressListener = null;
  }
}
