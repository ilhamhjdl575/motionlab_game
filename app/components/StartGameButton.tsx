"use client";

import React, { useState } from "react";
import { Play, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { getStoredProfile } from "@/app/lib/progress";
import { AuthStartModal } from "@/app/components/AuthStartModal";

export function StartGameButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleClick = () => {
    const profile = getStoredProfile();
    if (profile.fullName) {
      router.push("/select");
    } else {
      setOpen(true);
    }
  };

  return (
    <>
      <button type="button" onClick={handleClick} className="btn-start-game btn-start-hero">
        <span className="start-play-disc" aria-hidden="true">
          <Play className="ic" style={{ fill: "currentColor", marginLeft: 2 }} />
        </span>
        <span className="start-btn-text">
          <span className="start-btn-main">เริ่มผจญภัย!</span>
          <span className="start-btn-sub">Start Game</span>
        </span>
        <Sparkles className="ic start-sparkle" aria-hidden="true" />
      </button>

      {open && (
        <AuthStartModal
          onClose={() => setOpen(false)}
          onComplete={() => {
            setOpen(false);
            router.push("/select");
          }}
        />
      )}
    </>
  );
}
