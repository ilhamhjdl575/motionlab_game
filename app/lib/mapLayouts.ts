// =========================================================================
// แผนที่ของหัวข้อ 2 (การเคลื่อนที่): มี 4 แบบ ผู้เล่นแต่ละคนได้แบบหนึ่งตาม seed
// ทุกแบบตรวจแล้ว (scripts/check-variants.ts) ว่าทำทุกภารกิจได้:
// - จากบ้านเดินตรงไปทางตะวันออกได้ 5 ช่อง และไปทางเหนือได้ 4 ช่อง โดยไม่ชนสิ่งกีดขวาง
// - มีช่องที่ Δx = 3, Δy = 4 (ทิศเหนือ) จากบ้าน ไม่ใช่สิ่งกีดขวาง
// - `shortest` = ระยะทางสั้นที่สุดจากบ้านไปโรงเรียน (เมตร) ที่เลี่ยงสิ่งกีดขวาง
// =========================================================================
import { variantRng } from "@/app/lib/variant";

export interface GridPoint {
  x: number;
  y: number;
}

export interface MapLayout {
  start: GridPoint;
  goal: GridPoint;
  obstacles: (GridPoint & { icon: string })[];
  /** ระยะทางสั้นที่สุดจากบ้านไปโรงเรียน (m) */
  shortest: number;
}

export const MAP_COLS = 8;
export const MAP_ROWS = 6;
/** เมตรต่อช่อง */
export const CELL_M = 10;

export const MAP_LAYOUTS: MapLayout[] = [
  {
    start: { x: 1, y: 4 },
    goal: { x: 6, y: 1 },
    obstacles: [
      { x: 3, y: 3, icon: "🌲" },
      { x: 4, y: 2, icon: "🌊" },
    ],
    shortest: 80,
  },
  {
    start: { x: 0, y: 5 },
    goal: { x: 5, y: 1 },
    obstacles: [
      { x: 2, y: 3, icon: "🌲" },
      { x: 3, y: 2, icon: "🪨" },
      { x: 4, y: 4, icon: "🌊" },
    ],
    shortest: 90,
  },
  {
    start: { x: 2, y: 4 },
    goal: { x: 7, y: 0 },
    obstacles: [
      { x: 4, y: 3, icon: "🌲" },
      { x: 5, y: 1, icon: "🌊" },
      { x: 6, y: 2, icon: "🌲" },
    ],
    shortest: 90,
  },
  {
    start: { x: 1, y: 5 },
    goal: { x: 6, y: 2 },
    obstacles: [
      { x: 3, y: 4, icon: "🌊" },
      { x: 4, y: 3, icon: "🌲" },
      { x: 5, y: 4, icon: "🪨" },
    ],
    shortest: 80,
  },
];

/** แผนที่ของผู้เล่นปัจจุบัน (ก่อนรู้ตัวผู้เล่นใช้แบบแรก) */
export function getMapLayout(): MapLayout {
  const idx = Math.floor(variantRng("map")() * MAP_LAYOUTS.length);
  return MAP_LAYOUTS[idx] ?? MAP_LAYOUTS[0];
}
