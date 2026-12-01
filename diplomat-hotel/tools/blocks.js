// tools/blocks.js: reads the "=== NAME === … === END ===" blocks (NARRATION, CUE SHEET) from the top comment of a scene file.
export function readBlock(html, name) {
  const m = new RegExp(`=== ${name} ===[^\\n]*\\n([\\s\\S]*?)=== END ===`).exec(html);
  if (!m) return [];
  return m[1].split('\n').map((l) => l.trimEnd()).filter((l) => l.trim() && !/^\s*(#|at\s|time\s)/i.test(l));
}
// Diplomat Hotel additions:
//   [shown|spoken]   respelling for the voice only: the caption shows "shown", ElevenLabs reads "spoken" (may be several words)
//   {speed=0.9 gain=-3}  at the end of a line: ElevenLabs speed for this line, and its level in the mix (dB)
function respell(raw) {
  const parts = [], body = raw.replace(/\[([^|\]]+)\|([^\]]+)\]/g, (_, a, b) => { parts.push([a, b]); return `@@${parts.length - 1}@@`; });
  const caption = [], spoken = [], map = [];
  for (const tok of body.split(/\s+/).filter(Boolean)) {
    const shown = tok.replace(/@@(\d+)@@/g, (_, k) => parts[k][0]), said = tok.replace(/@@(\d+)@@/g, (_, k) => parts[k][1]);
    const sw = said.split(/\s+/).filter(Boolean);
    map.push([spoken.length, spoken.length + sw.length - 1]); caption.push(shown); spoken.push(...sw);
  }
  return { caption: caption.join(' '), spoken: spoken.join(' '), map };
}
export function narrationLines(html) {
  return readBlock(html, 'NARRATION').map((l) => {
    const m = /^\s*(\+?[\d.]+)\s+(\S+)\s+(.+)$/.exec(l);
    if (!m) throw new Error(`bad NARRATION line: "${l}"  (expected: <seconds | +gap> <who> <text>)`);
    let raw = m[3].trim(), opts = {};
    const om = /\{([^}]*)\}\s*$/.exec(raw);
    if (om) { raw = raw.slice(0, om.index).trim(); opts = Object.fromEntries(om[1].trim().split(/\s+/).filter(Boolean).map((kv) => { const [k, v] = kv.split('='); return [k, isNaN(+v) ? v : +v]; })); }
    const rs = respell(raw.replace(/[*⬆↑]/g, ''));
    return { at: m[1].startsWith('+') ? null : parseFloat(m[1]), gap: m[1].startsWith('+') ? parseFloat(m[1]) : null, who: m[2], raw: rs.caption, text: rs.caption, tts: rs.spoken, map: rs.map, opts };
  });
}
function _unusedOld(html) {
  return readBlock(html, 'NARRATION').map((l) => {
    const m = /^\s*(\+?[\d.]+)\s+(\S+)\s+(.+)$/.exec(l);
    if (!m) throw new Error(`bad NARRATION line: "${l}"  (expected: <seconds | +gap> <who> <text>)`);
    const raw = m[3].trim();
    // "12.5" = starts at 12.5 s · "+0.6" = starts 0.6 s after the previous line ends
    return { at: m[1].startsWith('+') ? null : parseFloat(m[1]), gap: m[1].startsWith('+') ? parseFloat(m[1]) : null, who: m[2], raw, text: raw.replace(/[*⬆↑]/g, '').replace(/\s+/g, ' ') };   // *word* = yellow caption · word⬆ = the voice rises on that word
  });
}
