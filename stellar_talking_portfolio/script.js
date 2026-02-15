/*
  Talking avatar experience
  Uses browser text to speech and a lightweight lip sync animation.
  The lip sync is an on screen mouth overlay that reacts to speech boundaries.
*/

const skillCards = document.querySelectorAll(".skill-card");
const avatarText = document.getElementById("avatar-text");
const voiceToggle = document.getElementById("voice-toggle");
const avatarCard = document.getElementById("avatar-card");

let voiceOn = true;
let isSpeaking = false;
let pulseTimer = null;

const messages = {
  workshops:
    "Hi, I am Dania. I run GenAI workshops that are hands on and practical. I start with safe boundaries, then I guide people through real tasks using ChatGPT, Claude, or Copilot. The goal is simple: by the end, the team feels confident and knows exactly how to apply AI in their daily work.",
  adoption:
    "Hi, I am Dania. I focus on adoption, not hype. I help organizations move from curiosity to operational change by selecting the right workflows, creating a simple rollout plan, and defining what success looks like. When people see results quickly, adoption becomes natural.",
  prompting:
    "Hi, I am Dania. Strong prompts are really strong thinking. I build reusable prompt patterns, templates, and checklists that keep output quality high and reduce risk. I also teach teams how to iterate properly so they can get consistent value from the tools.",
  change:
    "Hi, I am Dania. Real change needs momentum. I build small champion groups, create simple habits, and design sessions that make people want to use the tools. I keep the energy high, and I make the next step obvious so adoption does not stall after the workshop.",
  demos:
    "Hi, I am Dania. I prototype fast. I build small demos and proof of concepts that match the client reality so stakeholders can feel the value. When a workflow becomes visible in a demo, decision making becomes easy and the conversation shifts from opinion to impact.",
  governance:
    "Hi, I am Dania. Responsible AI is how you scale. I help teams define what data is safe, how to handle sensitive content, and how to review outputs. When governance is clear and practical, it becomes an enabler that unlocks adoption.",
  storytelling:
    "Hi, I am Dania. I communicate with clarity. I connect the technical details to outcomes leaders care about, then I close with a concrete plan. I want every session to end with alignment, confidence, and a clear next action."
};

function getHtmlForMessage(key) {
  const baseIntro = "<b>Hi, I am Dania.</b> ";
  const full = messages[key] || messages.workshops;
  const cleaned = full.replace(/^Hi, I am Dania\.?\s*/i, "");
  return baseIntro + cleaned;
}

function stopLipSync() {
  isSpeaking = false;
  if (avatarCard) avatarCard.classList.remove("talking");
  if (pulseTimer) {
    clearTimeout(pulseTimer);
    pulseTimer = null;
  }
}

function pulseMouth() {
  if (!avatarCard) return;
  avatarCard.classList.add("talking");
  if (pulseTimer) clearTimeout(pulseTimer);
  pulseTimer = setTimeout(() => {
    if (!isSpeaking) avatarCard.classList.remove("talking");
  }, 120);
}

// Text to speech
function speak(text) {
  if (!voiceOn) return;
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.03;
  utterance.pitch = 1.02;
  utterance.lang = "en-US";

  utterance.onstart = () => {
    isSpeaking = true;
    pulseMouth();
  };

  // Use boundary events as a lightweight proxy for syllables/words
  utterance.onboundary = () => {
    if (!isSpeaking) return;
    pulseMouth();
  };

  utterance.onend = () => {
    stopLipSync();
  };

  utterance.onerror = () => {
    stopLipSync();
  };

  window.speechSynthesis.speak(utterance);
}

// Handle skill card click
skillCards.forEach((card) => {
  card.addEventListener("click", () => {
    skillCards.forEach((c) => c.classList.remove("active"));
    card.classList.add("active");

    const key = card.getAttribute("data-skill");
    const plainText = messages[key] || messages.workshops;

    avatarText.innerHTML = getHtmlForMessage(key);
    speak(plainText);
  });
});

// Voice toggle button
if (voiceToggle) {
  voiceToggle.addEventListener("click", () => {
    voiceOn = !voiceOn;
    voiceToggle.setAttribute("aria-pressed", String(voiceOn));
    voiceToggle.textContent = voiceOn ? "🔊 Voice on" : "🔈 Voice muted";

    if (!voiceOn && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      stopLipSync();
    }
  });
}

// On first load, speak default active card once
window.addEventListener("load", () => {
  const activeCard = document.querySelector(".skill-card.active");
  if (!activeCard) return;
  const key = activeCard.getAttribute("data-skill") || "workshops";
  const text = messages[key];
  avatarText.innerHTML = getHtmlForMessage(key);
  speak(text);
});
