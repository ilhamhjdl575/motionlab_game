"use client";

import { useSyncExternalStore } from "react";
import { isTeacherMode, subscribeTeacherMode } from "@/app/lib/teacherMode";

export function useTeacherMode(): boolean {
  return useSyncExternalStore(subscribeTeacherMode, isTeacherMode, () => false);
}
