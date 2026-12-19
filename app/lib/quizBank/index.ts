import { StageId } from "@/app/lib/stages";
import type { LevelBank } from "./types";
import { STAGE1 } from "./stage1";
import { STAGE2 } from "./stage2";
import { STAGE3 } from "./stage3";
import { STAGE4 } from "./stage4";
import { STAGE5 } from "./stage5";
import { STAGE6 } from "./stage6";

/** คลังข้อสอบ: ดัชนีตรงกับ LEVELS[stage] */
export const QUIZ_BANK: Record<StageId, LevelBank[]> = {
  1: STAGE1,
  2: STAGE2,
  3: STAGE3,
  4: STAGE4,
  5: STAGE5,
  6: STAGE6,
};
