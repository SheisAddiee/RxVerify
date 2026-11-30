import type { Worker } from 'tesseract.js';

let workerPromise: Promise<Worker> | null = null;
let progressListener: ((progress: number) => void) | null = null;

/**
 * Tesseract.js runs entirely in the browser. On first use it downloads the
 * OCR engine and English language data (about 10 MB), which the browser then
 * caches. The photo itself never leaves the device.
 */
function getWorker(): Promise<Worker> {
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
        workerPromise = null; // allow a retry, e.g. once the connection is back
        throw error;
      });
  }
  return workerPromise;
}

/** Reads all text from an image file or URL. */
export async function recognizeText(
  image: File | Blob | string,
  onProgress?: (progress: number) => void,
): Promise<string> {
  const worker = await getWorker();
  progressListener = onProgress ?? null;
  try {
    const { data } = await worker.recognize(image);
    return data.text;
  } finally {
    progressListener = null;
  }
}
