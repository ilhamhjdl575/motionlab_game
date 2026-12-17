// =========================================================================
// ระบบตรวจคำตอบ Quick-Check ท้ายฐานการเรียนรู้ทั้ง 3 ฐาน
// =========================================================================

const QUIZ_ANSWERS: Record<number, { correct: "A" | "B" | "C"; msg: string }> = {
  1: {
    correct: "B",
    msg: "✅ ถูกต้อง! แรงลัพธ์ ΣF = 50 N (ซ้าย) - 30 N (ขวา) = 20 N ไปทางซ้าย และตามกฎข้อที่ 2 ของนิวตัน a = ΣF / m = 20 / 10 kg = 2.0 m/s² ไปทางซ้ายครับ",
  },
  2: {
    correct: "B",
    msg: '✅ ถูกต้อง! การเดินทางในแนวตั้งฉาก 30 m และ 40 m ทำให้เกิดรูปสามเหลี่ยมมุมฉาก ขนาดของการกระจัด <span class="vec">s</span> = √(30² + 40²) = 50.0 m ส่วนระยะทางรวม s = 30 + 40 = 70 m ครับ',
  },
  3: {
    correct: "B",
    msg: "✅ ถูกต้อง! ตามกฎข้อที่ 1 ของนิวตัน (กฎความเฉื่อย) เมื่อไม่มีแรงลัพธ์มากระทำ (ΣF = 0) ในอวกาศที่ไร้แรงต้าน วัตถุจะเคลื่อนที่ต่อไปด้วยความเร็ว 10 m/s คงที่ตลอดไปครับ",
  },
};

export function checkQuiz(baseNum: number, choice: "A" | "B" | "C"): void {
  const info = QUIZ_ANSWERS[baseNum];
  const fb = document.getElementById("q" + baseNum + "-feedback");
  if (!info || !fb) return;

  document.querySelectorAll(".q" + baseNum + "-btn").forEach((btn) => {
    btn.classList.remove("correct", "wrong");
  });

  const picked = document.getElementById("q" + baseNum + "-opt-" + choice);
  fb.style.display = "block";

  if (choice === info.correct) {
    picked?.classList.add("correct");
    fb.style.background = "#dcfce7";
    fb.style.color = "#14532d";
    fb.style.border = "1px solid #16a34a";
    fb.innerHTML = info.msg;
  } else {
    picked?.classList.add("wrong");
    fb.style.background = "#fee2e2";
    fb.style.color = "#7f1d1d";
    fb.style.border = "1px solid #dc2626";
    fb.textContent =
      "❌ ยังไม่ถูกครับ ลองสังเกตผลการทดลองในฐานนี้อีกครั้งแล้วเลือกคำตอบใหม่นะครับ!";
  }
}
