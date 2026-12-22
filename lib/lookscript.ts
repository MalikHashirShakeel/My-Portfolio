/** Everything a visitor can change about how the site looks. */
export const PALETTES = [
  { id: "petrol", label: "Petrol" },
  { id: "violet", label: "Violet" },
  { id: "graphite", label: "Graphite" },
  { id: "moss", label: "Moss" },
] as const;
export const MARKS = [
  { id: "marker", label: "Marker" },
  { id: "line", label: "Line" },
  { id: "fill", label: "Fill" },
  { id: "box", label: "Box" },
] as const;
export const SIZES = [
  { id: "small", label: "Small" },
  { id: "normal", label: "Normal" },
  { id: "large", label: "Large" },
] as const;

export type Look = {
  theme: "light" | "dark";
  palette: (typeof PALETTES)[number]["id"];
  turn: number;
  marks: (typeof MARKS)[number]["id"];
  size: (typeof SIZES)[number]["id"];
  motion: "full" | "calm";
  depth: "on" | "off";
};

export const defaults: Look = {
  theme: "light", palette: "petrol", turn: 0, marks: "marker", size: "normal", motion: "full", depth: "on",
};

export const allowed: { [K in keyof Look]?: readonly string[] } = {
  theme: ["light", "dark"],
  palette: PALETTES.map((p) => p.id),
  marks: MARKS.map((m) => m.id),
  size: SIZES.map((s) => s.id),
  motion: ["full", "calm"],
  depth: ["on", "off"],
};

/**
 * Runs in <head> before first paint, so a saved look never flashes.
 * Stored values are checked against the allowed lists before they are used.
 */
export const lookScript = `(function(){var d=document.documentElement,a=${JSON.stringify(allowed)},l={};
try{l=JSON.parse(localStorage.getItem("look"))||{};if(!l.theme)l.theme=localStorage.getItem("theme")}catch(e){}
if(a.theme.indexOf(l.theme)<0)l.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
for(var k in a)if(a[k].indexOf(l[k])>=0)d.dataset[k]=l[k];
var t=Math.round(Number(l.turn))%360;if(t>0){d.dataset.turn="";d.style.setProperty("--turn",t)}})()`;

