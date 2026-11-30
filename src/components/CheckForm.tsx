'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

import { buttonClass, Callout, Card } from '@/components/ui';
import { extractNrns, normalizeNrn } from '@/lib/nrn';
import { recognizeText } from '@/lib/ocr';

type ReadState =
  | { kind: 'idle' }
  | { kind: 'reading'; progress: number }
  | { kind: 'done'; found: string[] }
  | { kind: 'error'; message: string };

export function CheckForm() {
  const router = useRouter();
  const typeOnly = useSearchParams().get('mode') === 'type';
  const inputId = useId();
  const errorId = useId();

  const cameraInput = useRef<HTMLInputElement>(null);
  const uploadInput = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [read, setRead] = useState<ReadState>({ kind: 'idle' });
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Free the previous photo's memory when it is replaced or the page closes.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const readPhoto = async (file: File) => {
    setPreviewUrl(URL.createObjectURL(file));
    setRead({ kind: 'reading', progress: 0 });
    try {
      const text = await recognizeText(file, (progress) => setRead({ kind: 'reading', progress }));
      const found = extractNrns(text);
      setRead({ kind: 'done', found });
      if (found.length > 0) {
        setValue(found[0]);
        setError(null);
      }
    } catch {
      setRead({
        kind: 'error',
        message:
          'Couldn’t read the photo. Check your connection (the first scan downloads the text reader) and try again, or type the number.',
      });
    }
  };

  const onFileChosen = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // let the same file be picked again
    if (file) void readPhoto(file);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nrn = normalizeNrn(value);
    if (!nrn) {
      setError('That doesn’t look like a NAFDAC number. It should look like 04-0758 or A11-0459.');
      return;
    }
    router.push(`/result/?nrn=${encodeURIComponent(nrn)}`);
  };

  const reading = read.kind === 'reading';
  const percent = reading ? Math.round(read.progress * 100) : 0;

  return (
    <>
      {!typeOnly && (
        <Card className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold">1. Photo of the pack</h2>
            <p className="text-muted">
              Get the side with “NAFDAC Reg. No.” in focus, in good light, filling most of the
              photo.
            </p>
          </div>

          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not optimisable
            <img
              src={previewUrl}
              alt="Photo of the medicine pack"
              className="bg-canvas h-56 w-full rounded-xl object-contain"
            />
          )}

          {reading && (
            <div aria-live="polite">
              <p className="text-muted text-sm">Reading text… {percent}%</p>
              <div
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Reading text from photo"
                className="bg-brand-tint mt-2 h-2 overflow-hidden rounded-full"
              >
                <div
                  className="bg-brand h-full transition-[width]"
                  style={{ width: `${Math.max(4, percent)}%` }}
                />
              </div>
            </div>
          )}

          {read.kind === 'error' && <Callout tone="danger">{read.message}</Callout>}

          {read.kind === 'done' && read.found.length === 0 && (
            <Callout tone="warn">
              No NAFDAC number found in that photo. Try a closer, sharper photo, or type it below.
            </Callout>
          )}

          {read.kind === 'done' && read.found.length > 1 && (
            <fieldset className="space-y-2">
              <legend className="text-muted mb-2">
                Several numbers found. Pick the one next to “NAFDAC”:
              </legend>
              <div className="flex flex-wrap gap-2">
                {read.found.map((nrn) => (
                  <button
                    key={nrn}
                    type="button"
                    aria-pressed={value === nrn}
                    onClick={() => {
                      setValue(nrn);
                      setError(null);
                    }}
                    className={`rounded-full border-2 px-4 py-1.5 font-semibold tabular-nums ${
                      value === nrn
                        ? 'border-brand bg-brand-tint text-brand-dark'
                        : 'border-line bg-white'
                    }`}
                  >
                    {nrn}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <input
            ref={cameraInput}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onFileChosen}
            className="hidden"
            tabIndex={-1}
            aria-hidden
          />
          <input
            ref={uploadInput}
            type="file"
            accept="image/*"
            onChange={onFileChosen}
            className="hidden"
            tabIndex={-1}
            aria-hidden
          />

          <div className="space-y-3">
            <button
              type="button"
              className={buttonClass('primary')}
              onClick={() => cameraInput.current?.click()}
              disabled={reading}
            >
              {previewUrl ? 'Take another photo' : 'Take a photo'}
            </button>
            <button
              type="button"
              className={buttonClass('secondary')}
              onClick={() => uploadInput.current?.click()}
              disabled={reading}
            >
              Upload a photo
            </button>
          </div>
        </Card>
      )}

      <Card>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="space-y-1">
            <h2 className="text-lg font-bold">
              <label htmlFor={inputId}>
                {typeOnly ? 'NAFDAC number' : '2. Confirm the number'}
              </label>
            </h2>
            <p className="text-muted">
              {typeOnly
                ? 'Type the number printed after “NAFDAC Reg. No.” on the pack.'
                : 'Check it against the pack and correct it if needed. Photos can be misread.'}
            </p>
          </div>
          <input
            id={inputId}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            placeholder="e.g. A11-0459"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            autoFocus={typeOnly}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={`placeholder:text-muted/70 min-h-12 w-full rounded-xl border-2 bg-white px-4 text-xl font-semibold tracking-wider uppercase tabular-nums outline-none placeholder:font-normal placeholder:tracking-normal placeholder:normal-case ${
              error ? 'border-danger' : 'border-line focus:border-brand'
            }`}
          />
          {error && (
            <p id={errorId} className="text-danger text-sm">
              {error}
            </p>
          )}
          <button
            type="submit"
            className={buttonClass('primary')}
            disabled={!value.trim() || reading}
          >
            Continue
          </button>
        </form>
      </Card>
    </>
  );
}
