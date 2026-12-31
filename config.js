/**
 * ============================================================================
 *  2027 NEW YEAR GIFT — SIMPLE CONFIG
 * ============================================================================
 *  Just edit the name, letter, optional Polaroid photos, and question below!
 *  Tip: To test the 12:00 midnight transition right now, open:
 *       index.html?demo=1
 * ============================================================================
 */

window.GIFT_CONFIG = {
  // Owner password for admin.html (change this before uploading to GitHub!)
  ownerPassword: "omar2027",

  // Default person (used if someone opens index.html without a personal #p= link)
  name: "نور",
  toLabel: "إلى نور",
  greetingName: "نور",

  // Unlocks at 12:00 AM on Jan 1, 2027 (viewer's local time)
  targetIsoLocal: "2027-01-01T00:00:00",
  fireworksMs: 10000,

  // Countdown screen text
  countdownTitle: "العد التنازلي",
  countdownHint: "الهدية هتتفتح ليلة 31 ديسمبر الساعة 12",

  // Envelope prompt
  envelopeHint: "دوس على الظرف",

  // Letter inside the cream card (with burgundy bow)
  letterBadge: "جواب",
  letterSalutation: "نور،",
  letterParagraphs: [
    "السنة دي جريت بسرعة، بس أحلى حاجة فيها إنك كنتي فيها.",
    "شكراً على كل خروجة وكل ضحكة وكل لحظة حلوة عدّينا بيها سوا.",
    "بتمنالك سنة جديدة هادية ومليانة فرحة وراحة بال."
  ],
  letterSignature: "— عمر ♥",

  // Final Question
  questionKicker: "ONE LAST THING",
  questionText: "نكمّل 2027 سوا؟",
  yesText: "أكيد",
  noInitialText: "هفكر",
  noSubHint: "مفيش تفكير في الموضوع ده",
  noDodges: [
    "مفيش تفكير في الموضوع ده 😄",
    "عشان خاطري 🥺",
    "يلا بقى دوسي أكيد!",
    "عمر هيزعل كده 😢",
    "مافيش اختيار تاني ✨"
  ],

  // After pressing "أكيد" (Yes)
  yesCelebrationTitle: "أحلى بداية لـ 2027 سوا ♥",
  yesCelebrationNote: "كل سنة وإنتي طيبة يا نور، ويارب السنة الجاية كلها فرحة."
};
