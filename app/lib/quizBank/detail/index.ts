import { StageId } from "@/app/lib/stages";
import type { LevelDetail } from "../types";
import { DETAIL1 } from "./stage1";
import { DETAIL2 } from "./stage2";
import { DETAIL3 } from "./stage3";
import { DETAIL4 } from "./stage4";
import { DETAIL5 } from "./stage5";
import { DETAIL6 } from "./stage6";

/** คำอธิบายละเอียดของข้อสอบ: ดัชนีตรงกับ QUIZ_BANK[stage][level][item] */
export const QUIZ_DETAIL: Record<StageId, LevelDetail[]> = {
  1: DETAIL1,
  2: DETAIL2,
  3: DETAIL3,
  4: DETAIL4,
  5: DETAIL5,
  6: DETAIL6,
};
