import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { DEFAULT_COLOR_PALETTE_STARTERS } from '../constants/catalog';
import { formatHexInput, isValidHex } from '../utils/formatters';

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const safe = isValidHex(hex) ? hex : '#22D3EE';
  const r = parseInt(safe.slice(1, 3), 16) / 255;
  const g = parseInt(safe.slice(3, 5), 16) / 255;
  const b = parseInt(safe.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h: h * 360, s, v };
}

function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const hp = ((h % 360) + 360) % 360 / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp >= 0 && hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = v - c;
  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

interface SingleColorSlotProps {
  index: number;
  value: string;
  confirmed: boolean;
  onChange: (hex: string) => void;
  onRemove?: () => void;
}

function SingleColorSlot({ index, value, confirmed, onChange, onRemove }: SingleColorSlotProps) {
  const [hexDraft, setHexDraft] = useState(value);
  const padRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const hsv = hexToHsv(value);

  useEffect(() => {
    setHexDraft(value);
  }, [value]);

  const updateFromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    const next = hsvToHex(hsv.h, s, v);
    setHexDraft(next);
    onChange(next);
  };

  const handleHexChange = (raw: string) => {
    const formatted = formatHexInput(raw);
    setHexDraft(formatted);
    if (isValidHex(formatted)) {
      onChange(formatted);
    }
  };

  return (
    <div className="rounded-xl border border-[#262C3D] bg-[#0E1016] p-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-xs font-medium text-[#C5CDDF]">
          Rəng {index + 1}
          {!confirmed && index === 0 ? ' (seçim edəndə 2-ci açılacaq)' : ''}
        </span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="cursor-pointer rounded p-1 text-[#7D879F] hover:text-rose-300 transition-colors"
            aria-label={`Rəng ${index + 1} sil`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Interactive mouse & touch SV pad */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromPointer(e);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) updateFromPointer(e);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative mb-3 h-28 w-full cursor-crosshair touch-none overflow-hidden rounded-lg border border-white/10"
        style={{
          backgroundColor: `hsl(${hsv.h}, 100%, 50%)`,
          backgroundImage:
            'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
        }}
        aria-label={`Rəng ${index + 1} sahəsi`}
      >
        <span
          className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
          style={{
            left: `${hsv.s * 100}%`,
            top: `${(1 - hsv.v) * 100}%`,
            backgroundColor: value,
          }}
        />
      </div>

      {/* Hue slider */}
      <input
        type="range"
        min={0}
        max={359}
        value={Math.round(hsv.h)}
        onChange={(e) => {
          const next = hsvToHex(Number(e.target.value), hsv.s || 0.75, hsv.v || 0.85);
          setHexDraft(next);
          onChange(next);
        }}
        aria-label={`Rəng ${index + 1} tonu`}
        className="mb-3 h-2.5 w-full cursor-pointer appearance-none rounded-full"
        style={{
          background:
            'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
        }}
      />

      {/* Native picker + Hex code input */}
      <div className="flex items-center gap-2">
        <label className="relative h-9 w-10 cursor-pointer overflow-hidden rounded-md border border-[#2E364A] shrink-0">
          <input
            type="color"
            value={isValidHex(value) ? value : '#22D3EE'}
            onChange={(e) => {
              const next = e.target.value.toUpperCase();
              setHexDraft(next);
              onChange(next);
            }}
            className="absolute -inset-2 h-14 w-14 cursor-pointer border-0 bg-transparent p-0"
            aria-label={`Rəng ${index + 1} seçici`}
          />
        </label>
        <input
          type="text"
          value={hexDraft}
          onChange={(e) => handleHexChange(e.target.value)}
          onBlur={() => setHexDraft(value)}
          maxLength={7}
          placeholder="#22D3EE"
          className="w-full rounded-md border border-[#2A3142] bg-[#141720] px-2.5 py-1.5 font-mono text-sm text-white uppercase focus:border-[#22D3EE] focus:outline-none"
        />
      </div>
    </div>
  );
}

interface ColorProgressivePickerProps {
  colors: string[];
  selectedCount: number;
  onSelectColor: (index: number, hex: string) => void;
  onRemoveColor: (index: number) => void;
}

/**
 * Starts with 1 color slot. Selecting color 1 unlocks color 2, color 2 unlocks 3, color 3 unlocks 4.
 * Maximum 4 colors — 5th slot never appears.
 */
export function ColorProgressivePicker({
  colors,
  selectedCount,
  onSelectColor,
  onRemoveColor,
}: ColorProgressivePickerProps) {
  const visibleCount = Math.min(4, Math.max(1, selectedCount + 1));
  const indices = Array.from({ length: visibleCount }, (_, i) => i);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs text-[#9BA3B8]">
          Maksimum 4 rəng seçə bilərsiniz (hazırda {Math.min(selectedCount, 4)} / 4 seçilib)
        </span>
        {selectedCount > 0 && (
          <div className="flex items-center gap-1.5">
            {colors.slice(0, selectedCount).map((hex, i) => (
              <span
                key={i}
                className="h-4 w-4 rounded border border-white/20"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {indices.map((i) => (
          <SingleColorSlot
            key={i}
            index={i}
            value={colors[i] ?? DEFAULT_COLOR_PALETTE_STARTERS[i]}
            confirmed={i < selectedCount}
            onChange={(hex) => onSelectColor(i, hex)}
            onRemove={i < selectedCount && selectedCount > 1 ? () => onRemoveColor(i) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
