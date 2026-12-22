import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  RotateCcw,
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  ZoomIn,
  ZoomOut,
  Check,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  Crosshair,
  Grid3X3,
  Circle,
  EyeOff,
} from 'lucide-react';
import { isMediaRef } from '../utils/urlHelpers';
import { dataUrlToFile, resolveMediaUrl } from '../firebase/media';

export type AspectPresetKey = '16:10' | '4:5' | '16:9' | '4:3' | '1:1' | 'free';
type ExportFormat = 'auto' | 'image/jpeg' | 'image/webp' | 'image/png';
type GuideMode = 'thirds' | 'circle' | 'none';

interface AspectPreset {
  key: AspectPresetKey;
  label: string;
  ratio: number | null; // width / height, null = original image ratio
  hint: string;
}

const ASPECT_PRESETS: AspectPreset[] = [
  { key: '16:10', label: '16:10 Card', ratio: 16 / 10, hint: 'Matches project cards' },
  { key: '4:5', label: '4:5 Portrait', ratio: 4 / 5, hint: 'Matches homepage portrait' },
  { key: '16:9', label: '16:9 Wide', ratio: 16 / 9, hint: 'Matches blog featured header' },
  { key: '4:3', label: '4:3 Cert', ratio: 4 / 3, hint: 'Matches certificate cards' },
  { key: '1:1', label: '1:1 Square', ratio: 1, hint: 'Square avatar or social crop' },
  { key: 'free', label: 'Original', ratio: null, hint: 'Keeps native aspect ratio' },
];

const BG_OPTIONS = [
  { value: '#ffffff', label: 'White' },
  { value: '#f2f2ef', label: 'Paper' },
  { value: '#0d0f12', label: 'Dark' },
];

/**
 * Fetches an existing image URL as a File so saved images can be re-cropped
 * directly inside ImageCropModal. Throws a friendly error if CORS blocks reading.
 */
export async function fetchImageAsFile(url: string, fallbackName = 'image'): Promise<File> {
  if (isMediaRef(url)) {
    const dataUrl = await resolveMediaUrl(url);
    if (!dataUrl) {
      throw new Error('Could not load the saved image for editing.');
    }
    return dataUrlToFile(dataUrl, fallbackName);
  }

  let response: Response;
  try {
    response = await fetch(url, { mode: 'cors' });
  } catch {
    throw new Error('This image host blocks direct editing. Upload the file from your device instead.');
  }
  if (!response.ok) {
    throw new Error('Could not load the current image for editing.');
  }
  const blob = await response.blob();
  if (!blob.type.startsWith('image/')) {
    throw new Error('The URL does not point to an editable image.');
  }
  const ext = blob.type.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
  return new File([blob], `${fallbackName}.${ext}`, { type: blob.type });
}

interface ImageCropModalProps {
  file: File;
  defaultAspect?: AspectPresetKey;
  title?: string;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void | Promise<void>;
}

