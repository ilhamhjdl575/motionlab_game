"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export function Notifier() {
  return <ToastContainer position="top-center" limit={3} newestOnTop pauseOnFocusLoss={false} />;
}
