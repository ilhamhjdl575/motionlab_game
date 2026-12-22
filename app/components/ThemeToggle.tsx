"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const KEY = "motionlab-theme";
const EVENT = "motionlab-theme-change";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}
const get = () => document.documentElement.dataset.theme === "dark";

/** ปุ่มสลับโหมดมืด/สว่าง (จำค่าไว้ใน localStorage) */
export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, get, () => false);
  const toggle = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch {}
    window.dispatchEvent(new Event(EVENT));
  };
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={dark ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"}
      title={dark ? "โหมดสว่าง" : "โหมดมืด"}
    >
      {dark ? <Sun className="ic" /> : <Moon className="ic" />}
    </button>
  );
}
