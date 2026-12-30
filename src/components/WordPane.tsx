import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';

export type PaneSide =
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

const DOUBLE_TAP_THRESHOLD_MS = 320;

interface WordPaneProps {
  side: PaneSide;
  label: string;
  word: string;
  surfaceClassName: string;
  compact?: boolean;
  onChangeWord: (value: string) => void;
  onClear: () => void;
}

function getWordSizeClass(text: string, compact = false): string {
  const len = text.trim().length;
  if (compact) {
    if (len <= 4) {
      return 'text-[clamp(2.25rem,min(7vw,12dvh),6rem)] leading-[0.95]';
    }
    if (len <= 8) {
      return 'text-[clamp(1.85rem,min(5.5vw,9.5dvh),4.75rem)] leading-[0.98]';
    }
    if (len <= 13) {
      return 'text-[clamp(1.5rem,min(4.2vw,7.5dvh),3.75rem)] leading-[1.02]';
    }
    if (len <= 20) {
      return 'text-[clamp(1.25rem,min(3.2vw,6dvh),2.75rem)] leading-[1.06]';
    }
    return 'text-[clamp(1.05rem,min(2.5vw,4.5dvh),2rem)] leading-[1.1]';
  }

  if (len <= 4) {
    return 'text-[clamp(3.25rem,9vw,8.5rem)] leading-[0.95]';
  }
  if (len <= 8) {
    return 'text-[clamp(2.75rem,7vw,6.75rem)] leading-[0.98]';
  }
  if (len <= 13) {
    return 'text-[clamp(2.25rem,5.2vw,5rem)] leading-[1.02]';
  }
  if (len <= 20) {
    return 'text-[clamp(1.75rem,3.8vw,3.75rem)] leading-[1.06]';
  }
  return 'text-[clamp(1.5rem,3vw,2.75rem)] leading-[1.1]';
}

export function WordPane({
  side,
  label,
  word,
  surfaceClassName,
  compact = false,
  onChangeWord,
  onClear,
}: WordPaneProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [flashId, setFlashId] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const snapshotRef = useRef<string>(word);
  const lastTapRef = useRef<number>(0);

  const hasContent = word.trim().length > 0;

  useEffect(() => {
    if (isEditing && inputRef.current) {
      const input = inputRef.current;
      input.focus();
      const end = input.value.length;
      input.setSelectionRange(end, end);
    }
  }, [isEditing]);

  const startEditing = () => {
    snapshotRef.current = word;
    lastTapRef.current = 0;
    setIsFlashing(false);
    setIsEditing(true);
  };

  const triggerFlash = () => {
    setFlashId((prev) => prev + 1);
    setIsFlashing(true);
  };

  const handlePaneClick = (e: MouseEvent<HTMLButtonElement>) => {
    // Allow single keyboard activation (Enter / Space) to open editing directly
    if (e.detail === 0) {
      startEditing();
      return;
    }

    const now = Date.now();
    if (lastTapRef.current > 0 && now - lastTapRef.current <= DOUBLE_TAP_THRESHOLD_MS) {
      startEditing();
      return;
    }

    lastTapRef.current = now;
    triggerFlash();
  };

  const finishEditing = () => {
    setIsEditing(false);
  };

  const cancelEditing = () => {
    onChangeWord(snapshotRef.current);
    setIsEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      finishEditing();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditing();
    }
  };

  return (
    <section
      aria-label={`${label} word panel`}
      className={`relative flex h-full min-h-0 min-w-0 flex-col justify-between overflow-hidden transition-colors duration-200 ${
        compact ? 'p-4 sm:p-6 lg:p-8' : 'p-5 sm:p-8 lg:p-12'
      } ${surfaceClassName}`}
    >
      {/* Single-tap light-up flash overlay */}
      {isFlashing && (
        <div
          key={flashId}
          aria-hidden="true"
          onAnimationEnd={() => setIsFlashing(false)}
          className="pointer-events-none absolute inset-0 bg-[#FEF08A] animate-pane-flash"
        />
      )}

      {/* Full-pane tap target behind header controls when viewing */}
      {!isEditing && (
        <button
          type="button"
          onClick={handlePaneClick}
          aria-label={
            hasContent
              ? `Double-tap to edit ${label.toLowerCase()} word: ${word}`
              : `Double-tap to add ${label.toLowerCase()} word`
          }
          className="absolute inset-0 z-0 h-full w-full cursor-pointer touch-manipulation select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900"
        />
      )}

      {/* Quiet unboxed pane header */}
      <div className="pointer-events-none relative z-10 flex min-h-6 items-center justify-end gap-4 shrink-0">
        {hasContent && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              lastTapRef.current = 0;
              onClear();
              if (isEditing) {
                inputRef.current?.focus();
              }
            }}
            aria-label={`Clear ${label.toLowerCase()} word`}
            className="pointer-events-auto text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 rounded px-1.5 py-0.5 whitespace-nowrap shrink-0"
          >
            Clear
          </button>
        )}
      </div>

      {/* Center word display / inline editor */}
      <div
        className={`relative z-10 flex flex-1 min-h-0 min-w-0 items-center justify-center px-2 py-2 sm:py-4 ${
          isEditing ? '' : 'pointer-events-none select-none'
        }`}
      >
        {isEditing ? (
          <div className="flex w-full max-w-2xl flex-col items-center">
            <input
              ref={inputRef}
              id={`word-input-${side}`}
              type="text"
              value={word}
              onChange={(e) => onChangeWord(e.target.value)}
              onBlur={finishEditing}
              onKeyDown={handleKeyDown}
              placeholder="Type a word"
              aria-label={`${label} word`}
              autoComplete="off"
              spellCheck={true}
              className={`w-full bg-transparent text-center font-display font-bold tracking-tight text-zinc-900 placeholder:text-zinc-300 border-b-2 border-zinc-900 pb-2 focus:outline-none ${getWordSizeClass(
                word || 'Word',
                compact
              )}`}
            />
          </div>
        ) : hasContent ? (
          <span
            className={`font-display font-bold tracking-tight text-balance break-words max-w-full text-center text-zinc-900 ${getWordSizeClass(
              word,
              compact
            )}`}
          >
            {word}
          </span>
        ) : (
          <span
            className={`font-display font-medium tracking-tight text-zinc-300 text-center text-balance ${
              compact ? 'text-lg sm:text-2xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            Double-tap to add a word
          </span>
        )}
      </div>

      {/* Quiet inline hint */}
      <div className="pointer-events-none relative z-10 flex justify-center shrink-0">
        <span className="text-xs text-zinc-400 select-none">
          {isEditing ? 'Press Enter to save · Esc to cancel' : 'Double-tap to edit'}
        </span>
      </div>
    </section>
  );
}
