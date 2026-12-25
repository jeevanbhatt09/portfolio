export type DetectedPortraitBg = 'transparent' | 'light' | 'dark' | 'other';

export interface PortraitCutoutResult {
  url: string;
  bg: DetectedPortraitBg;
}

const cutoutCache = new Map<string, PortraitCutoutResult>();

function colorDist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Automatically detects a uniform light/white studio background on a portrait
 * and converts it into a clean studio-grade transparent PNG cutout with:
 * - Edge-connected BFS flood fill (protects eyes, teeth, and highlights inside subject)
 * - 1px neutral-matte erosion + 4px distance-band alpha ramp
 * - Photoshop-style white-matte color decontamination (eliminates bright white halo
 *   stroke around dark curly hair and shoulders on dark #0C0C0C backgrounds)
 */
export async function processPortraitCutout(src: string): Promise<PortraitCutoutResult> {
  if (!src) return { url: '', bg: 'other' };

  const cached = cutoutCache.get(src);
  if (cached) return cached;

  return new Promise<PortraitCutoutResult>((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.decoding = 'async';

    img.onload = () => {
      try {
        const natW = img.naturalWidth || img.width;
        const natH = img.naturalHeight || img.height;
        if (!natW || !natH) {
          resolve({ url: src, bg: 'other' });
          return;
        }

        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(natW, natH));
        const w = Math.max(1, Math.round(natW * scale));
        const h = Math.max(1, Math.round(natH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ url: src, bg: 'other' });
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Sample outer border pixels (top + upper 72% of left/right sides)
        let transparentSamples = 0;
        let lightSamples = 0;
        let darkSamples = 0;
        let totalSamples = 0;
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;

        const samplePixel = (x: number, y: number) => {
          const idx = (y * w + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];
          totalSamples += 1;
          if (a < 180) {
            transparentSamples += 1;
            return;
          }
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const chroma = maxC - minC;
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum > 198 && chroma < 38) {
            lightSamples += 1;
            sumR += r;
            sumG += g;
            sumB += b;
          } else if (lum < 58 && chroma < 28) {
            darkSamples += 1;
          }
        };

        const stepX = Math.max(1, Math.floor(w / 72));
        const stepY = Math.max(1, Math.floor(h / 72));
        for (let x = 0; x < w; x += stepX) samplePixel(x, 0);
        const sideLimit = Math.floor(h * 0.72);
        for (let y = 0; y < sideLimit; y += stepY) {
          samplePixel(0, y);
          samplePixel(w - 1, y);
        }

        if (totalSamples > 0 && transparentSamples / totalSamples > 0.25) {
          const result: PortraitCutoutResult = { url: src, bg: 'transparent' };
          cutoutCache.set(src, result);
          resolve(result);
          return;
        }

        if (totalSamples > 0 && darkSamples / totalSamples > 0.55) {
          const result: PortraitCutoutResult = { url: src, bg: 'dark' };
          cutoutCache.set(src, result);
          resolve(result);
          return;
        }

        if (totalSamples === 0 || lightSamples / totalSamples < 0.45) {
          const result: PortraitCutoutResult = { url: src, bg: 'other' };
          cutoutCache.set(src, result);
          resolve(result);
          return;
        }

        // Uniform light/white studio background detected -> BFS flood fill
        const bgR = Math.round(sumR / lightSamples);
        const bgG = Math.round(sumG / lightSamples);
        const bgB = Math.round(sumB / lightSamples);

        const totalPixels = w * h;
        const visited = new Uint8Array(totalPixels);
        const removed = new Uint8Array(totalPixels);
        const queue = new Int32Array(totalPixels);
        let qHead = 0;
        let qTail = 0;

        // Slightly more generous threshold captures JPEG-compressed off-white haze near hair
        const isBgCandidate = (idx4: number): boolean => {
          const r = data[idx4];
          const g = data[idx4 + 1];
          const b = data[idx4 + 2];
          const a = data[idx4 + 3];
          if (a < 128) return true;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const chroma = maxC - minC;
          if (chroma > 36) return false;
          const dist = colorDist(r, g, b, bgR, bgG, bgB);
          return dist < 74 || (minC > 205 && chroma < 28);
        };

        const pushSeed = (x: number, y: number) => {
          const p = y * w + x;
          if (visited[p]) return;
          visited[p] = 1;
          if (isBgCandidate(p * 4)) {
            removed[p] = 1;
            queue[qTail++] = p;
          }
        };

        for (let x = 0; x < w; x += 1) {
          pushSeed(x, 0);
          pushSeed(x, h - 1);
        }
        for (let y = 0; y < h; y += 1) {
          pushSeed(0, y);
          pushSeed(w - 1, y);
        }

        while (qHead < qTail) {
          const p = queue[qHead++];
          const x = p % w;
          const y = (p - x) / w;

          if (x > 0) {
            const np = p - 1;
            if (!visited[np]) {
              visited[np] = 1;
              if (isBgCandidate(np * 4)) {
                removed[np] = 1;
                queue[qTail++] = np;
              }
            }
          }
          if (x < w - 1) {
            const np = p + 1;
            if (!visited[np]) {
              visited[np] = 1;
              if (isBgCandidate(np * 4)) {
                removed[np] = 1;
                queue[qTail++] = np;
              }
            }
          }
          if (y > 0) {
            const np = p - w;
            if (!visited[np]) {
              visited[np] = 1;
              if (isBgCandidate(np * 4)) {
                removed[np] = 1;
                queue[qTail++] = np;
              }
            }
          }
          if (y < h - 1) {
            const np = p + w;
            if (!visited[np]) {
              visited[np] = 1;
              if (isBgCandidate(np * 4)) {
                removed[np] = 1;
                queue[qTail++] = np;
              }
            }
          }
        }

        // Compute inward BFS distance (1..5 px) from removed background into subject edge
        const distMap = new Uint8Array(totalPixels);
        const edgeQueue = new Int32Array(totalPixels);
        let eqHead = 0;
        let eqTail = 0;

        for (let p = 0; p < totalPixels; p += 1) {
          if (removed[p]) {
            data[p * 4 + 3] = 0;
            continue;
          }
          const x = p % w;
          const y = (p - x) / w;
          const touchesRemoved =
            (x > 0 && removed[p - 1]) ||
            (x < w - 1 && removed[p + 1]) ||
            (y > 0 && removed[p - w]) ||
            (y < h - 1 && removed[p + w]);
          if (touchesRemoved) {
            distMap[p] = 1;
            edgeQueue[eqTail++] = p;
          }
        }

        const MAX_BAND = 5;
        while (eqHead < eqTail) {
          const p = edgeQueue[eqHead++];
          const d = distMap[p];
          if (d >= MAX_BAND) continue;
          const x = p % w;
          const y = (p - x) / w;
          const nd = d + 1;

          const tryPush = (np: number) => {
            if (!removed[np] && distMap[np] === 0) {
              distMap[np] = nd;
              edgeQueue[eqTail++] = np;
            }
          };
          if (x > 0) tryPush(p - 1);
          if (x < w - 1) tryPush(p + 1);
          if (y > 0) tryPush(p - w);
          if (y < h - 1) tryPush(p + w);
        }

        // Helper: find average color of nearby solid interior pixels (distMap === 0 or >= 4)
        const sampleInteriorColor = (x: number, y: number): [number, number, number] | null => {
          let sr = 0;
          let sg = 0;
          let sb = 0;
          let cnt = 0;
          const rMax = 4;
          for (let dy = -rMax; dy <= rMax; dy += 2) {
            const ny = y + dy;
            if (ny < 0 || ny >= h) continue;
            for (let dx = -rMax; dx <= rMax; dx += 2) {
              const nx = x + dx;
              if (nx < 0 || nx >= w) continue;
              const np = ny * w + nx;
              if (removed[np]) continue;
              const nd = distMap[np];
              if (nd === 0 || nd >= 4) {
                const idx = np * 4;
                sr += data[idx];
                sg += data[idx + 1];
                sb += data[idx + 2];
                cnt += 1;
              }
            }
          }
          if (cnt === 0) return null;
          return [Math.round(sr / cnt), Math.round(sg / cnt), Math.round(sb / cnt)];
        };

        // Pass 1: Decontaminate & alpha-fade the 1..5px boundary band to completely kill white stroke
        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            const p = y * w + x;
            const d = distMap[p];
            if (d === 0) continue;

            const idx4 = p * 4;
            const r = data[idx4];
            const g = data[idx4 + 1];
            const b = data[idx4 + 2];
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const chroma = maxC - minC;
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;

            // Aggressive removal of neutral white/grey fringe on outermost 1-2px ring
            if (d === 1) {
              if (chroma < 42 && lum > 118) {
                data[idx4 + 3] = 0;
                continue;
              }
              // Even warm-edge anti-aliased skin fringe gets gentle softening if bright
              const alphaFade = lum > 175 && chroma < 62 ? 0.22 : lum > 130 && chroma < 50 ? 0.45 : 0.68;
              data[idx4 + 3] = Math.round(data[idx4 + 3] * alphaFade);

              // Replace bright white-mixed RGB with nearby solid interior subject color (defringe!)
              const inner = sampleInteriorColor(x, y);
              if (inner && lum > 95) {
                const mix = chroma < 40 ? 0.85 : 0.55;
                data[idx4] = Math.round(r * (1 - mix) + inner[0] * mix);
                data[idx4 + 1] = Math.round(g * (1 - mix) + inner[1] * mix);
                data[idx4 + 2] = Math.round(b * (1 - mix) + inner[2] * mix);
              }
            } else if (d === 2) {
              if (chroma < 38 && lum > 145) {
                data[idx4 + 3] = Math.round(data[idx4 + 3] * 0.18);
              } else if (chroma < 46 && lum > 115) {
                data[idx4 + 3] = Math.round(data[idx4 + 3] * 0.58);
              }
              const inner = sampleInteriorColor(x, y);
              if (inner && chroma < 48 && lum > 100) {
                const mix = 0.65;
                data[idx4] = Math.round(r * (1 - mix) + inner[0] * mix);
                data[idx4 + 1] = Math.round(g * (1 - mix) + inner[1] * mix);
                data[idx4 + 2] = Math.round(b * (1 - mix) + inner[2] * mix);
              }
            } else if (d <= 4 && chroma < 42 && lum > 115) {
              // Subtle dark-hair/collar rim decontamination inside 3..4px
              const inner = sampleInteriorColor(x, y);
              if (inner) {
                const innerLum = 0.299 * inner[0] + 0.587 * inner[1] + 0.114 * inner[2];
                if (innerLum < lum - 25) {
                  const mix = d === 3 ? 0.55 : 0.3;
                  data[idx4] = Math.round(r * (1 - mix) + inner[0] * mix);
                  data[idx4 + 1] = Math.round(g * (1 - mix) + inner[1] * mix);
                  data[idx4 + 2] = Math.round(b * (1 - mix) + inner[2] * mix);
                }
              }
            }
          }
        }

        // Pass 2: Gentle 1px alpha feathering ONLY on the outer boundary ring for silky edges
        const alphaCopy = new Uint8Array(totalPixels);
        for (let p = 0; p < totalPixels; p += 1) {
          alphaCopy[p] = data[p * 4 + 3];
        }
        for (let y = 1; y < h - 1; y += 1) {
          for (let x = 1; x < w - 1; x += 1) {
            const p = y * w + x;
            const d = distMap[p];
            if (d === 0 || d > 2) continue;
            const sum =
              alphaCopy[p] * 2 +
              alphaCopy[p - 1] +
              alphaCopy[p + 1] +
              alphaCopy[p - w] +
              alphaCopy[p + w] +
              alphaCopy[p - w - 1] +
              alphaCopy[p - w + 1] +
              alphaCopy[p + w - 1] +
              alphaCopy[p + w + 1];
            data[p * 4 + 3] = Math.round(sum / 10);
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const outUrl = canvas.toDataURL('image/png');
        const result: PortraitCutoutResult = { url: outUrl, bg: 'transparent' };
        cutoutCache.set(src, result);
        resolve(result);
      } catch {
        resolve({ url: src, bg: 'other' });
      }
    };

    img.onerror = () => resolve({ url: src, bg: 'other' });
    img.src = src;
  });
}
