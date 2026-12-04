/** Named ground equipment for AIRPOWER orientation fiction. */

export type EquipmentId =
  | "stand"
  | "b4-stand"
  | "dash60"
  | "power-cart"
  | "air-cart"
  | "nitrogen"
  | "hyd-mule"
  | "r11"
  | "mj1"
  | "ladder"
  | "toolbox";

export type EquipmentSpec = {
  id: EquipmentId;
  label: string;
  checklistKey: string;
  artKey: string;
  note: string;
};

/**
 * artKey files under public/airpower/eq/, except KADENA_EQ_FILES which load from hangar/kadena/.
 */
export const EQUIPMENT: readonly EquipmentSpec[] = [
  // Stand = wheeled stair platform (eq_step_platform). eq_maintenance_stand.png is a flatbed cart, not a stand.
  { id: "stand", label: "MAINTENANCE STAND", checklistKey: "eq_stand_generic", artKey: "eq_step_platform", note: "Kadena step platform: stairs + railed deck. Training fiction B-series stand stand-in." },
  { id: "b4-stand", label: "B-4 MAINTENANCE STAND", checklistKey: "eq_b4", artKey: "eq_step_platform", note: "Checklist B-4 family uses the same step-platform art." },
  { id: "dash60", label: "DASH-60 GENERATOR", checklistKey: "eq_dash60_idle", artKey: "eq_heater_gpu_cart", note: "Kadena GPU/heater cart for ground power. Not a maintenance stand." },
  { id: "power-cart", label: "POWER CART", checklistKey: "eq_powercart_idle", artKey: "eq_power_cart", note: "Kadena power cart prop." },
  { id: "air-cart", label: "AIR CART", checklistKey: "eq_aircart", artKey: "eq_ac_cart", note: "Kadena air cart prop." },
  { id: "nitrogen", label: "NITROGEN CART", checklistKey: "eq_nitrogen_idle", artKey: "eq_nitrogen_cart", note: "Kadena nitrogen cart. No live fill procedure." },
  { id: "hyd-mule", label: "HYDRAULIC MULE", checklistKey: "eq_hydmule_idle", artKey: "eq_hydraulic_test_cart", note: "Kadena hydraulic test cart." },
  { id: "r11", label: "R-11 REFUELER", checklistKey: "eq_r11_idle", artKey: "eq_r11_idle", note: "POL vehicle. Distinct from Fuels specialty." },
  { id: "mj1", label: "MJ-1 JAMMER", checklistKey: "eq_mj1_idle", artKey: "eq_mj1_idle", note: "Munitions lift fiction only." },
  { id: "ladder", label: "MAINTENANCE LADDER", checklistKey: "eq_ladder_idle", artKey: "eq_access_ladder", note: "Kadena access ladder." },
  { id: "toolbox", label: "TOOL CHEST", checklistKey: "eq_toolbox_idle", artKey: "eq_tool_chest_red", note: "Kadena tool chest. Tool Room presentation. Not Supply." },
];

/** Equipment artKeys that live under public/airpower/hangar/kadena/. */
export const KADENA_EQ_FILES = new Set([
  "eq_maintenance_stand",
  "eq_heater_gpu_cart",
  "eq_power_cart",
  "eq_ac_cart",
  "eq_nitrogen_cart",
  "eq_hydraulic_test_cart",
  "eq_access_ladder",
  "eq_tool_chest_red",
  "eq_tool_chest_blue",
  "eq_munition_cart",
  "eq_oxygen_cart",
  "eq_fod_cart",
  "eq_weapons_dolly",
  "eq_step_platform",
  "eq_tool_cart_small",
  "eq_workbench",
  "eq_wheel_chocks",
  "eq_safety_cone",
  "eq_safety_barrier",
  "eq_fire_extinguisher",
  "eq_storage_cabinet",
  "eq_electrical_panel",
  "eq_trash_bin",
  "eq_hanging_light_on",
  "eq_hanging_light_off",
]);

/** Ambient Kadena props placed on the fighter bay floor (not interactive). */
export const KADENA_AMBIENT_PROPS = [
  "eq_wheel_chocks",
  "eq_safety_cone",
  "eq_tool_chest_red",
  "eq_tool_chest_blue",
  "eq_access_ladder",
  "eq_step_platform",
  "eq_fire_extinguisher",
  "eq_safety_barrier",
  "eq_tool_cart_small",
  "eq_workbench",
] as const;

/** Hangar module décor (opaque crops; placed as accents, not a tile editor). */
export const KADENA_MODULE_FILES = [
  "bg_door_open",
  "bg_pillar",
  "bg_wall_pipes",
  "bg_floor_yellow_stripe",
] as const;

const BY_LABEL = new Map(EQUIPMENT.map((item) => [item.label, item]));

export function equipmentFromLabel(label: string): EquipmentSpec {
  const cleaned = label.replace(/^DELIVER\s+/i, "").trim().toUpperCase();
  if (cleaned.includes("DASH-60") || cleaned.includes("DASH 60")) return BY_LABEL.get("DASH-60 GENERATOR")!;
  if (cleaned.includes("POWER CART")) return BY_LABEL.get("POWER CART")!;
  if (cleaned.includes("POWER")) return BY_LABEL.get("DASH-60 GENERATOR")!;
  if (cleaned.includes("AIR CART") || cleaned.includes("AIR")) return BY_LABEL.get("AIR CART")!;
  if (cleaned.includes("NITROGEN")) return BY_LABEL.get("NITROGEN CART")!;
  if (cleaned.includes("HYD")) return BY_LABEL.get("HYDRAULIC MULE")!;
  if (cleaned.includes("R-11") || cleaned.includes("REFUEL")) return BY_LABEL.get("R-11 REFUELER")!;
  if (cleaned.includes("JAMMER") || cleaned.includes("MJ-1")) return BY_LABEL.get("MJ-1 JAMMER")!;
  if (cleaned.includes("LADDER")) return BY_LABEL.get("MAINTENANCE LADDER")!;
  if (cleaned.includes("TOOL")) return BY_LABEL.get("TOOL CHEST")!;
  if (cleaned.includes("B-4")) return BY_LABEL.get("B-4 MAINTENANCE STAND")!;
  return BY_LABEL.get("MAINTENANCE STAND")!;
}
