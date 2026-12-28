const BASIC = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const EXT = "^{}\\[~]|€\f";

export function analyseSms(text: string) {
  const chars = Array.from(text);
  const gsm = chars.every(c => BASIC.includes(c) || EXT.includes(c));
  const sizes = chars.map(c => (gsm ? (EXT.includes(c) ? 2 : 1) : c.length));
  const units = sizes.reduce((a, b) => a + b, 0);
  const single = gsm ? 160 : 70;
  const multi = gsm ? 153 : 67;
  let segments = units ? 1 : 0;
  if (units > single) {
    let used = 0;
    for (const s of sizes) {
      // un caractère ne peut pas être coupé entre deux segments
      if (used + s > multi) { segments++; used = 0; }
      used += s;
    }
  }
  return { encoding: gsm ? "GSM-7" : "Unicode", units, segments };
}
