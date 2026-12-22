/**
 * A small convolutional network, trained for this page with PyTorch on the
 * UCI handwritten digits that ship with scikit-learn. It has 2,886 weights
 * and reads 358 of 360 held-out digits correctly. Weights are 8-bit, base64.
 */
const W = {
  c1: [0.00910111, "QxYd1IG5xvgaRUcx7M/x6fvHO+cr+xUcz/kZJg6kHCr2ByUm/dnD9S7u3i5PB98hL4ukPkk75Mq0B0c/6OgGy8PgvB8+QlXo"],
  b1: [0.00367868, "fw7PlgYQYgM="],
  c2: [0.01294328, "IPD0KgYZ+O0bJfr1/goEud3nCAfi6eji8e309f7/7AEF/wH68vfOAvXqFgUSw9H3CQ0GExIV/Rfo8ufMFBMW+/rdGvLoKRAR/iY7HtcAI+HuDBIsEuXo2+8I/wUPAwII+fj7C/vz/wf8+gL95Pn0/yIK+PrnIAn1/AwPzOfw0tC+/iIr9gwHwOULE/QcGPfo/7i17unX1S8h9+rUAhIMBvb19wAMBvD/DgP5ERAK9AED/+7s/h8b6uUJEf7h6v4YGPfQCRb5Chwo8ugTFPvZ7e0I9OrK4gM38ywh2hEhuKjtFBoB7vYI/s27+PLyCv7w/ggU5OXv+fr1AQ/+9t4RFvzV/xX5C+rY/RUIGwsi/P8dEvDcAx/4FzMb0u7967jlwbvfEswOHuAd7ujt9uX9Awgi+RwmEAwFBunwFAbtAfrw6/Ts/Bjp+/3i6tf1NwcBEuIGyOcC+QQN5Q388vvvudsPDhHzMfLJ6fkyqgEy60Qz+fnU5PoBFw8JCQUBFv0H++8BAxsPBgT4DgYFEwjZBe7C//Dw6hsaABQB5Qj/7fj8C+3d9+7wAP3OIvGp787PEAzIKgzAAdze6eLA9+bZ3PsI7Q7wAhEIIvoEBfsCBwYMAwAH6Qcv9wANCv/pIPX9IvryA+kB8gQe5AAKAAXy9uD7wxL+Ayv9D/bF/Aex/BjWCiMf/fsDCPj/5w8cAf7//gLn6xQP7vL/4OLq4gwfAOcM6/P5CcgLI/vnCuH29w0U/uP7CgH8I82/Ixfd9BMi8OIQDPDj/vMJtsWtx9HE+AYC6vno8gQJCgMV8vcACgID+AAF/gQbCw8cAAYQ9wQHBgkY/Oz1+voCAwseEQoa9d8PBgoTDAwE6vsKCf4RMSkbEAQdCgIhGg4cGBIFGgnr6vLqCwgF+/v/3e/0Dvbl++e19/TsKgj/u+jh2unz+AT9B/7V2dvHzAcDyOzkCPIgKbocHqv4B4Hj3g034BEu7w0p+RINAw0A+wH35AUB6QQQ7wEAAAf//ggBChHju/kBrAIPp/4MExUCDfj0CA3yE/cA6ujn0sLX77Ql0RUi1vz51ObkxvLx2vAFBAPjA/zuFxP16Qcj+P4LFAYACfXsE/D7IAfe1wIVxhIRDT8UA97iFPT+EgcEHAm/Hubj8NoG"],
  b2: [0.00540422, "BylCR38HHmwnDCcV"],
  d: [0.00808147, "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"],
  bd: [0.00440279, "LN7tF73A5eF/4g=="],
} as const;

export const HELD_OUT = { right: 358, of: 360, weights: 2886 };

const unpack = ([scale, text]: readonly [number, string]) =>
  Float32Array.from(atob(text), (c) => ((c.charCodeAt(0) << 24) >> 24) * scale);

let net: Record<keyof typeof W, Float32Array> | null = null;
const weights = () =>
  (net ??= Object.fromEntries(Object.entries(W).map(([k, v]) => [k, unpack(v)])) as Record<keyof typeof W, Float32Array>);

/** 3x3 convolution with no padding, then ReLU. */
function conv(input: Float32Array, size: number, from: number, to: number, kernel: Float32Array, bias: Float32Array) {
  const out = size - 2;
  const result = new Float32Array(to * out * out);
  for (let t = 0; t < to; t++) {
    for (let y = 0; y < out; y++) {
      for (let x = 0; x < out; x++) {
        let total = bias[t];
        for (let f = 0; f < from; f++) {
          for (let ky = 0; ky < 3; ky++) {
            for (let kx = 0; kx < 3; kx++) {
              total += input[f * size * size + (y + ky) * size + x + kx] * kernel[(t * from + f) * 9 + ky * 3 + kx];
            }
          }
        }
        result[t * out * out + y * out + x] = Math.max(0, total);
      }
    }
  }
  return result;
}

export type Pass = { input: Float32Array; first: Float32Array; second: Float32Array; odds: number[]; best: number; why: number[] };

export function forward(input: Float32Array): Pass {
  const w = weights();
  const first = conv(input, 8, 1, 8, w.c1, w.b1);
  const second = conv(first, 6, 8, 12, w.c2, w.b2);
  const score = Array.from({ length: 10 }, (_, d) => second.reduce((t, a, i) => t + a * w.d[d * 192 + i], w.bd[d]));
  const top = Math.max(...score);
  const exp = score.map((s) => Math.exp(s - top));
  const total = exp.reduce((a, b) => a + b, 0);
  const best = score.indexOf(top);
  // The second-layer cells that argued hardest for the winning digit.
  const why = [...second.keys()].sort((a, b) => second[b] * w.d[best * 192 + b] - second[a] * w.d[best * 192 + a]).slice(0, 14);
  return { input, first, second, odds: exp.map((e) => e / total), best, why };
}

/**
 * Prepares a drawing the way the training set was made: crop to the ink, fit
 * it to a 32 by 32 bitmap, then count inked pixels in each 4 by 4 block.
 */
export function shrink(ink: Uint8ClampedArray, width: number, height: number): Float32Array | null {
  let [x0, y0, x1, y1] = [width, height, -1, -1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (ink[(y * width + x) * 4 + 3] < 100) continue;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  if (x1 < 0) return null;
  const side = Math.max(x1 - x0, y1 - y0, 12) + 1;
  const left = (x0 + x1 + 1) / 2 - side / 2;
  const top = (y0 + y1 + 1) / 2 - side / 2;
  const out = new Float32Array(64);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const px = Math.floor(left + ((x + 0.5) / 32) * side);
      const py = Math.floor(top + ((y + 0.5) / 32) * side);
      if (px >= 0 && py >= 0 && px < width && py < height && ink[(py * width + px) * 4 + 3] >= 100) out[(y >> 2) * 8 + (x >> 2)] += 1 / 16;
    }
  }
  return out;
}
