// Firebase settings for this site. These values are not secret: the database rules and App Check control access.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBzDq4pLhbyBclikJcv6jWwjRXavgW0dTE",
  authDomain: "terraria-tracker-9e8bd.firebaseapp.com",
  databaseURL: "https://terraria-tracker-9e8bd-default-rtdb.firebaseio.com",
  projectId: "terraria-tracker-9e8bd",
  storageBucket: "terraria-tracker-9e8bd.firebasestorage.app",
  messagingSenderId: "897885626569",
  appId: "1:897885626569:web:b933b64bfe08e48e29ad18",

  // App Check (Fraud Defense, formerly reCAPTCHA Enterprise) site key. Required for the AI features.
  recaptchaType: "enterprise",
  recaptchaSiteKey: "6LcAXTkuAAAAAIcDr7BBpkENh_PP2mXEfrxKlNBn",

  // Gemini model for the AI features. Any model Firebase AI Logic lists as "billing not required" works.
  aiModel: "gemini-3.8-flash"
};
