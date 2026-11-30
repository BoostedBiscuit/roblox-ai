// Balete Drive cast. The lolo narrates (and appears now and then, shaking his cane); the others act the story out.
import type { ToonSpec, ToonPose } from "../engine/draw";
export const C: Record<string, ToonSpec> = {
  lolo: { hat: "none", coat: "#ede3c8", buttons: "#2a2a2a", old: true, bushyBrows: "#dcdcdc", wisps: "#9a9a9a", glasses: true, moustache: true, moustacheColor: "#e2e2e2" },
  lady: { hat: "none", coat: "#f4f4f6", robe: true, longHair: "#0c0c10", hairFace: "#0c0c10" },                 // the White Lady: never a face, never gore
  captain: { hat: "cabbie", hatColor: "#2a2f3a", band: "#d9b25e", coat: "#b8a06a", buttons: "#d9b25e", hair: "#1e1612", moustache: true },   // 1950s police captain (khaki uniform, peaked cap: approximation)
  reporter: { hat: "fedora", hatColor: "#6a5a4a", band: "#2a2a2a", coat: "#7a8a9a", vest: "#f2efe6", hair: "#1e1612" },
  friend: { hat: "none", coat: "#8a4a6a", dress: "#6a3a5a", old: true, longHair: "#c9c9c9" },                     // older woman, the lady's friend
  driver: { hat: "none", coat: "#3a6aa8", hair: "#1e1612", moustache: true },                                    // present-day taxi driver
  driver2: { hat: "flatcap", hatColor: "#4a4a4a", coat: "#c86a3a", hair: "#1e1612" },
  man50: { hat: "fedora", hatColor: "#4a3a2e", band: "#1a1a1a", coat: "#5a6a4a", vest: "#efe9dc", hair: "#1e1612" },
  woman50: { hat: "none", coat: "#c8504a", dress: "#f2d27a", longHair: "#2a1e16" },
  woman50b: { hat: "none", coat: "#4a7aa8", dress: "#e9e2cc", longHair: "#1e1612" },
  newsboy: { hat: "flatcap", hatColor: "#6a5a4a", coat: "#a86a3a", hair: "#1e1612", height: 0.66, wide: 0.95 },
};
export const POSE: Record<string, Partial<ToonPose>> = {
  lolo: { eyes: "dot", mouth: "frown", armR: "hold", prop: "crook", fx: "vein" },
  lady: { eyes: "dot" },
};
