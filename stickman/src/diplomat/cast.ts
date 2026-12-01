// Diplomat Hotel cast: the mascot hosts; these people act the story out.
import type { ToonSpec } from "../engine/draw";
export const C: Record<string, ToonSpec> = {
  friar: { hat: "hood", hatColor: "#f1ece0", coat: "#f1ece0", robe: true, hair: "#3a2a1e" },          // Dominican: white habit
  friar2: { hat: "none", coat: "#f1ece0", robe: true, hair: "#2a1e16", glasses: true },
  nun: { hat: "veil", coat: "#f1ece0", robe: true },
  worker: { hat: "flatcap", hatColor: "#6a5a4a", coat: "#8a6a4a", vest: "#c9a86a", hair: "#2a1e16" },
  worker2: { hat: "none", coat: "#5a7a8a", hair: "#1e1612", moustache: true },
  dad: { hat: "none", coat: "#7a6a5a", hair: "#1e1612" },
  mom: { hat: "none", coat: "#b8604a", dress: "#d9c89a", longHair: "#1e1612" },
  kid: { hat: "none", coat: "#d9b25e", hair: "#1e1612", height: 0.62, wide: 0.95 },
  soldier: { hat: "cabbie", coat: "#333", silhouette: true },
  guestM: { hat: "none", coat: "#c86a3a", vest: "#f2e6c8", hair: "#2a1e16", moustache: true },
  guestF: { hat: "none", coat: "#3a8a7a", dress: "#f2c64b", longHair: "#3a2416" },
  bellhop: { hat: "pillbox", hatColor: "#b8322a", band: "#e9c35a", coat: "#b8322a", buttons: "#e9c35a", hair: "#2a1e16" },
  tony: { hat: "none", coat: "#f4f1ea", hair: "#1e1612" },                                            // only ever shown from behind
  looter: { hat: "cabbie", coat: "#333", silhouette: "#141320" },
  ghost: { hat: "hood", hatColor: "#f1ece0", coat: "#f1ece0", robe: true, ghost: true },
  official: { hat: "none", coat: "#f4efe0", vest: "#e9e2cc", hair: "#2a1e16", glasses: true },
  tourist: { hat: "cap", hatColor: "#2b7ab8", band: "#ffffff", coat: "#e8505b", hair: "#2a1e16" },
  tourist2: { hat: "none", coat: "#f2b52c", dress: "#3a6aa8", longHair: "#5a3a26" },
};
