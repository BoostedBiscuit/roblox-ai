// Biringan cast. Lolo Berting narrates and appears now and then (same drawing as the Balete Drive Short);
// the others act the story out. The historian is a real person: only ever drawn from behind (pose.back).
import type { ToonSpec, ToonPose } from "../engine/draw";
import { C as BALETE } from "../balete/cast";

const GOLD = "rgba(255,214,120,0.2)";
export const C: Record<string, ToonSpec> = {
  lolo: BALETE.lolo,
  // the engkanto: tall, beautiful, rich (gold), a soft golden glow, a nose but NO groove under it
  engkantoF: { hat: "none", coat: "#f6ecd0", dress: "#e8c25a", longHair: "#1a1208", buttons: "#e8c25a", nose: true, philtrum: false, glow: GOLD },
  engkantoM: { hat: "none", coat: "#efe3c0", vest: "#e8c25a", hair: "#1a1208", buttons: "#f2d27a", nose: true, philtrum: false, glow: GOLD },
  // an ordinary person next to them (for the face comparison): same nose, WITH the groove
  farmer: { hat: "salakot", hatColor: "#c9a35a", coat: "#7a8a5a", hair: "#1e1612", nose: true, philtrum: true },
  // 1960s port
  docker: { hat: "flatcap", hatColor: "#4a4a4a", coat: "#6a7a8a", hair: "#1e1612" },
  docker2: { hat: "flatcap", hatColor: "#a8322c", coat: "#c8a06a", hair: "#1e1612", moustache: true },
  // the young woman from Manila and her parents
  dalaga: { hat: "none", coat: "#d86a8a", dress: "#f2e2c8", longHair: "#1e1612" },
  nanay: { hat: "none", coat: "#5a7aa8", dress: "#e9dcc0", longHair: "#3a2a20", old: true },
  tatay: { hat: "none", coat: "#e9e2cc", hair: "#3a3a3a", moustache: true, glasses: true },
  // the river: Carolina (the diwata, glowing, face serene), a boatman and a passenger
  carolina: { hat: "none", coat: "#fff6dc", robe: true, longHair: "#140e08", glow: "rgba(255,236,170,0.12)" },
  bangkero: { hat: "salakot", hatColor: "#b8924a", coat: "#4a6a5a", hair: "#1e1612" },
  pasahero: { hat: "none", coat: "#a85a3a", hair: "#1e1612" },
  // the ferry: the truck helper (filming) and the driver
  helper: { hat: "bucket", hatColor: "#2a5aa8", coat: "#e8e4d8", hair: "#1e1612" },
  trucker: { hat: "none", coat: "#3a4a3a", hair: "#1e1612", moustache: true },
  // the historian (real person): only from behind
  historian: { hat: "none", coat: "#5a5a6a", hair: "#1e1612" },
  // Spanish era: the two men in the land sale (generic farmers) and villagers
  seller: { hat: "salakot", hatColor: "#c9a35a", coat: "#e9e2cc", hair: "#1e1612" },
  buyer: { hat: "salakot", hatColor: "#b8924a", coat: "#d8cfb8", hair: "#1e1612", moustache: true },
  villagerF: { hat: "none", coat: "#c8504a", dress: "#e9dcc0", longHair: "#1e1612" },
  villagerM: { hat: "salakot", hatColor: "#c9a35a", coat: "#8a6a4a", hair: "#1e1612" },
  // a lone traveller on the forest path
  traveller: { hat: "flatcap", hatColor: "#4a4a4a", coat: "#7a5a3a", hair: "#1e1612" },
};
export const POSE: Record<string, Partial<ToonPose>> = {
  lolo: { eyes: "dot", mouth: "frown", armR: "hold", prop: "crook", fx: "vein" },
  engkantoF: { eyes: "half", mouth: "smile" },
  engkantoM: { eyes: "half", mouth: "smile" },
  carolina: { eyes: "closed", mouth: "smile" },
};
