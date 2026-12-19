
const questions = [
  "What values are most important to you?",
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
  "Being happy and having fun everything else like morality should be because they support these values because your an empathetic person. And then out of these what comes third is achieving your dreams. Nothing above should be sacrificed long term in pursuit of dreams.",
  `You have 3 dreams and write these all down.

1. Become the best version of yourself. Continuously develop your intelligence, initiative, discipline, and abilities. This isn't even necessarily an end goal but something that needs to always be acted on. Performing bad actions in the moment makes you more likely to do that in the future thus hurting your goal and the action is harmful to you so your not living it in the moment. Take solace in working towards your dream and not a vice. You should be an ultimate in ur values. Don't consider the costs of an action. Consider the costs of being a person that does an action.

2. Find a wife you love. Build a meaningful relationship with someone you genuinely enjoy spending your life with.

3. Build a network and become free. Build friendships, have adventures, play games, and enjoy life like a kid. Pursue wealth for freedom, not status. Never become financially free only to become a slave to social expectations.`,

  `There are 2 pillars of personal effectiveness.

1. Intelligence. Determine the best actions to take. Continuously improve your ability to reason, learn, and make decisions. Mistakes in real life are invisible intelligences goal is to find these. For example people tend to hide mistakes instead of solve them because lazy. 

2. Initiative. Execute those actions. Most people underestimate what they could accomplish because they limit their own actions. Ask yourself what the ideal version of you would do, and then do it.`,

  `There is 1 principle of failure and success.

1. Every worthwhile attempt is valuable. You either achieve a desirable outcome or gain valuable experience. Thus failure and success are both success. The biggest failure is neither. This create your own luck. Many seemingly lucky people simply made more attempts. Fear losing opportunities through inaction not an opportunity going bad. Mistakes are invisible. Imagine being fifty and alone and what will you regret. The failures or the fact that there was that attempt you could have done to make your life better.`,

  `There are 5 principles of discipline and freedom.

1. Follow your values, not your emotions. Establish rules and follow them, such as not watching TV before 4 PM. Doing some activities less will increase enjoyment while doing them so do that.

2. Accept discomfort. Do not wait until you feel motivated. Confidence and momentum develop through repeated action. Any unhealthy vice simply steals more happiness from the future. 

3. Start small. When unmotivated, break tasks into smaller, manageable steps.

4. Protect your attention. Follow your schedule, focus completely on your work, avoid unnecessary distractions, and take intentional breaks.

5. Enjoy the process. Learn to enjoy performing the work itself rather than only achieving its outcome.`,

  `There are 3 principles of controlling your internal world.

1. Recognize feedback loops. Thoughts influence emotions, emotions influence thoughts, and thoughts trigger other thoughts. There is an evil you inside you trying to sabotage your feedback loops. Recognize it and recognize it's a part of you but don't let it. It gets stronger when hated and weaker when accepted but ignored. Hence why discomfort and haki is so powerful.

2. Accept your emotions. Allow unwanted emotions to exist without letting them dictate your behavior.

3. Develop internal validation. Maintain positive self-talk based on your actions. Do not let other people control your emotional state. Remember much of what you are gonna see in the external world is gonna be the loudest people who aren't necessarily gonna be the smartest in fact online the biggest are likely gonna be the ones who can appeal to dumb people and kids since they are a loyal following.`,

  `There are 5 principles of thinking and decision-making.

1. Think in expected value. Accept uncertainty and evaluate actions by their expected long-term value.

2. Think scientifically. Update your beliefs using evidence and test your assumptions.

3. Consider alternatives. Explore alternative explanations and ask what would have to be true for something to make sense.

4. Separate thought mode from action mode. Think when thinking is useful, but execute once a decision has been made without second guessing.

5. Think associatively. Thoughts trigger other thoughts. Use this deliberately to maximize understanding and retention. When making a decision, explicitly articulate why you made it and what problem it solves. For example, instead of thinking "I need a flag," think "I need a flag because tracking visited nodes prevents infinite cycling." When you recognize that you might forget something, create associations that help you reconstruct it. Optimize not only what you think about but also what subsequent thoughts your thoughts trigger. And also what thoughts should remind you of this.`,

  `There is 1 principle of improvement.

1. Practice deliberately. Simulate situations, invent problems, test strategies, and learn from feedback. Good way to do this is Journal unique application of this journal every day. This should be studied like the bible.`,

  `There are 4 principles of social interaction.

1. Take initiative. Many people want the same friendships, conversations, and experiences that you do but are afraid to initiate them. Practice this by talking to 5 people per day.

2. Be confident, playful, curious, and energetic.

3. Seek connection, not validation. Express interest without neediness. Focus on whether you genuinely like someone rather than whether they like you.

4. Respect rejection. Never chase someone who wants distance. Some people will just value different things than you just like you value different things than them.`,

  `There are 5 principles of strategy and conflict.

1. Observe carefully. Understand people's incentives, assumptions, and perspectives. There job to be done.

2. Prepare ahead. Anticipate possible situations and preserve useful private information. And practice tactics.

3. Test assumptions and remain adaptable. Change your strategy when assumptions change.

4. Manipulate opponents model of reality. Do not share your own hand.

5. Choose your battles. Some battles are best won by not fighting. Never waste time arguing or seeking approval when nothing valuable can be gained.`,

  `There are 2 principles of financial freedom.

1. Be frugal. Preserve your resources and avoid unnecessary expenses.

2. Experiment continuously. Pursue low-cost business opportunities alongside your other responsibilities.
`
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
