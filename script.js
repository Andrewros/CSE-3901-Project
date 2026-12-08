
const questions = [
  "What is your dream?",
  "What are the two pillars of personal effectiveness?",
  "Why are failure and success both success?",
  "How do you become disciplined and free?",
  "How should you control your internal world?",
  "How should you think and make decisions?",
  "How do you become better at anything?",
  "How should you interact with other people?",
  "How should you approach strategy and conflict?",
  "How should you pursue financial freedom?"
];

const answers = [
  "Become the best version of yourself and achieve the freedom to live however you want. Build a network of friends, find a wife you love, play games, have adventures, and enjoy life like a kid. Pursue wealth as a means to freedom, not status. Never become financially free only to become a slave to social expectations.",

  "Intelligence and initiative. Intelligence determines the best actions; initiative ensures you perform them. Most people underestimate what they could accomplish because they limit their own actions. Develop both abilities. Ask yourself what the ideal version of you would do, and then do it.",

  "Every worthwhile attempt provides either a desirable outcome or valuable experience. Judge yourself by your decisions and actions rather than outcomes. Many seemingly lucky people simply made more attempts. Actively seek opportunities with limited downside and substantial upside. Do not fear failure; fear repeatedly sacrificing opportunities through inaction.",

  "Act according to your values rather than your immediate emotions. Make rules to follow like don't watch T.V. before 5PM. Accept discomfort instead of waiting for it to disappear. Confidence and momentum develop through repeated action. When unmotivated, break tasks into smaller steps. Follow your schedule, focus completely on your work, avoid unnecessary distractions, and take intentional breaks. Learn to enjoy the process itself.",

  "Thoughts influence emotions, emotions influence thoughts, and thoughts trigger other thoughts. Recognize these feedback loops without automatically believing them. Accept unwanted emotions without letting them dictate your behavior. Maintain positive self-talk based on your actions rather than external validation. Do not let other people control your emotional state.",

  "Accept uncertainty and evaluate actions by their expected long-term value. Update beliefs using evidence, test assumptions, and consider alternative explanations. Ask what would have to be true for something to make sense. Distinguish between thought mode and action mode: think when thinking is useful, but execute once a decision has been made. Do not confuse thinking with progress.",

  "Practice deliberately. Simulate situations, invent problems, test strategies, and learn from feedback. Study what you fear, prepare for it, and then experience it. Train observation, reasoning, communication, influence, and initiative. Repeatedly apply what you learn until it becomes intuitive. Protect your sleep, exercise, and meditate to maintain your capabilities.",

  "Take initiative. Many people want the same friendships, conversations, and experiences that you do but are afraid to initiate them. Talk to at least five people daily. Be confident, playful, curious, and energetic. Express your interest without neediness. Focus on whether you genuinely like someone rather than whether they like you. Respect rejection and never chase someone who wants distance.",

  "Observe carefully, understand people's incentives, and consider their perspectives. Identify assumptions, prepare ahead, preserve useful private information, and adapt when circumstances change. Learn negotiation and influence. Remember that some battles are best won by not fighting. Do not waste time seeking approval or arguing with people when nothing valuable can be gained.",

  "Be frugal and continuously experiment with low-cost business opportunities alongside your other responsibilities. Validate demand, limit downside, learn from failures, and scale successes. There is no fixed limit to how many businesses you can attempt over your lifetime. Build wealth to finance the life you actually want, not to impress others."
];


const promptText = document.querySelector("#promptText");
const modeLabel = document.querySelector("#modeLabel");
const progress = document.querySelector("#progress");
const voiceStatus = document.querySelector("#voiceStatus");
const startButton = document.querySelector("#startButton");
const nextButton = document.querySelector("#nextButton");
const listenButton = document.querySelector("#listenButton");
const jumpForm = document.querySelector("#jumpForm");
const cardNumberInput = document.querySelector("#cardNumber");

let currentIndex = 0;
let showingAnswer = false;
let started = false;
let recognition = null;
let listening = false;
let recognitionActive = false;
let lastNextCommandAt = 0;
const nextCommandCooldownMs = 250;
const minPromptFontSize = 20;

function hasContent() {
  return questions.length > 0 && answers.length > 0;
}

function getAnswerForCurrentQuestion() {
  return answers[currentIndex] ?? "No answer has been added for this question.";
}

function updateProgress() {
  const total = questions.length;
  const current = total === 0 ? 0 : currentIndex + 1;
  progress.textContent = `${current} / ${total}`;
  cardNumberInput.max = String(total);
}

function fitPromptText() {
  promptText.style.removeProperty("--prompt-font-size");
  promptText.scrollTop = 0;

  window.requestAnimationFrame(() => {
    const maxFontSize = parseFloat(window.getComputedStyle(promptText).fontSize);
    let low = minPromptFontSize;
    let high = maxFontSize;
    let best = minPromptFontSize;

    while (high - low > 0.5) {
      const mid = (low + high) / 2;
      promptText.style.setProperty("--prompt-font-size", `${mid}px`);

      if (promptText.scrollHeight <= promptText.clientHeight) {
        best = mid;
        low = mid;
      } else {
        high = mid;
      }
    }

    promptText.style.setProperty("--prompt-font-size", `${best}px`);
  });
}

