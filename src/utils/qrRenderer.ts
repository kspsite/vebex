import QRCode from 'qrcode';
import type { QrShapeId } from '../types/vebex';

// Small iconic 9x9 matrix resembling the preview thumbnails in the user's screenshot
export const PREVIEW_MATRIX: number[][] = [
  [1, 0, 0, 0, 0, 1, 0, 1, 0],
  [1, 0, 0, 0, 1, 0, 1, 1, 1],
  [0, 1, 1, 0, 1, 1, 0, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 0, 1],
  [1, 1, 0, 1, 1, 0, 0, 0, 1],
  [0, 1, 0, 0, 0, 0, 0, 1, 1],
  [1, 1, 0, 1, 0, 0, 0, 1, 1],
  [0, 0, 0, 1, 1, 1, 0, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
];

function isDark(matrix: boolean[][], r: number, c: number): boolean {
  if (r < 0 || c < 0 || r >= matrix.length || c >= matrix[0].length) return false;
  return matrix[r][c];
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tl: number,
  tr: number,
  br: number,
  bl: number
) {
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

function drawDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
}

function drawChamfer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  tl: number,
  tr: number,
  br: number,
  bl: number
) {
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + s - tr, y);
  ctx.lineTo(x + s, y + tr);
  ctx.lineTo(x + s, y + s - br);
  ctx.lineTo(x + s - br, y + s);
  ctx.lineTo(x + bl, y + s);
  ctx.lineTo(x, y + s - bl);
  ctx.lineTo(x, y + tl);
  ctx.closePath();
}

