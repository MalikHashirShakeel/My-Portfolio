/** Resolves a CSS colour variable to plain rgb(), whatever format it is written in. */
let ctx: CanvasRenderingContext2D | null = null;
let probe: HTMLElement | null = null;

export function rgb(variable: string): [number, number, number] {
  if (!ctx) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    ctx = c.getContext("2d", { willReadFrequently: true });
  }
  if (!probe?.isConnected) {
    probe = document.createElement("span");
    probe.hidden = true;
    // Any transition, however short, would make this read the previous colour.
    probe.style.setProperty("transition", "none", "important");
    document.body.append(probe);
  }
  probe.style.color = `var(${variable})`;
  if (!ctx) return [128, 128, 128];
  ctx.fillStyle = getComputedStyle(probe).color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

export const css = (variable: string) => `rgb(${rgb(variable).join(" ")})`;
