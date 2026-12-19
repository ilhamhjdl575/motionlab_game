import { FirebaseApp, getApps, initializeApp } from "firebase/app";
import { GoogleAuthProvider, getAuth, signInWithPopup, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

function getFirebaseApp(): FirebaseApp {
  if (getApps().length > 0) return getApps()[0]!;
  return initializeApp(firebaseConfig);
}

export async function signInWithGooglePopup(): Promise<
  | { ok: true; idToken: string; email: string | null }
  | { ok: false; message: string }
> {
  if (!isFirebaseConfigured()) {
    return {
      ok: false,
      message:
        "ยังไม่ได้ตั้งค่า Firebase Config (NEXT_PUBLIC_FIREBASE_*) ใน .env.local",
    };
  }
  try {
    const auth = getAuth(getFirebaseApp());
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await signInWithPopup(auth, provider);
    const idToken = await cred.user.getIdToken();
    return { ok: true, idToken, email: cred.user.email };
  } catch (err) {
    const code = (err as { code?: string })?.code ?? "";
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
      return { ok: false, message: "ยกเลิกการเข้าสู่ระบบด้วย Google" };
    }
    return { ok: false, message: "เข้าสู่ระบบด้วย Google ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" };
  }
}

export async function signOutFirebase(): Promise<void> {
  if (!isFirebaseConfigured() || getApps().length === 0) return;
  try {
    await signOut(getAuth(getFirebaseApp()));
  } catch {
    // ignore
  }
}