function drawModule(
  ctx: CanvasRenderingContext2D,
  shape: QrShapeId,
  matrix: boolean[][],
  r: number,
  c: number,
  x: number,
  y: number,
  s: number
) {
  const n = isDark(matrix, r - 1, c);
  const so = isDark(matrix, r + 1, c);
  const e = isDark(matrix, r, c + 1);
  const w = isDark(matrix, r, c - 1);
  const cx = x + s / 2;
  const cy = y + s / 2;
  const rad = s * 0.44;
  const sm = s * 0.24;

  switch (shape) {
    case 'square': {
      ctx.fillRect(x, y, s + 0.35, s + 0.35);
      break;
    }
    case 'mosaic-tilt': {
      const seed = Math.sin((r + 1) * 12.9898 + (c + 1) * 78.233) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const angle = (frac - 0.5) * 0.34;
      const scale = 0.84;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillRect((-s * scale) / 2, (-s * scale) / 2, s * scale, s * scale);
      ctx.restore();
      break;
    }
    case 'dots-small': {
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'dots-large': {
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.49, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'h-bars-dots': {
      const padY = s * 0.12;
      const h = s - padY * 2;
      const tl = w ? 0 : h / 2;
      const bl = w ? 0 : h / 2;
      const tr = e ? 0 : h / 2;
      const br = e ? 0 : h / 2;
      drawRoundedRectPath(ctx, x, y + padY, s + (e ? 0.4 : 0), h, tl, tr, br, bl);
      ctx.fill();
      break;
    }
    case 'v-bars-dots': {
      const padX = s * 0.12;
      const wdt = s - padX * 2;
      const tl = n ? 0 : wdt / 2;
      const tr = n ? 0 : wdt / 2;
      const bl = so ? 0 : wdt / 2;
      const br = so ? 0 : wdt / 2;
      drawRoundedRectPath(ctx, x + padX, y, wdt, s + (so ? 0.4 : 0), tl, tr, br, bl);
      ctx.fill();
      break;
    }
    case 'rounded-liquid': {
      const tl = !n && !w ? rad : 0;
      const tr = !n && !e ? rad : 0;
      const br = !so && !e ? rad : 0;
      const bl = !so && !w ? rad : 0;
      drawRoundedRectPath(ctx, x, y, s + 0.35, s + 0.35, tl, tr, br, bl);
      ctx.fill();
      break;
    }
    case 'chamfer-diag': {
      const cut = s * 0.34;
      drawChamfer(ctx, x, y, s + 0.3, !n && !w ? cut : 0, 0, !so && !e ? cut : 0, 0);
      ctx.fill();
      break;
    }
    case 'chamfer-alt': {
      const cut = s * 0.34;
      const even = (r + c) % 2 === 0;
      drawChamfer(
        ctx,
        x,
        y,
        s + 0.3,
        even && !n && !w ? cut : 0,
        !even && !n && !e ? cut : 0,
        even && !so && !e ? cut : 0,
        !even && !so && !w ? cut : 0
      );
      ctx.fill();
      break;
    }
    case 'soft-wave': {
      const big = s * 0.52;
      const tl = !n && !w ? big : 0;
      const br = !so && !e ? big : 0;
      const tr = !n && !e ? sm : 0;
      const bl = !so && !w ? sm : 0;
      drawRoundedRectPath(ctx, x, y, s + 0.3, s + 0.3, tl, tr, br, bl);
      ctx.fill();
      break;
    }
    case 'heavy-liquid': {
      const big = s * 0.48;
      const tl = !n && !w ? big : 0;
      const tr = !n && !e ? big : 0;
      const br = !so && !e ? big : 0;
      const bl = !so && !w ? big : 0;
      drawRoundedRectPath(ctx, x, y, s + 0.45, s + 0.45, tl, tr, br, bl);
      ctx.fill();
      break;
    }
    case 'mixed-round-square': {
      if (!n && !so && !e && !w) {
        ctx.fillRect(x + s * 0.08, y + s * 0.08, s * 0.84, s * 0.84);
      } else {
        drawRoundedRectPath(ctx, x, y, s + 0.35, s + 0.35, !n && !w ? rad : 0, !n && !e ? rad : 0, !so && !e ? rad : 0, !so && !w ? rad : 0);
        ctx.fill();
      }
      break;
    }
    case 'mixed-round-dot': {
      if (!n && !so && !e && !w) {
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawRoundedRectPath(ctx, x, y, s + 0.35, s + 0.35, !n && !w ? rad : 0, !n && !e ? rad : 0, !so && !e ? rad : 0, !so && !w ? rad : 0);
        ctx.fill();
      }
      break;
    }
    case 'bevel-ribbon': {
      const cut = s * 0.28;
      drawChamfer(ctx, x, y, s + 0.35, !n && !w ? cut : 0, !n && !e ? cut : 0, !so && !e ? cut : 0, !so && !w ? cut : 0);
      ctx.fill();
      break;
    }
    case 'bevel-dot': {
      if (!n && !so && !e && !w) {
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const cut = s * 0.28;
        drawChamfer(ctx, x, y, s + 0.35, !n && !w ? cut : 0, !n && !e ? cut : 0, !so && !e ? cut : 0, !so && !w ? cut : 0);
        ctx.fill();
      }
      break;
    }
    case 'heavy-bevel-vbar': {
      const cut = s * 0.32;
      drawChamfer(ctx, x, y, s + 0.35, !n ? cut * 0.6 : 0, !n ? cut * 0.6 : 0, !so ? cut : 0, !so ? cut : 0);
      ctx.fill();
      break;
    }
    case 'heavy-round-square': {
      if (!n && !so && !e && !w) {
        drawRoundedRectPath(ctx, x + s * 0.05, y + s * 0.05, s * 0.9, s * 0.9, s * 0.22, s * 0.22, s * 0.22, s * 0.22);
        ctx.fill();
      } else {
        drawRoundedRectPath(ctx, x, y, s + 0.35, s + 0.35, !n && !w ? s * 0.3 : 0, !n && !e ? s * 0.3 : 0, !so && !e ? s * 0.3 : 0, !so && !w ? s * 0.3 : 0);
        ctx.fill();
      }
      break;
    }
    case 'pixel-step': {
      if (!n && !so && !e && !w) {
        ctx.fillRect(x + s * 0.14, y + s * 0.14, s * 0.72, s * 0.72);
      } else {
        const cut = s * 0.24;
        drawChamfer(ctx, x, y, s + 0.3, !n && !w ? cut : 0, 0, !so && !e ? cut : 0, 0);
        ctx.fill();
      }
      break;
    }
    case 'step-round': {
      if (!n && !so && !e && !w) {
        ctx.beginPath();
        ctx.arc(cx, cy, s * 0.38, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const cut = s * 0.24;
        drawChamfer(ctx, x, y, s + 0.3, 0, !n && !e ? cut : 0, 0, !so && !w ? cut : 0);
        ctx.fill();
      }
      break;
    }
    case 'organic-fluid': {
      drawRoundedRectPath(
        ctx,
        x + s * 0.03,
        y + s * 0.03,
        s * 0.94,
        s * 0.94,
        !n && !w ? s * 0.45 : s * 0.08,
        !n && !e ? s * 0.12 : s * 0.3,
        !so && !e ? s * 0.45 : s * 0.08,
        !so && !w ? s * 0.12 : s * 0.3
      );
      ctx.fill();
      break;
    }
    case 'diamond-small': {
      drawDiamond(ctx, cx, cy, s * 0.36);
      ctx.fill();
      break;
    }
    case 'diamond-large': {
      drawDiamond(ctx, cx, cy, s * 0.54);
      ctx.fill();
      break;
    }
  }
}

export function isFinderCell(size: number, r: number, c: number): boolean {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= size - 7;
  const inBottomLeft = r >= size - 7 && c < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function drawFinderPattern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cellSize: number,
  color: string,
  shape: QrShapeId
) {
  const outer = cellSize * 7;
  const isRounded = [
    'dots-small',
    'dots-large',
    'h-bars-dots',
    'v-bars-dots',
    'rounded-liquid',
    'soft-wave',
    'heavy-liquid',
    'mixed-round-dot',
    'heavy-round-square',
    'organic-fluid',
  ].includes(shape);
  const isDiamond = shape === 'diamond-small' || shape === 'diamond-large';

  ctx.fillStyle = color;
  if (isRounded) {
    const rad = cellSize * 1.6;
    drawRoundedRectPath(ctx, x, y, outer, outer, rad, rad, rad, rad);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    const r2 = cellSize * 1.1;
    drawRoundedRectPath(ctx, x + cellSize, y + cellSize, cellSize * 5, cellSize * 5, r2, r2, r2, r2);
    ctx.fill();
    ctx.fillStyle = color;
    const r3 = cellSize * 0.8;
    drawRoundedRectPath(ctx, x + cellSize * 2, y + cellSize * 2, cellSize * 3, cellSize * 3, r3, r3, r3, r3);
    ctx.fill();
  } else if (isDiamond) {
    ctx.fillRect(x, y, outer, outer);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + cellSize, y + cellSize, cellSize * 5, cellSize * 5);
    ctx.fillStyle = color;
    drawDiamond(ctx, x + outer / 2, y + outer / 2, cellSize * 1.9);
    ctx.fill();
  } else {
    ctx.fillRect(x, y, outer, outer);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + cellSize, y + cellSize, cellSize * 5, cellSize * 5);
    ctx.fillStyle = color;
    ctx.fillRect(x + cellSize * 2, y + cellSize * 2, cellSize * 3, cellSize * 3);
  }
}

export async function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  params: {
    text: string;
    color: string;
    shape: QrShapeId;
    logoDataUrl?: string | null;
    size?: number;
    blurPreview?: boolean;
  }
): Promise<void> {
  const size = params.size ?? 320;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = size;
  canvas.height = size;

  const targetCanvas = params.blurPreview ? document.createElement('canvas') : canvas;
  targetCanvas.width = size;
  targetCanvas.height = size;
  const drawCtx = params.blurPreview ? targetCanvas.getContext('2d') : ctx;
  if (!drawCtx) return;

  const content = params.text.trim() || 'https://vebex.az';
  const qr = QRCode.create(content, {
    errorCorrectionLevel: params.logoDataUrl ? 'H' : 'M',
  });

  const count = qr.modules.size;
  const matrix: boolean[][] = Array.from({ length: count }, (_, r) =>
    Array.from({ length: count }, (_, c) => qr.modules.get(r, c) === 1)
  );

  // Quiet zone margin
  const margin = Math.round(size * 0.08);
  const drawArea = size - margin * 2;
  const cell = drawArea / count;

  drawCtx.fillStyle = '#FFFFFF';
  drawCtx.fillRect(0, 0, size, size);

  // Center logo clear zone
  const logoZoneRatio = params.logoDataUrl ? 0.24 : 0;
  const logoStart = Math.floor(count * (0.5 - logoZoneRatio / 2));
  const logoEnd = Math.ceil(count * (0.5 + logoZoneRatio / 2));

  drawCtx.fillStyle = params.color;
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (!matrix[r][c]) continue;
      if (isFinderCell(count, r, c)) continue;
      if (params.logoDataUrl && r >= logoStart && r < logoEnd && c >= logoStart && c < logoEnd) {
        continue;
      }
      drawModule(drawCtx, params.shape, matrix, r, c, margin + c * cell, margin + r * cell, cell);
    }
  }

  // Draw crisp finder eyes
  drawFinderPattern(drawCtx, margin, margin, cell, params.color, params.shape);
  drawFinderPattern(drawCtx, margin + (count - 7) * cell, margin, cell, params.color, params.shape);
  drawFinderPattern(drawCtx, margin, margin + (count - 7) * cell, cell, params.color, params.shape);

  // Optional center logo
  if (params.logoDataUrl) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const boxSize = drawArea * 0.22;
        const pad = boxSize * 0.1;
        const bx = (size - boxSize) / 2;
        const by = (size - boxSize) / 2;
        drawCtx.fillStyle = '#FFFFFF';
        drawRoundedRectPath(drawCtx, bx - pad, by - pad, boxSize + pad * 2, boxSize + pad * 2, 12, 12, 12, 12);
        drawCtx.fill();
        drawCtx.save();
        drawRoundedRectPath(drawCtx, bx, by, boxSize, boxSize, 8, 8, 8, 8);
        drawCtx.clip();
        drawCtx.drawImage(img, bx, by, boxSize, boxSize);
        drawCtx.restore();
        resolve();
      };
      img.onerror = () => resolve();
      img.src = params.logoDataUrl as string;
    });
  }

  // Blur the canvas pixels directly when unpaid so screenshots or saves cannot be scanned
  if (params.blurPreview) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.save();
    ctx.filter = 'blur(9px)';
    ctx.drawImage(targetCanvas, 0, 0);
    ctx.restore();

    // Subtle protective diagonal grid across the blurred preview
    ctx.save();
    ctx.strokeStyle = 'rgba(14, 16, 22, 0.12)';
    ctx.lineWidth = 2;
    for (let i = -size; i < size * 2; i += 28) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function renderQrPreviewThumbnail(canvas: HTMLCanvasElement, shape: QrShapeId, color = '#111827'): void {
  const size = 56;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = size;
  canvas.height = size;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);

  const count = PREVIEW_MATRIX.length;
  const boolMatrix = PREVIEW_MATRIX.map((row) => row.map((v) => v === 1));
  const pad = 6;
  const cell = (size - pad * 2) / (count - 1);

  ctx.fillStyle = color;
  for (let r = 0; r < count - 1; r += 1) {
    for (let c = 0; c < count - 1; c += 1) {
      if (!boolMatrix[r][c]) continue;
      drawModule(ctx, shape, boolMatrix, r, c, pad + c * cell, pad + r * cell, cell);
    }
  }
}
