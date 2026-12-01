// Jeepney cast. Lolo Berting tells the story at an inuman (drinking session) with his barkada; his apo (a girl) films him (the LANS gag).
// Leonardo Sarao (a real person) is only drawn from behind (pose.back).
import type { ToonSpec, ToonPose } from "../engine/draw";
import { C as BALETE } from "../balete/cast";

export const C: Record<string, ToonSpec> = {
  lolo: BALETE.lolo,
  // the inuman: two old drinking buddies, and the apo with a phone
  barkada1: { hat: "none", coat: "#e9e2cc", hair: "#9a9a9a", old: true, scarf: "#e8e4d8", moustache: true, moustacheColor: "#d8d8d8" },   // sando + towel on the shoulder
  barkada2: { hat: "flatcap", hatColor: "#4a5a3a", coat: "#c86a3a", old: true, hair: "#bcbcbc", glasses: true },
  apo: { hat: "none", coat: "#f2c418", dress: "#2a5aa8", longHair: "#1e1612" },   // Lolo's granddaughter (the owner: "she's a girl")
  // modern passengers (all on their phones) and the driver
  pass1: { hat: "none", coat: "#d86a8a", dress: "#2a3a5a", longHair: "#1e1612" },
  pass2: { hat: "none", coat: "#3a7ac8", hair: "#1e1612" },
  pass3: { hat: "bucket", hatColor: "#2a2a2a", coat: "#e8e4d8", hair: "#1e1612" },
  tsuper: { hat: "none", coat: "#e9e2cc", hair: "#1e1612", moustache: true, scarf: "#e8e4d8" },
  // pre-war Manila (auto calesa passengers)
  man30: { hat: "boater", hatColor: "#e9dcb4", band: "#2a2a2a", coat: "#e9e2cc", hair: "#1e1612" },
  woman30: { hat: "none", coat: "#8a5a8a", dress: "#e9dcc0", longHair: "#1e1612" },
  // after the war: people with nothing to ride
  civ1: { hat: "none", coat: "#8a7a6a", hair: "#1e1612" },
  civ2: { hat: "none", coat: "#6a5a4a", dress: "#a89a8a", longHair: "#1e1612" },
  // Filipino mechanics
  mek1: { hat: "flatcap", hatColor: "#c8322c", coat: "#4a6a8a", hair: "#1e1612" },
  mek2: { hat: "none", coat: "#6a5a3a", hair: "#1e1612", moustache: true },
  // 1953: the former kutsero (Leonardo Sarao, real person: from behind only)
  kutsero: { hat: "salakot", hatColor: "#c9a35a", coat: "#e9e2cc", hair: "#1e1612" },
  // 1964 New York World's Fair visitors
  man64: { hat: "fedora", hatColor: "#4a4a5a", band: "#1a1a1a", coat: "#5a6a8a", hair: "#3a2a1a" },
  woman64: { hat: "pillbox", hatColor: "#d86a6a", coat: "#d86a6a", dress: "#f2e2c8", longHair: "#c8a060" },
};
export const POSE: Record<string, Partial<ToonPose>> = {
  lolo: { eyes: "dot", mouth: "frown", armR: "hold", prop: "crook", fx: "vein" },
  apo: { armR: "point", prop: "phone", eyes: "half", mouth: "flat" },
};
