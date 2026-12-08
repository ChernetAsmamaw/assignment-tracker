// Each course gets its own colour, drawn from woods and stains so it sits with the black and white theme.
const PALETTE = ["#7a4f2c", "#b07a45", "#8e3b2e", "#6f7044", "#a8683a", "#857c70", "#5a4636", "#b5654a"];

export function courseColor(code: string): string {
  let h = 0;
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
