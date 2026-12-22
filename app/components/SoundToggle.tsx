"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { SOUND_EVENT, isMuted, setMuted } from "@/app/lib/fx";

function subscribe(cb: () => void) {
  window.addEventListener(SOUND_EVENT, cb);
  return () => window.removeEventListener(SOUND_EVENT, cb);
}

/** ปุ่มเปิด/ปิดเสียงเอฟเฟกต์ */
export function SoundToggle() {
  const muted = useSyncExternalStore(subscribe, isMuted, () => true);
  return (
    <button
      type="button"
      className="nav-link-btn"
      onClick={() => setMuted(!muted)}
      aria-label={muted ? "เปิดเสียง" : "ปิดเสียง"}
      title={muted ? "เปิดเสียง" : "ปิดเสียง"}
    >
      {muted ? <VolumeX className="ic" /> : <Volume2 className="ic" />}
    </button>
  );
}