function speak(text, afterSpeech) {
  window.speechSynthesis.cancel();

  if (!("speechSynthesis" in window)) {
    voiceStatus.textContent = "Speech is not supported in this browser";
    if (afterSpeech) afterSpeech();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  utterance.onstart = () => {
    voiceStatus.textContent = "Speaking";
  };
  utterance.onend = () => {
    voiceStatus.textContent = listening ? 'Listening for "next"' : "Voice ready";
    if (afterSpeech) afterSpeech();
  };
  utterance.onerror = () => {
    voiceStatus.textContent = "Speech stopped";
    if (afterSpeech) afterSpeech();
  };

  window.speechSynthesis.speak(utterance);
}

function showQuestion(shouldSpeak = started) {
  if (!hasContent()) {
    modeLabel.textContent = "Question";
    promptText.textContent = "Add questions and answers in script.js to begin.";
    updateProgress();
    fitPromptText();
    return;
  }

  showingAnswer = false;
  modeLabel.textContent = "Question";
  promptText.textContent = questions[currentIndex];
  updateProgress();
  fitPromptText();
  if (shouldSpeak) speak(questions[currentIndex]);
}

function showAnswer() {
  showingAnswer = true;
  modeLabel.textContent = "Answer";
  promptText.textContent = getAnswerForCurrentQuestion();
  updateProgress();
  fitPromptText();
  speak(getAnswerForCurrentQuestion());
}

function moveToNextQuestion() {
  currentIndex = (currentIndex + 1) % questions.length;
  showQuestion();
}

function handleNext() {
  if (!hasContent()) return;

  if (!started) {
    startPractice();
    return;
  }

  if (showingAnswer) {
    showingAnswer = false;
    moveToNextQuestion();
    return;
  }

  showAnswer();
}

function jumpToCard(event) {
  event.preventDefault();
  if (!hasContent()) return;

  const cardNumber = Number(cardNumberInput.value);

  if (!Number.isInteger(cardNumber) || cardNumber < 1 || cardNumber > questions.length) {
    voiceStatus.textContent = `Choose a card from 1 to ${questions.length}`;
    cardNumberInput.select();
    return;
  }

  currentIndex = cardNumber - 1;
  showQuestion(started);
  cardNumberInput.value = "";
}

function startListening() {
  if (!recognition || !listening || recognitionActive) return;

  const beginListening = () => {
    if (!recognition || !listening || recognitionActive) return;

    try {
      recognition.start();
      recognitionActive = true;
      listenButton.setAttribute("aria-pressed", "true");
      voiceStatus.textContent = 'Listening for "next"';
    } catch {
      recognitionActive = false;
    }
  };

  beginListening();
}

function stopListening() {
  if (!recognition) return;

  listening = false;
  listenButton.setAttribute("aria-pressed", "false");
  voiceStatus.textContent = "Voice ready";

  if (recognitionActive) {
    recognition.stop();
  }
}

function acceptNextCommand() {
  const now = Date.now();
  if (now - lastNextCommandAt < nextCommandCooldownMs) return false;

  lastNextCommandAt = now;
  return true;
}

function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    listenButton.disabled = true;
    listenButton.textContent = 'Speech input unavailable';
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";

  recognition.onresult = (event) => {
    const transcripts = Array.from(event.results)
      .slice(event.resultIndex)
      .map((result) => result[0].transcript.trim().toLowerCase())
      .join(" ");

    if (transcripts.split(/\s+/).includes("next") && acceptNextCommand()) {
      handleNext();
      if (recognitionActive) recognition.stop();
    }
  };

  recognition.onend = () => {
    recognitionActive = false;
    startListening();
  };

  recognition.onerror = (event) => {
    recognitionActive = false;

    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      listening = false;
      listenButton.setAttribute("aria-pressed", "false");
      voiceStatus.textContent = "Microphone permission needed";
      return;
    }

    voiceStatus.textContent = "Restarting listener";
    startListening();
  };
}

function toggleListening() {
  if (!started) {
    startPractice();
    return;
  }

  if (!recognition) return;

  if (listening) {
    stopListening();
  } else {
    listening = true;
    startListening();
  }
}

function startPractice() {
  if (!hasContent()) return;

  started = true;
  listening = Boolean(recognition);
  startButton.hidden = true;
  startListening();
  showQuestion(true);
}

startButton.addEventListener("click", startPractice);
nextButton.addEventListener("click", handleNext);
listenButton.addEventListener("click", toggleListening);
jumpForm.addEventListener("submit", jumpToCard);

setupSpeechRecognition();
showQuestion(false);
voiceStatus.textContent = "Press Start";