export function ImageCropModal({
  file,
  defaultAspect = '16:10',
  title = 'Crop & Adjust Image',
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [aspectKey, setAspectKey] = useState<AspectPresetKey>(defaultAspect);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [format, setFormat] = useState<ExportFormat>('auto');
  const [quality, setQuality] = useState<number>(90);
  const [guideMode, setGuideMode] = useState<GuideMode>(defaultAspect === '4:5' ? 'circle' : 'thirds');
  const [exporting, setExporting] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Load selected file as object URL
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
    };
    img.src = url;
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  // Escape to close & arrow keys to nudge framing cleanly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (exporting) return;
      if (e.key === 'Escape') {
        onCancel();
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;

      const step = e.shiftKey ? 0.005 : 0.02;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setOffset((o) => ({ ...o, x: Math.max(-1.2, o.x - step) }));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setOffset((o) => ({ ...o, x: Math.min(1.2, o.x + step) }));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setOffset((o) => ({ ...o, y: Math.max(-1.2, o.y - step) }));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setOffset((o) => ({ ...o, y: Math.min(1.2, o.y + step) }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel, exporting]);

  // Effective source dimensions considering 90/270 rotation
  const effectiveSource = useMemo(() => {
    if (!imgEl) return { w: 1, h: 1 };
    const swapped = Math.abs(rotation) % 180 === 90;
    return swapped
      ? { w: imgEl.naturalHeight, h: imgEl.naturalWidth }
      : { w: imgEl.naturalWidth, h: imgEl.naturalHeight };
  }, [imgEl, rotation]);

  const activePreset = useMemo(
    () => ASPECT_PRESETS.find((p) => p.key === aspectKey) || ASPECT_PRESETS[0],
    [aspectKey],
  );

  const activeRatio = useMemo(() => {
    if (activePreset.ratio) return activePreset.ratio;
    return effectiveSource.w / effectiveSource.h || 16 / 10;
  }, [activePreset, effectiveSource]);

  // Output pixel dimensions (crisp, capped at 1600px max edge for fast storage & loading)
  const outputSize = useMemo(() => {
    const maxEdge = 1600;
    if (activeRatio >= 1) {
      return { w: maxEdge, h: Math.round(maxEdge / activeRatio) };
    }
    return { w: Math.round(maxEdge * activeRatio), h: maxEdge };
  }, [activeRatio]);

  // Draw helper shared by live preview and final export
  const renderToCanvas = useCallback(
    (canvas: HTMLCanvasElement, targetW: number, targetH: number) => {
      if (!imgEl) return;
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, targetW, targetH);

      const scaleX = targetW / effectiveSource.w;
      const scaleY = targetH / effectiveSource.h;
      const baseScale =
        fitMode === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
      const totalScale = baseScale * zoom;

      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      ctx.translate(targetW / 2 + offset.x * targetW, targetH / 2 + offset.y * targetH);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -totalScale : totalScale, flipV ? -totalScale : totalScale);

      ctx.drawImage(
        imgEl,
        -imgEl.naturalWidth / 2,
        -imgEl.naturalHeight / 2,
        imgEl.naturalWidth,
        imgEl.naturalHeight,
      );
      ctx.restore();
    },
    [imgEl, bgColor, effectiveSource, fitMode, zoom, brightness, contrast, offset, rotation, flipH, flipV],
  );

  // Live preview render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    const previewMax = 720;
    const pw = activeRatio >= 1 ? previewMax : Math.round(previewMax * activeRatio);
    const ph = activeRatio >= 1 ? Math.round(previewMax / activeRatio) : previewMax;
    renderToCanvas(canvas, pw, ph);
  }, [imgEl, activeRatio, renderToCanvas]);

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBrightness(100);
    setContrast(100);
    setFitMode('cover');
    setFormat('auto');
    setQuality(90);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = (e.clientX - dragRef.current.startX) / rect.width;
    const dy = (e.clientY - dragRef.current.startY) / rect.height;
    setOffset({
      x: Math.max(-1.2, Math.min(1.2, dragRef.current.origX + dx)),
      y: Math.max(-1.2, Math.min(1.2, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setZoom((prev) => Math.round(Math.max(0.5, Math.min(3, prev + delta)) * 100) / 100);
  };

  const resolvedMimeType = useMemo(() => {
    if (format !== 'auto') return format;
    return file.type === 'image/png' && fitMode === 'contain' ? 'image/png' : 'image/jpeg';
  }, [format, file.type, fitMode]);

  const handleConfirm = async () => {
    if (!imgEl) return;
    setExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      renderToCanvas(exportCanvas, outputSize.w, outputSize.h);
      const blob = await new Promise<Blob | null>((resolve) =>
        exportCanvas.toBlob(resolve, resolvedMimeType, quality / 100),
      );
      if (!blob) throw new Error('Could not export cropped image.');

      const ext =
        resolvedMimeType === 'image/png'
          ? 'png'
          : resolvedMimeType === 'image/webp'
            ? 'webp'
            : 'jpg';
      const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
      const croppedFile = new File([blob], `${baseName}-edited.${ext}`, { type: resolvedMimeType });
      await onConfirm(croppedFile);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-hairline bg-card shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4 sm:px-6">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
            <p className="text-xs text-muted">
              Drag or use arrow keys to frame · Scroll to zoom · Output:{' '}
              <span className="font-medium text-ink tabular-nums">
                {outputSize.w} × {outputSize.h} px
              </span>
              <span className="mx-1.5 opacity-50" aria-hidden="true">·</span>
              <span>{activePreset.hint}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={exporting}
            aria-label="Close image editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-5 sm:p-6 lg:grid-cols-12">
          {/* Interactive Crop Canvas */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-hairline bg-surface p-4 lg:col-span-8">
            {imageUrl && imgEl ? (
              <div className="flex w-full items-center justify-center">
                <div className="relative inline-flex max-w-full overflow-hidden rounded-lg border border-hairline bg-white shadow-sm">
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onWheel={handleWheel}
                    className="block max-h-[420px] max-w-full cursor-grab touch-none active:cursor-grabbing"
                  />
                  {/* Framing Guide Overlays */}
                  {guideMode === 'thirds' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, transparent 33.2%, rgba(255,255,255,0.32) 33.3%, transparent 33.6%, transparent 66.4%, rgba(255,255,255,0.32) 66.6%, transparent 66.9%), linear-gradient(to bottom, transparent 33.2%, rgba(255,255,255,0.32) 33.3%, transparent 33.6%, transparent 66.4%, rgba(255,255,255,0.32) 66.6%, transparent 66.9%)',
                      }}
                    />
                  )}
                  {guideMode === 'circle' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    >
                      <div className="aspect-square w-[78%] max-h-[82%] rounded-full border border-dashed border-white/75 shadow-[0_0_0_9999px_rgba(11,13,16,0.22)]" />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center text-sm text-muted">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading image...
              </div>
            )}

            {/* Quick Aspect Ratio Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
              {ASPECT_PRESETS.map((preset) => {
                const active = aspectKey === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => {
                      setAspectKey(preset.key);
                      setOffset({ x: 0, y: 0 });
                    }}
                    title={preset.hint}
                    className={`min-h-[34px] rounded-lg border px-3 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#FFC928] bg-[#FFC928] text-[#0B0D10]'
                        : 'border-hairline bg-card text-muted hover:text-ink'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Alignment Guide & Recenter Bar */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
              <div className="inline-flex rounded-lg border border-hairline bg-card p-0.5">
                {[
                  { key: 'thirds' as GuideMode, label: 'Grid', Icon: Grid3X3 },
                  { key: 'circle' as GuideMode, label: 'Portrait', Icon: Circle },
                  { key: 'none' as GuideMode, label: 'Clean', Icon: EyeOff },
                ].map(({ key, label, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setGuideMode(key)}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
                      guideMode === key
                        ? 'bg-surface text-ink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setOffset({ x: 0, y: 0 })}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-hairline bg-card px-2.5 font-medium text-muted transition-colors hover:border-[#FFC928] hover:text-ink"
              >
                <Crosshair className="h-3 w-3" />
                Center
              </button>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="space-y-5 lg:col-span-4">
            {/* Fit Mode */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                Fit Mode
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFitMode('cover');
                    setOffset({ x: 0, y: 0 });
                    setZoom(1);
                  }}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    fitMode === 'cover'
                      ? 'border-[#FFC928] bg-[#FFC928]/15 text-accent-brand'
                      : 'border-hairline bg-surface text-muted hover:text-ink'
                  }`}
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Fill Frame
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFitMode('contain');
                    setOffset({ x: 0, y: 0 });
                    setZoom(1);
                  }}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    fitMode === 'contain'
                      ? 'border-[#FFC928] bg-[#FFC928]/15 text-accent-brand'
                      : 'border-hairline bg-surface text-muted hover:text-ink'
                  }`}
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  Fit Whole
                </button>
              </div>
              {fitMode === 'contain' && (
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-xs text-muted">Backdrop:</span>
                  {BG_OPTIONS.map((bg) => (
                    <button
                      key={bg.value}
                      type="button"
                      onClick={() => setBgColor(bg.value)}
                      title={bg.label}
                      aria-label={`${bg.label} background`}
                      className={`h-6 w-6 rounded-full border-2 transition-transform ${
                        bgColor === bg.value ? 'scale-110 border-[#FFC928]' : 'border-hairline'
                      }`}
                      style={{ backgroundColor: bg.value }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Zoom */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-[0.12em] text-muted">Zoom</span>
                <span className="font-medium text-ink tabular-nums">{zoom.toFixed(2)}×</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Math.round((z - 0.1) * 100) / 100))}
                  aria-label="Zoom out"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface text-ink hover:border-[#FFC928]"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <input
                  type="range"
                  min={0.5}
                  max={3}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1 accent-[#FFC928]"
                />
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Math.round((z + 0.1) * 100) / 100))}
                  aria-label="Zoom in"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface text-ink hover:border-[#FFC928]"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Rotate & Flip */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                Rotate &amp; Flip
              </p>
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                  aria-label="Rotate left 90 degrees"
                  title="Rotate Left"
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-hairline bg-surface text-ink hover:border-[#FFC928]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  aria-label="Rotate right 90 degrees"
                  title="Rotate Right"
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-hairline bg-surface text-ink hover:border-[#FFC928]"
                >
                  <RotateCw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((v) => !v)}
                  aria-label="Flip horizontal"
                  title="Flip Horizontal"
                  className={`inline-flex h-9 items-center justify-center rounded-lg border transition-colors ${
                    flipH
                      ? 'border-[#FFC928] bg-[#FFC928]/15 text-accent-brand'
                      : 'border-hairline bg-surface text-ink hover:border-[#FFC928]'
                  }`}
                >
                  <FlipHorizontal2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((v) => !v)}
                  aria-label="Flip vertical"
                  title="Flip Vertical"
                  className={`inline-flex h-9 items-center justify-center rounded-lg border transition-colors ${
                    flipV
                      ? 'border-[#FFC928] bg-[#FFC928]/15 text-accent-brand'
                      : 'border-hairline bg-surface text-ink hover:border-[#FFC928]'
                  }`}
                >
                  <FlipVertical2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Brightness & Contrast */}
            <div className="space-y-3 border-t border-hairline pt-4">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-muted">Brightness</span>
                  <span className="text-ink tabular-nums">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={140}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-[#FFC928]"
                />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-muted">Contrast</span>
                  <span className="text-ink tabular-nums">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={140}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-[#FFC928]"
                />
              </div>
            </div>

            {/* Output Format & Quality */}
            <div className="space-y-3 border-t border-hairline pt-4">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="crop-format" className="text-xs font-medium text-muted">
                  Format
                </label>
                <select
                  id="crop-format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as ExportFormat)}
                  className="h-8 rounded-lg border border-hairline bg-surface px-2.5 text-xs font-medium text-ink focus:border-[#FFC928] focus:outline-none"
                >
                  <option value="auto">Auto</option>
                  <option value="image/webp">WebP (Smallest)</option>
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/png">PNG (Lossless)</option>
                </select>
              </div>
              {resolvedMimeType !== 'image/png' && (
                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-muted">Quality</span>
                    <span className="text-ink tabular-nums">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-[#FFC928]"
                  />
                </div>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset all adjustments
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-hairline bg-surface px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={exporting}
            className="min-h-[42px] rounded-lg border border-hairline bg-card px-5 text-sm font-medium text-ink hover:bg-surface disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={exporting || !imgEl}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#FFC928] px-6 text-sm font-semibold text-[#0B0D10] hover:bg-[#f0b917] disabled:opacity-60"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {exporting ? 'Processing & Uploading...' : 'Apply & Upload'}
          </button>
        </div>
      </div>
    </div>
  );
}
