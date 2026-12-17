import type { Category, Product } from "./products";

/** The conceptual machines modelled in src/three/models.tsx. */
export type ModelKind = "belt" | "incline" | "screw" | "roller" | "chain" | "bucket" | "bagging";

export type SystemPart = { name: string; text: string; at: [number, number, number] };

export type System = {
  kind: ModelKind;
  name: string;
  /** one line for the showcase */
  lead: string;
  /** how machines of this type work in general; never a product specification */
  principle: string;
  parts: SystemPart[];
  category: Category;
};

// General engineering explanations of each conveying principle. Deliberately free of
// capacities, speeds and sizes: those are set per order and confirmed in a quotation.
export const SYSTEMS: System[] = [
  {
    kind: "belt",
    name: "Belt conveyor",
    lead: "Carries cartons, bags and loose material on one continuous surface.",
    principle:
      "A geared motor turns the drive pulley, and friction pulls the endless belt around the frame. Rollers or a slider bed hold the belt up between the two end pulleys, so the load rides on the surface without rubbing or tumbling.",
    category: "Belt",
    parts: [
      { name: "Belt", text: "The carrying surface. PVC, rubber and modular types suit different loads.", at: [-0.9, 1.14, 0.2] },
      { name: "Drive unit", text: "Geared motor on the discharge end. It pulls the loaded side of the belt.", at: [2.6, 1.05, 1.2] },
      { name: "Side frame", text: "Holds the pulleys parallel, which is what keeps the belt running straight.", at: [0.6, 0.92, 0.62] },
      { name: "Guide rails", text: "Keep cartons from turning or drifting off the edge.", at: [-1.9, 1.38, 0.55] },
    ],
  },
  {
    kind: "incline",
    name: "Cleated incline conveyor",
    lead: "Lifts goods between levels without letting them roll back.",
    principle:
      "Cleats fixed across the belt act as small moving shelves. Each one supports the load in front of it, so bags and loose material climb at an angle that a plain belt would lose. The same idea loads trucks and feeds hoppers.",
    category: "Loading",
    parts: [
      { name: "Cleats", text: "Raised ribs that stop the load sliding back down the slope.", at: [-0.4, 1.72, 0.3] },
      { name: "Side guards", text: "Contain bags and loose material on the climb.", at: [0.9, 2.3, 0.56] },
      { name: "Head drive", text: "Mounted at the top so the loaded run stays in tension.", at: [2.25, 2.65, 1.1] },
      { name: "Support frame", text: "Sets the working angle and carries the load to the floor.", at: [1.5, 1.1, 0.6] },
    ],
  },
  {
    kind: "screw",
    name: "Screw conveyor",
    lead: "Moves powder and grain inside a trough, away from dust and spillage.",
    principle:
      "A helical flight turns on a central shaft. As it rotates it pushes material along the trough, the way a nut travels along a thread. With a cover fitted the product stays enclosed from the inlet to the discharge.",
    category: "Screw",
    parts: [
      { name: "Helical flight", text: "Its pitch and diameter set how much material advances per turn.", at: [0.1, 1.55, 0.1] },
      { name: "Trough", text: "U-shaped here, with the near side cut away. Pipe bodies are used when the run is steep.", at: [1, 1.05, 0.36] },
      { name: "Inlet hopper", text: "Feeds material on to the flight at a steady rate.", at: [-1.78, 2.15, 0.3] },
      { name: "Discharge", text: "Material drops out at the end of the run.", at: [2.04, 0.75, 0.18] },
    ],
  },
  {
    kind: "roller",
    name: "Roller conveyor",
    lead: "Rolls cartons and pallets along with very little effort.",
    principle:
      "Flat-bottomed goods rest on several rollers at once and move as the rollers turn. Gravity types use a slight slope or a push by hand. Powered types drive the rollers, so the flow can be paced and stopped.",
    category: "Roller",
    parts: [
      { name: "Rollers", text: "Spaced so that at least three always sit under the shortest load.", at: [0.1, 1.06, 0.1] },
      { name: "Side channel", text: "Carries the roller shafts and keeps them square.", at: [-1.2, 0.98, 0.6] },
      { name: "Guide rail", text: "Holds goods in line on fast or long runs.", at: [1.4, 1.35, -0.62] },
      { name: "Stand", text: "Adjustable feet take up an uneven floor.", at: [2, 0.4, 0.6] },
    ],
  },
  {
    kind: "chain",
    name: "Slat chain conveyor",
    lead: "Takes heavy, hot or wet loads that would damage a belt.",
    principle:
      "Rigid slats are bolted across one or two strands of chain. Sprockets pull the chain around, and the slats form a flat moving deck that stays stable under bottles, cylinders, crates and machine parts.",
    category: "Chain",
    parts: [
      { name: "Slats", text: "Stainless or mild steel plates that form the moving deck.", at: [-0.5, 1.16, 0.3] },
      { name: "Sprockets", text: "Positive drive: the chain cannot slip under load.", at: [2.5, 0.9, 0.3] },
      { name: "Drive chain", text: "Runs below the slats and carries the pulling force.", at: [-2.3, 1.02, 0.3] },
      { name: "Guide rails", text: "Keep tall items upright and in single file.", at: [1.1, 1.46, 0.48] },
    ],
  },
  {
    kind: "bucket",
    name: "Bucket elevator",
    lead: "Raises grain, powder and granules straight up in a small footprint.",
    principle:
      "Buckets bolted to a belt or chain scoop material at the base, carry it up one side, and tip over the head pulley to throw it into the discharge chute. The casing keeps dust inside.",
    category: "Loading",
    parts: [
      { name: "Buckets", text: "Filled at the bottom and emptied as they turn over the top.", at: [-0.45, 2.3, 0.3] },
      { name: "Head pulley and drive", text: "Lifts the whole loaded side from above.", at: [0, 3.9, 0.95] },
      { name: "Inlet", text: "Feeds material in above the base section.", at: [-1, 1.2, 0.25] },
      { name: "Discharge chute", text: "Guides the thrown material to the next machine.", at: [1.15, 3.35, 0.25] },
    ],
  },
  {
    kind: "bagging",
    name: "Bag filling machine",
    lead: "Weighs, fills and moves on, one bag after another.",
    principle:
      "Material waits in the top hopper. A measured amount drops through the spout into the bag, the flow stops at the set weight, and the conveyor moves the full bag clear while the next one arrives.",
    category: "Packaging",
    parts: [
      { name: "Feed hopper", text: "Holds a reserve so that filling never waits for supply.", at: [0.3, 3.3, 0.4] },
      { name: "Weighing section", text: "Measures each fill before it is released.", at: [0, 2.46, 0.36] },
      { name: "Controls", text: "The operator sets the target weight here.", at: [1.16, 1.86, 0.84] },
      { name: "Outfeed conveyor", text: "Clears the filled bag and brings in the next.", at: [-1.5, 0.64, 0.2] },
    ],
  },
];

export const systemByKind = (kind: ModelKind) => SYSTEMS.find((s) => s.kind === kind) as System;

/**
 * Which concept model explains this product, if any. Goes by the published title,
 * because the older ids no longer describe what the product is. Machines that none
 * of the models represent fairly (tunnels, spirals, blenders…) get no model at all.
 */
export function modelFor(p: Pick<Product, "title" | "category">): ModelKind | null {
  const t = p.title.toLowerCase();
  if (p.category === "Packaging") return /pouch/.test(t) ? null : "bagging";
  if (/bucket/.test(t)) return "bucket";
  if (/screw/.test(t)) return "screw";
  if (/roller/.test(t)) return "roller";
  if (/cleated|inclin|chevron|cheyron|truck|brick|loading conveyor/.test(t) && p.category !== "Chain") return "incline";
  if (/chain|slat/.test(t) || p.category === "Chain") return "chain";
  if (/belt|inspection/.test(t)) return "belt";
  return null;
}
