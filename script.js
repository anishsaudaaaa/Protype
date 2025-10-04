class TypingTest {
  constructor() {
    this.words = {
      easy: [
        "the",
        "quick",
        "brown",
        "fox",
        "jumps",
        "over",
        "lazy",
        "dog",
        "hello",
        "world",
        "this",
        "is",
        "a",
        "simple",
        "typing",
        "test",
        "practice",
        "makes",
        "perfect",
        "keep",
        "learning",
        "every",
        "day",
      ],
      medium: [
        "JavaScript is a powerful programming language",
        "Web development requires practice and patience",
        "Typing speed improves with consistent effort",
        "Modern applications use complex architectures",
        "Understanding algorithms helps problem solving",
        "Responsive design adapts to different screens",
      ],
      hard: [
        "The quintessential quick brown fox jumps over the lethargic canine companion",
        "Programming paradigms encompass various methodologies including object-oriented and functional approaches",
        "Sophisticated algorithms efficiently process enormous datasets with optimized computational complexity",
        "Comprehensive knowledge acquisition necessitates persistent dedication and methodological systematic study",
      ],
    };

    this.currentTest = {
      text: "",
      userInput: "",
      startTime: null,
      timer: null,
      isRunning: false,
      correctChars: 0,
      totalChars: 0,
    };

    this.history = JSON.parse(localStorage.getItem("typingTestHistory")) || [];

    this.initializeElements();
    this.attachEventListeners();
    this.loadHistory();
  }

  initializeElements() {
    this.textDisplay = document.getElementById("textDisplay");
    this.typingArea = document.getElementById("typingArea");
    this.startBtn = document.getElementById("startBtn");
    this.resetBtn = document.getElementById("resetBtn");
    this.difficultySelect = document.getElementById("difficulty");
    this.wpmDisplay = document.getElementById("wpm");
    this.accuracyDisplay = document.getElementById("accuracy");
    this.timerDisplay = document.getElementById("timer");
    this.results = document.getElementById("results");
    this.resultWpm = document.getElementById("resultWpm");
    this.resultAccuracy = document.getElementById("resultAccuracy");
    this.resultChars = document.getElementById("resultChars");
    this.historyContainer = document.getElementById("historyContainer");
    this.clearHistoryBtn = document.getElementById("clearHistory");
  }

  attachEventListeners() {
    this.startBtn.addEventListener("click", () => this.startTest());
    this.resetBtn.addEventListener("click", () => this.resetTest());
    this.typingArea.addEventListener("input", (e) => this.handleInput(e));
    this.clearHistoryBtn.addEventListener("click", () => this.clearHistory());
  }

  generateText(difficulty) {
    const words = this.words[difficulty];
    if (difficulty === "easy") {
      // For easy difficulty, create a longer text with simple words
      let text = [];
      for (let i = 0; i < 30; i++) {
        text.push(words[Math.floor(Math.random() * words.length)]);
      }
      return text.join(" ");
    } else if (difficulty === "medium") {
      // For medium difficulty, use complete sentences
      return words[Math.floor(Math.random() * words.length)];
    } else {
      // For hard difficulty, use complex sentences
      return words[Math.floor(Math.random() * words.length)];
    }
  }

  startTest() {
    const difficulty = this.difficultySelect.value;
    this.currentTest.text = this.generateText(difficulty);
    this.currentTest.startTime = Date.now();
    this.currentTest.isRunning = true;
    this.currentTest.correctChars = 0;
    this.currentTest.totalChars = 0;

    this.typingArea.disabled = false;
    this.typingArea.value = "";
    this.typingArea.focus();
    this.startBtn.disabled = true;
    this.resetBtn.disabled = false;
    this.difficultySelect.disabled = true;

    this.displayText();
    this.startTimer(60); // 60 seconds test
    this.results.style.display = "none";
  }

  startTimer(seconds) {
    let timeLeft = seconds;
    this.timerDisplay.textContent = timeLeft;

    this.currentTest.timer = setInterval(() => {
      timeLeft--;
      this.timerDisplay.textContent = timeLeft;

      if (timeLeft <= 0) {
        this.endTest();
      }
    }, 1000);
  }

  handleInput(e) {
    if (!this.currentTest.isRunning) return;

    this.currentTest.userInput = e.target.value;
    this.currentTest.totalChars = this.currentTest.userInput.length;

    // Calculate correct characters
    this.currentTest.correctChars = 0;
    for (let i = 0; i < this.currentTest.userInput.length; i++) {
      if (this.currentTest.userInput[i] === this.currentTest.text[i]) {
        this.currentTest.correctChars++;
      }
    }

    this.updateStats();
    this.displayText();

    // Check if user completed the text
    if (this.currentTest.userInput === this.currentTest.text) {
      this.endTest();
    }
  }

  updateStats() {
    const timeElapsed = (Date.now() - this.currentTest.startTime) / 1000 / 60; // in minutes
    const wordsTyped = this.currentTest.userInput.trim().split(/\s+/).length;
    const wpm = timeElapsed > 0 ? Math.round(wordsTyped / timeElapsed) : 0;

    const accuracy =
      this.currentTest.totalChars > 0
        ? Math.round(
            (this.currentTest.correctChars / this.currentTest.totalChars) * 100
          )
        : 100;

    this.wpmDisplay.textContent = wpm;
    this.accuracyDisplay.textContent = accuracy + "%";
  }

  displayText() {
    const text = this.currentTest.text;
    const userInput = this.currentTest.userInput;
    let displayHTML = "";

    for (let i = 0; i < text.length; i++) {
      if (i < userInput.length) {
        if (userInput[i] === text[i]) {
          displayHTML += `<span class="correct">${text[i]}</span>`;
        } else {
          displayHTML += `<span class="incorrect">${text[i]}</span>`;
        }
      } else if (i === userInput.length) {
        displayHTML += `<span class="current">${text[i]}</span>`;
      } else {
        displayHTML += text[i];
      }
    }

    this.textDisplay.innerHTML = displayHTML;
  }

  endTest() {
    this.currentTest.isRunning = false;
    clearInterval(this.currentTest.timer);
    this.typingArea.disabled = true;
    this.startBtn.disabled = false;
    this.difficultySelect.disabled = false;

    const finalWpm = parseInt(this.wpmDisplay.textContent);
    const finalAccuracy = parseInt(this.accuracyDisplay.textContent);

    this.showResults(finalWpm, finalAccuracy);
    this.saveToHistory(finalWpm, finalAccuracy);
  }

  showResults(wpm, accuracy) {
    this.resultWpm.textContent = wpm;
    this.resultAccuracy.textContent = accuracy + "%";
    this.resultChars.textContent = this.currentTest.totalChars;
    this.results.style.display = "block";
  }

  resetTest() {
    this.currentTest.isRunning = false;
    clearInterval(this.currentTest.timer);

    this.typingArea.disabled = true;
    this.typingArea.value = "";
    this.startBtn.disabled = false;
    this.resetBtn.disabled = true;
    this.difficultySelect.disabled = false;

    this.wpmDisplay.textContent = "0";
    this.accuracyDisplay.textContent = "100%";
    this.timerDisplay.textContent = "60";

    this.textDisplay.innerHTML =
      'Click "Start Test" to begin your typing test. The text will appear here.';
    this.results.style.display = "none";
  }

  saveToHistory(wpm, accuracy) {
    const testResult = {
      date: new Date().toLocaleString(),
      wpm: wpm,
      accuracy: accuracy,
      difficulty: this.difficultySelect.value,
      characters: this.currentTest.totalChars,
    };

    this.history.unshift(testResult);
    if (this.history.length > 10) {
      this.history = this.history.slice(0, 10);
    }

    localStorage.setItem("typingTestHistory", JSON.stringify(this.history));
    this.loadHistory();
  }

  loadHistory() {
    if (this.history.length === 0) {
      this.historyContainer.innerHTML =
        '<p class="no-history">No test history yet. Complete a test to see your progress!</p>';
      return;
    }

    this.historyContainer.innerHTML = this.history
      .map(
        (test) => `
            <div class="history-item">
                <div class="history-info">
                    <strong>${test.date}</strong>
                    <span>Difficulty: ${test.difficulty}</span>
                </div>
                <div class="history-stats">
                    <div class="history-stat">
                        <span>WPM</span>
                        <span>${test.wpm}</span>
                    </div>
                    <div class="history-stat">
                        <span>Accuracy</span>
                        <span>${test.accuracy}%</span>
                    </div>
                    <div class="history-stat">
                        <span>Chars</span>
                        <span>${test.characters}</span>
                    </div>
                </div>
            </div>
        `
      )
      .join("");
  }

  clearHistory() {
    if (confirm("Are you sure you want to clear all history?")) {
      this.history = [];
      localStorage.removeItem("typingTestHistory");
      this.loadHistory();
    }
  }
}

// Initialize the typing test when the page loads
document.addEventListener("DOMContentLoaded", () => {
  new TypingTest();
});
