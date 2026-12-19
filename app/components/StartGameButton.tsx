"use client";

import React, { useState } from "react";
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
      <button type="button" onClick={handleClick} className="btn-start-game">
        <span>▶</span>
        <span>เริ่มเกม (Start Game)</span>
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
