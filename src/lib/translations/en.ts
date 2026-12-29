import type { Dict } from "./types";

export const en: Dict = {
  tagline: "Humanity Without Boundaries",
  heroTitle: "You are not alone.",
  heroSub:
    "Tell SAHAYA AI what you are going through — in your own words. You will get simple guidance and help finding support nearby.",
  inputLabel: "What is troubling you?",
  inputPlaceholder:
    "Describe your problem in your own words. For example: I lost my job and cannot pay rent this month...",
  submit: "Ask SAHAYA",
  submitting: "Thinking...",
  listen: "Listen to reply",
  stop: "Stop audio",
  loadingAudio: "Preparing voice...",
  audioError: "Sorry, the voice could not be played. Please try again.",
  you: "You",
  sahaya: "SAHAYA AI",
  disclaimer:
    "In an emergency, call 112 (national) or 108 (ambulance) right away. SAHAYA AI offers guidance, not professional medical or legal advice.",
  privacy:
    "Your message is kept private and used only to improve this service.",
  howTitle: "How SAHAYA helps",
  howItems: [
    {
      title: "Explain your problem",
      text: "Write in English, Hindi or Marathi, the way you would tell a friend. No forms, no paperwork.",
    },
    {
      title: "Get simple guidance",
      text: "Clear next steps in plain words, spoken aloud so anyone can follow along.",
    },
    {
      title: "Find real support",
      text: "Verified Indian helplines for emergencies, health, legal aid and more.",
    },
  ],
  supportTitle: "Humanitarian support lines",
  supportNote: "Free, government-run helplines you can call from any phone.",
  emergency: "Emergency",
  helplines: [
    { name: "National Emergency", number: "112", desc: "Police, fire, any emergency" },
    { name: "Ambulance", number: "108", desc: "Free emergency medical help" },
    { name: "Child Helpline", number: "1098", desc: "Children in distress" },
    { name: "Tele-MANAS", number: "14416", desc: "Mental health support" },
    { name: "Elder Line", number: "14567", desc: "Senior citizens in need" },
    { name: "NALSA Legal Aid", number: "15100", desc: "Free legal help" },
    { name: "Women Helpline", number: "181", desc: "Women in distress" },
    { name: "Kisan Call Centre", number: "1800-180-1551", desc: "Farmers and agriculture" },
  ],
  examplesLabel: "Or start with an example:",
  examples: [
    "I lost my job and cannot pay rent this month.",
    "My child is sick and the nearest hospital is far away.",
    "Someone is threatening me and I feel unsafe.",
  ],
  footer: "SAHAYA AI · Humanity Without Boundaries",
  genericError: "Something went wrong. Please check your connection and try again.",
  tooLong: "Please keep your message under 2000 characters.",
};
