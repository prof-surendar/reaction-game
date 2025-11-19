const { useState, useEffect, useMemo, useRef } = React;

const GAMES = [
  {
    id: "pure-reaction",
    name: "Pure Reaction",
    tagline: "Tap the panel the instant it flashes green.",
    difficulty: 1,
    category: "Core speed",
  },
  {
    id: "math-blitz",
    name: "Math Blitz",
    tagline: "Solve quick maths under time pressure.",
    difficulty: 2,
    category: "Mental agility",
  },
  {
    id: "aim-trainer",
    name: "Aim Trainer",
    tagline: "Click moving targets as fast as you can.",
    difficulty: 3,
    category: "Precision",
  },
  {
    id: "color-conflict",
    name: "Color Conflict",
    tagline: "Pick the ink colour, not the word.",
    difficulty: 2,
    category: "Cognitive control",
  },
  {
    id: "number-memory",
    name: "Number Memory",
    tagline: "Remember and replay the growing sequence.",
    difficulty: 3,
    category: "Working memory",
  },
  {
    id: "typing-sprint",
    name: "Typing Sprint",
    tagline: "Type the word perfectly, no mistakes.",
    difficulty: 2,
    category: "Fine control",
  },
  {
    id: "arrow-rush",
    name: "Arrow Rush",
    tagline: "Hit the matching arrow key instantly.",
    difficulty: 3,
    category: "Key reflex",
  },
  {
    id: "flash-grid",
    name: "Flash Tap Grid",
    tagline: "Tap the tile that lights up first.",
    difficulty: 2,
    category: "Spatial speed",
  },
];

function DifficultyDots({ level }) {
  const dots = [1, 2, 3, 4];
  return (
    <span className="difficulty-dots" aria-label={`difficulty-${level}`}>
      {dots.map((d) => {
        let cls = "dot";
        if (d <= level) {
          if (level === 1) cls += " filled";
          if (level === 2) cls += " medium";
          if (level === 3 && d >= 3) cls += " hard";
          if (level >= 4 && d >= 3) cls += " extreme";
        }
        return <span key={d} className={cls} />;
      })}
    </span>
  );
}

function GameCard({ game, isActive, onSelect, bestMs }) {
  return (
    <button
      className={"game-card" + (isActive ? " active" : "")}
      onClick={() => onSelect(game.id)}
      type="button"
    >
      <div className="game-card-highlight" />
      <div className="game-card-header">
        <div>
          <div className="game-card-title">{game.name}</div>
          <div className="game-card-tagline">{game.tagline}</div>
        </div>
        <div className="game-icon-bubble" aria-hidden="true">
          {game.name[0]}
        </div>
      </div>
      <div className="game-card-meta">
        <span>
          <span className="game-tag">{game.category}</span>
        </span>
        <span>
          <DifficultyDots level={game.difficulty} />
        </span>
      </div>
      {bestMs != null && (
        <div className="game-card-meta" style={{ marginTop: "0.5rem" }}>
          <span style={{ fontSize: "0.76rem", color: "#9ca3af" }}>
            Best: <strong style={{ color: "#e5e7eb" }}>{bestMs.toFixed(0)} ms</strong>
          </span>
          <span style={{ fontSize: "0.7rem", color: "#6b7280" }}>session</span>
        </div>
      )}
    </button>
  );
}

// --- Pure Reaction Time Game ---

function PureReactionGame({ onScore }) {
  const [phase, setPhase] = useState("idle"); // idle | waiting | ready | result | too-soon
  const [message, setMessage] = useState("Tap to begin. Wait for green!");
  const [reactionMs, setReactionMs] = useState(null);
  const [delayId, setDelayId] = useState(null);
  const startTimeRef = useRef(null);

  useEffect(() => () => delayId && clearTimeout(delayId), [delayId]);

  const scheduleReady = () => {
    const min = 800;
    const max = 2800;
    const delay = Math.random() * (max - min) + min;
    const id = setTimeout(() => {
      setPhase("ready");
      setMessage("GO! Tap now.");
      startTimeRef.current = performance.now();
    }, delay);
    setDelayId(id);
  };

  const handleTap = () => {
    if (phase === "idle" || phase === "result") {
      setReactionMs(null);
      setPhase("waiting");
      setMessage("Get ready... wait for green.");
      scheduleReady();
      return;
    }

    if (phase === "waiting") {
      if (delayId) clearTimeout(delayId);
      setDelayId(null);
      setPhase("too-soon");
      setMessage("Too soon! Tap to try again.");
      setReactionMs(null);
      return;
    }

    if (phase === "ready") {
      const end = performance.now();
      const delta = end - (startTimeRef.current || end);
      setReactionMs(delta);
      setPhase("result");
      setMessage("Nice! Tap to play again.");
      if (onScore && delta > 0) onScore(delta);
      return;
    }

    if (phase === "too-soon") {
      setPhase("idle");
      setMessage("Tap to begin. Wait for green!");
      setReactionMs(null);
      return;
    }
  };

  let boxClass = "reaction-box " + phase;

  return (
    <div className="game-view">
      <div className="game-title-row">
        <h2>Pure Reaction</h2>
        <span className="pill-badge green">Core speed</span>
      </div>
      <p className="game-description">
        Tap anywhere on the panel. Wait until it turns <strong>green</strong>, then tap as fast as
        you can. If you tap while it&apos;s still dark, that&apos;s too soon.
      </p>
      <div className="game-meta-inline">
        <span>Target: under 250 ms consistently.</span>
        <span className="badge-soft cyan">Visual cue only</span>
      </div>

      <div className="game-surface">
        <div className="game-surface-inner">
          <button type="button" className={boxClass} onClick={handleTap}>
            <div className="small-label">Tap Panel</div>
            <div className="game-surface-large-text">
              {phase === "waiting" && "Get ready"}
              {phase === "ready" && "NOW"}
              {phase === "idle" && "Start"}
              {phase === "result" && "Result"}
              {phase === "too-soon" && "Too soon"}
            </div>
            <div className="game-surface-status">{message}</div>
            {reactionMs != null && (
              <div className="reaction-time-display">{reactionMs.toFixed(0)} ms</div>
            )}
          </button>
          <div className="best-score-row">
            <span>
              Tip: relax your shoulders, focus on the center, and breathe out just before the flash.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Math Blitz ---

function createMathQuestion(level) {
  const ops = ["+", "-", "×"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a, b, answer;

  if (level <= 2) {
    a = Math.floor(Math.random() * 9) + 1;
    b = Math.floor(Math.random() * 9) + 1;
  } else {
    a = Math.floor(Math.random() * 40) + 10;
    b = Math.floor(Math.random() * 40) + 10;
  }

  if (op === "+") answer = a + b;
  else if (op === "-") answer = a - b;
  else answer = a * b;

  const correct = answer;
  const options = new Set([correct]);
  while (options.size < 4) {
    const delta = Math.floor(Math.random() * 7) - 3;
    options.add(correct + delta || correct + 5);
  }
  const arr = Array.from(options);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return {
    a,
    b,
    op,
    answer: correct,
    options: arr,
  };
}

function MathBlitzGame({ onScore }) {
  const [running, setRunning] = useState(false);
  const [question, setQuestion] = useState(() => createMathQuestion(1));
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastTimeMs, setLastTimeMs] = useState(null);
  const [level, setLevel] = useState(1);
  const startTimeRef = useRef(null);

  const handleStart = () => {
    setRunning(true);
    setStreak(0);
    setLastTimeMs(null);
    setLevel(1);
    const q = createMathQuestion(1);
    setQuestion(q);
    startTimeRef.current = performance.now();
  };

  const nextQuestion = (nextLevel) => {
    const q = createMathQuestion(nextLevel);
    setQuestion(q);
    setLevel(nextLevel);
    startTimeRef.current = performance.now();
  };

  const handleAnswer = (value) => {
    if (!running) return;
    const end = performance.now();
    const delta = end - (startTimeRef.current || end);

    if (value === question.answer) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setLastTimeMs(delta);
      if (newStreak > bestStreak) setBestStreak(newStreak);
      if (onScore) onScore(delta);
      const nextLevel = newStreak >= 5 ? 2 : 1;
      nextQuestion(nextLevel);
    } else {
      setRunning(false);
      setLastTimeMs(null);
    }
  };

  return (
    <div className="game-view">
      <div className="game-title-row">
        <h2>Math Blitz</h2>
        <span className="pill-badge blue">Mental agility</span>
      </div>
      <p className="game-description">
        Solve as many small equations as you can <strong>in a row</strong>. The quicker your answer,
        the better your reaction score.
      </p>
      <div className="game-meta-inline">
        <span>Streak based difficulty. Miss one and the run ends.</span>
        <span className="badge-soft.amber badge-soft">Operations: +, -, ×</span>
      </div>

      <div className="game-surface">
        <div className="game-surface-inner">
          {!running && (
            <>
              <div className="game-surface-status">
                Hit start, then tap the correct answer as soon as you see the equation.
              </div>
              <button className="primary-btn" type="button" onClick={handleStart}>
                Start run
              </button>
              <div className="best-score-row">
                <span>
                  Best streak this session: <strong>{bestStreak}</strong>
                </span>
              </div>
            </>
          )}

          {running && (
            <>
              <div className="small-label">Level {level}</div>
              <div className="math-expression">
                {question.a} {question.op} {question.b} = ?
              </div>
              <div className="answer-grid">
                {question.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className="answer-btn"
                    onClick={() => handleAnswer(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="aim-counter-row" style={{ marginTop: "0.6rem" }}>
                <span>
                  Streak: <strong>{streak}</strong>
                </span>
                {lastTimeMs != null && (
                  <span>
                    Last time: <strong>{lastTimeMs.toFixed(0)} ms</strong>
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Aim Trainer ---

function AimTrainerGame({ onScore }) {
  const [running, setRunning] = useState(false);
  const [hitCount, setHitCount] = useState(0);
  const [totalNeeded] = useState(10);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });
  const [lastShotMs, setLastShotMs] = useState(null);
  const [bestMs, setBestMs] = useState(null);
  const lastSpawnRef = useRef(null);

  const randomPos = () => ({
    x: 10 + Math.random() * 80,
    y: 15 + Math.random() * 70,
  });

  const handleStart = () => {
    setRunning(true);
    setHitCount(0);
    setLastShotMs(null);
    setTargetPos(randomPos());
    lastSpawnRef.current = performance.now();
  };

  const handleHit = () => {
    if (!running) return;
    const now = performance.now();
    const delta = now - (lastSpawnRef.current || now);
    setHitCount((c) => c + 1);
    setLastShotMs(delta);
    if (onScore) onScore(delta);
    if (!bestMs || delta < bestMs) setBestMs(delta);

    if (hitCount + 1 >= totalNeeded) {
      setRunning(false);
      return;
    }

    setTargetPos(randomPos());
    lastSpawnRef.current = performance.now();
  };

  return (
    <div className="game-view">
      <div className="game-title-row">
        <h2>Aim Trainer</h2>
        <span className="pill-badge purple">Precision</span>
      </div>
      <p className="game-description">
        Click the glowing orb as quickly as you can each time it appears. Great for mouse control and
        hand-eye coordination.
      </p>
      <div className="game-meta-inline">
        <span>Short burst of {totalNeeded} targets.</span>
        <span className="badge-soft pink">Best shot reaction tracked</span>
      </div>

      <div className="game-surface">
        <div className="game-surface-inner">
          {!running && (
            <>
              <div className="game-surface-status">
                Press start, then chase the orb. Click right on its center for each hit.
              </div>
              <button className="primary-btn" type="button" onClick={handleStart}>
                Start round
              </button>
              <div className="aim-counter-row" style={{ marginTop: "0.7rem" }}>
                <span>
                  Best single shot: {bestMs ? <strong>{bestMs.toFixed(0)} ms</strong> : "–"}
                </span>
              </div>
            </>
          )}
          {running && (
            <>
              <div className="aim-area">
                <button
                  type="button"
                  className="aim-target"
                  style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
                  onClick={handleHit}
                />
              </div>
              <div className="aim-counter-row">
                <span>
                  Hit: <strong>{hitCount}</strong> / {totalNeeded}
                </span>
                {lastShotMs != null && (
                  <span>
                    Last shot: <strong>{lastShotMs.toFixed(0)} ms</strong>
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Color Conflict (Stroop-like) ---

const COLOR_WORDS = [
  { text: "RED", color: "#ef4444", key: "R" },
  { text: "BLUE", color: "#3b82f6", key: "B" },
  { text: "GREEN", color: "#22c55e", key: "G" },
  { text: "YELLOW", color: "#eab308", key: "Y" },
];

function randomColorChallenge() {
  const word = COLOR_WORDS[Math.floor(Math.random() * COLOR_WORDS.length)];
  let ink;
  do {
    ink = COLOR_WORDS[Math.floor(Math.random() * COLOR_WORDS.length)];
  } while (ink.text === word.text);
  return { word, ink };
}

function ColorConflictGame({ onScore }) {
  const [challenge, setChallenge] = useState(() => randomColorChallenge());
  const [running, setRunning] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastMs, setLastMs] = useState(null);
  const startRef = useRef(null);

  const startRound = () => {
    setRunning(true);
    setChallenge(randomColorChallenge());
    startRef.current = performance.now();
  };

  const handleChoice = (key) => {
    if (!running) return;
    const end = performance.now();
    const delta = end - (startRef.current || end);

    const correctKey = challenge.ink.key;
    if (key === correctKey) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setLastMs(delta);
      if (newStreak > bestStreak) setBestStreak(newStreak);
      if (onScore) onScore(delta);
      setChallenge(randomColorChallenge());
      startRef.current = performance.now();
    } else {
      setRunning(false);
      setStreak(0);
      setLastMs(null);
    }
  };

  return (
    <div className="game-view">
      <div className="game-title-row">
        <h2>Color Conflict</h2>
        <span className="pill-badge blue">Cognitive control</span>
      </div>
      <p className="game-description">
        You see a colour word, but the <strong>ink</strong> is different. Choose the colour of the
        ink, not what the word says.
      </p>
      <div className="game-meta-inline">
        <span>Trains inhibition and selective attention.</span>
        <span className="badge-soft cyan">Great warm-up before focus work</span>
      </div>

      <div className="game-surface">
        <div className="game-surface-inner">
          {!running && (
            <>
              <div className="game-surface-status">
                Press start, then tap the colour name that matches the ink shade, not the word.
              </div>
              <button className="primary-btn" type="button" onClick={startRound}>
                Start
              </button>
              <div className="best-score-row">
                <span>
                  Best streak: <strong>{bestStreak}</strong>
                </span>
              </div>
            </>
          )}

          {running && (
            <>
              <div className="color-row">
                <div className="color-chip" style={{ color: challenge.ink.color }}>
                  <span className="color-chip-inner">{challenge.word.text}</span>
                </div>
              </div>
              <div className="color-buttons">
                {COLOR_WORDS.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    className="color-btn"
                    onClick={() => handleChoice(c.key)}
                  >
                    {c.text}
                  </button>
                ))}
              </div>
              <div className="aim-counter-row" style={{ marginTop: "0.5rem" }}>
                <span>
                  Streak: <strong>{streak}</strong>
                </span>
                {lastMs != null && (
                  <span>
                    Last: <strong>{lastMs.toFixed(0)} ms</strong>
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Number Memory ---

function generateNextDigit() {
  return Math.floor(Math.random() * 10).toString();
}

function NumberMemoryGame({ onScore }) {
  const [sequence, setSequence] = useState([generateNextDigit()]);
  const [phase, setPhase] = useState("preview"); // preview | input | result
  const [input, setInput] = useState("");
  const [level, setLevel] = useState(1);
  const [bestLevel, setBestLevel] = useState(1);
  const [lastMs, setLastMs] = useState(null);
  const startRef = useRef(null);

  useEffect(() => {
    if (phase === "preview") {
      setInput("");
      startRef.current = performance.now();
      const id = setTimeout(() => {
        setPhase("input");
        startRef.current = performance.now();
      }, 1100 + sequence.length * 250);
      return () => clearTimeout(id);
    }
  }, [phase, sequence]);

  const restart = () => {
    setSequence([generateNextDigit()]);
    setPhase("preview");
    setInput("");
    setLevel(1);
    setLastMs(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (phase !== "input") return;
    const now = performance.now();
    const delta = now - (startRef.current || now);

    if (input.trim() === sequence.join("")) {
      const nextLevel = level + 1;
      setLevel(nextLevel);
      if (nextLevel > bestLevel) setBestLevel(nextLevel);
      if (onScore) onScore(delta);
      setLastMs(delta);
      setSequence((prev) => [...prev, generateNextDigit()]);
      setPhase("preview");
      setInput("");
    } else {
      setPhase("result");
      setLastMs(null);
    }
  };

  return (
    <div className="game-view">
      <div className="game-title-row">
        <h2>Number Memory</h2>
        <span className="pill-badge purple">Working memory</span>
      </div>
      <p className="game-description">
        Watch the digits, then type them back in order. One new digit is added every time you get it
        right.
      </p>
      <div className="game-meta-inline">
        <span>Improves short-term and working memory.</span>
        <span className="badge-soft green">No backspace advantage here!</span>
      </div>

      <div className="game-surface">
        <div className="game-surface-inner">
          {phase === "result" && (
            <>
              <div className="game-surface-status">
                Missed it at level {level}. Your best this session is <strong>{bestLevel}</strong>.
              </div>
              <button className="primary-btn" type="button" onClick={restart}>
                Try again
              </button>
            </>
          )}

          {phase !== "result" && (
            <>
              <div className="small-label">Level {level}</div>
              <div className="sequence-row">
                {phase === "preview" ? (
                  <span className="sequence-badge">{sequence.join(" ")}</span>
                ) : (
                  <span className="sequence-badge">Type what you saw</span>
                )}
              </div>
              <form onSubmit={handleSubmit} style={{ width: "100%", textAlign: "center" }}>
                <input
                  className="sequence-input"
                  placeholder={phase === "preview" ? "Get ready..." : "Enter sequence"}
                  value={input}
                  onChange={(e) => setInput(e.target.value.replace(/[^0-9]/g, ""))}
                  disabled={phase === "preview"}
                />
              </form>
              <div className="aim-counter-row">
                <span>
                  Best level: <strong>{bestLevel}</strong>
                </span>
                {lastMs != null && (
                  <span>
                    Last recall: <strong>{lastMs.toFixed(0)} ms</strong>
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Typing Sprint ---

const WORD_BANK = [
  "focus",
  "react",
  "matrix",
  "neuron",
  "cursor",
  "module",
  "switch",
  "signal",
  "vector",
  "memory",
  "script",
  "design",
  "window",
  "canvas",
  "socket",
];

function randomWord() {
  return WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
}

function TypingSprintGame({ onScore }) {
  const [target, setTarget] = useState(() => randomWord());
  const [input, setInput] = useState("");
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [bestMs, setBestMs] = useState(null);
  const [lastMs, setLastMs] = useState(null);
  const startRef = useRef(null);

  const startRound = () => {
    setRunning(true);
    setInput("");
    setTarget(randomWord());
    startRef.current = performance.now();
  };

  const handleChange = (e) => {
    const value = e.target.value;
    if (!running) return;
    setInput(value);
    if (value === target) {
      const now = performance.now();
      const delta = now - (startRef.current || now);
      setCompleted((c) => c + 1);
      setLastMs(delta);
      if (!bestMs || delta < bestMs) setBestMs(delta);
      if (onScore) onScore(delta);
      setTarget(randomWord());
      setInput("");
      startRef.current = performance.now();
    }
  };

  const stop = () => {
    setRunning(false);
  };

  return (
    <div className="game-view">
      <div className="game-title-row">
        <h2>Typing Sprint</h2>
        <span className="pill-badge green">Fine control</span>
      </div>
      <p className="game-description">
        Type the word exactly as shown. Accuracy first, then speed. Great for finger precision and
        keyboard familiarity.
      </p>
      <div className="game-meta-inline">
        <span>Best time per word is tracked.</span>
        <span className="badge-soft pink">Keep wrists relaxed</span>
      </div>

      <div className="game-surface">
        <div className="game-surface-inner">
          {!running && (
            <>
              <div className="game-surface-status">
                Press start, then type what you see. You can stop anytime.
              </div>
              <button className="primary-btn" type="button" onClick={startRound}>
                Start
              </button>
            </>
          )}

          {running && (
            <>
              <div className="typing-word">{target}</div>
              <input
                className="typing-input"
                value={input}
                placeholder="Type here"
                onChange={handleChange}
                autoFocus
              />
              <div className="aim-counter-row">
                <span>
                  Completed: <strong>{completed}</strong>
                </span>
                {lastMs != null && (
                  <span>
                    Last: <strong>{lastMs.toFixed(0)} ms</strong>
                  </span>
                )}
                {bestMs != null && (
                  <span>
                    Best: <strong>{bestMs.toFixed(0)} ms</strong>
                  </span>
                )}
              </div>
              <div className="game-actions-row">
                <button className="secondary-btn" type="button" onClick={stop}>
                  Stop
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Arrow Rush (keyboard reaction) ---

const ARROWS = [
  { key: "ArrowUp", label: "↑", name: "Up" },
  { key: "ArrowRight", label: "→", name: "Right" },
  { key: "ArrowDown", label: "↓", name: "Down" },
  { key: "ArrowLeft", label: "←", name: "Left" },
];

function randomArrowIndex() {
  return Math.floor(Math.random() * ARROWS.length);
}

function ArrowRushGame({ onScore }) {
  const [running, setRunning] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastMs, setLastMs] = useState(null);
  const [bestMs, setBestMs] = useState(null);
  const startRef = useRef(null);

  const spawnArrow = () => {
    setCurrentIndex(randomArrowIndex());
    startRef.current = performance.now();
  };

  useEffect(() => {
    if (!running) return;

    const handleKey = (e) => {
      const arrow = ARROWS[currentIndex];
      if (!arrow) return;
      if (e.key === arrow.key) {
        handleHit();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [running, currentIndex]);

  const startRound = () => {
    setRunning(true);
    setStreak(0);
    setLastMs(null);
    spawnArrow();
  };

  const endRound = () => {
    setRunning(false);
    setLastMs(null);
  };

  const handleHit = () => {
    if (!running) return;
    const now = performance.now();
    const delta = now - (startRef.current || now);
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    setLastMs(delta);
    if (!bestMs || delta < bestMs) setBestMs(delta);
    if (nextStreak > bestStreak) setBestStreak(nextStreak);
    if (onScore) onScore(delta);
    spawnArrow();
  };

  const currentArrow = ARROWS[currentIndex];

  return (
    <div className="game-view">
      <div className="game-title-row">
        <h2>Arrow Rush</h2>
        <span className="pill-badge blue">Key reflex</span>
      </div>
      <p className="game-description">
        Watch the big arrow, then hit the <strong>matching arrow key</strong> or tap the same arrow
        button as fast as you can.
      </p>
      <div className="game-meta-inline">
        <span>Great warm-up for gaming and keyboard control.</span>
        <span className="badge-soft cyan">Keyboard + mouse friendly</span>
      </div>

      <div className="game-surface">
        <div className="game-surface-inner">
          {!running && (
            <>
              <div className="game-surface-status">
                Press start, then press the arrow keys that match the direction shown.
              </div>
              <button className="primary-btn" type="button" onClick={startRound}>
                Start
              </button>
              <div className="aim-counter-row" style={{ marginTop: "0.6rem" }}>
                <span>
                  Best streak: <strong>{bestStreak}</strong>
                </span>
                <span>
                  Best reaction: {bestMs ? <strong>{bestMs.toFixed(0)} ms</strong> : "–"}
                </span>
              </div>
            </>
          )}

          {running && currentArrow && (
            <>
              <div className="typing-word" style={{ fontSize: "2rem" }}>
                {currentArrow.label}
              </div>
              <div className="arrow-grid">
                {ARROWS.map((a) => (
                  <button
                    key={a.key}
                    type="button"
                    className={
                      "arrow-key" + (a.key === currentArrow.key ? " arrow-key--active" : "")
                    }
                    onClick={handleHit}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
              <div className="aim-counter-row">
                <span>
                  Streak: <strong>{streak}</strong>
                </span>
                {lastMs != null && (
                  <span>
                    Last: <strong>{lastMs.toFixed(0)} ms</strong>
                  </span>
                )}
              </div>
              <div className="game-actions-row">
                <button className="secondary-btn" type="button" onClick={endRound}>
                  Stop
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Flash Tap Grid ---

function FlashTapGridGame({ onScore }) {
  const [running, setRunning] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hits, setHits] = useState(0);
  const [total] = useState(12);
  const [lastMs, setLastMs] = useState(null);
  const [bestMs, setBestMs] = useState(null);
  const spawnRef = useRef(null);

  const randomCell = () => Math.floor(Math.random() * 9);

  const spawn = () => {
    setActiveIndex(randomCell());
    spawnRef.current = performance.now();
  };

  const startRound = () => {
    setRunning(true);
    setHits(0);
    setLastMs(null);
    spawn();
  };

  const endRound = () => {
    setRunning(false);
    setLastMs(null);
  };

  const handleTap = (index) => {
    if (!running) return;
    if (index !== activeIndex) return;
    const now = performance.now();
    const delta = now - (spawnRef.current || now);
    const nextHits = hits + 1;
    setHits(nextHits);
    setLastMs(delta);
    if (!bestMs || delta < bestMs) setBestMs(delta);
    if (onScore) onScore(delta);

    if (nextHits >= total) {
      setRunning(false);
      return;
    }

    spawn();
  };

  const cells = new Array(9).fill(null);

  return (
    <div className="game-view">
      <div className="game-title-row">
        <h2>Flash Tap Grid</h2>
        <span className="pill-badge green">Spatial speed</span>
      </div>
      <p className="game-description">
        One tile lights up at a time. Tap the glowing tile as fast as possible before the next one
        appears.
      </p>
      <div className="game-meta-inline">
        <span>Short burst of {total} tiles.</span>
        <span className="badge-soft amber">Great for pure visual reaction</span>
      </div>

      <div className="game-surface">
        <div className="game-surface-inner">
          {!running && (
            <>
              <div className="game-surface-status">
                Press start, then chase the tile that flashes brighter than the others.
              </div>
              <button className="primary-btn" type="button" onClick={startRound}>
                Start
              </button>
              <div className="aim-counter-row" style={{ marginTop: "0.6rem" }}>
                <span>
                  Best tap: {bestMs ? <strong>{bestMs.toFixed(0)} ms</strong> : "–"}
                </span>
              </div>
            </>
          )}

          {running && (
            <>
              <div className="tap-grid">
                {cells.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={"tap-cell" + (i === activeIndex ? " tap-cell--active" : "")}
                    onClick={() => handleTap(i)}
                  />
                ))}
              </div>
              <div className="aim-counter-row">
                <span>
                  Hit: <strong>{hits}</strong> / {total}
                </span>
                {lastMs != null && (
                  <span>
                    Last tap: <strong>{lastMs.toFixed(0)} ms</strong>
                  </span>
                )}
              </div>
              <div className="game-actions-row">
                <button className="secondary-btn" type="button" onClick={endRound}>
                  Stop
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Root App ---

function App() {
  const [selectedId, setSelectedId] = useState(GAMES[0].id);
  const [globalBest, setGlobalBest] = useState(null);
  const [gameBests, setGameBests] = useState({});

  const handleScore = (gameId, ms) => {
    setGameBests((prev) => {
      const prevBest = prev[gameId];
      const next = !prevBest || ms < prevBest ? ms : prevBest;
      const merged = { ...prev, [gameId]: next };

      const allValues = Object.values(merged).filter((v) => typeof v === "number");
      if (allValues.length) {
        setGlobalBest(Math.min(...allValues));
      }

      return merged;
    });
  };

  const currentGame = useMemo(
    () => GAMES.find((g) => g.id === selectedId) || GAMES[0],
    [selectedId]
  );

  const renderGame = () => {
    const passScore = (ms) => handleScore(currentGame.id, ms);

    switch (currentGame.id) {
      case "pure-reaction":
        return <PureReactionGame onScore={passScore} />;
      case "math-blitz":
        return <MathBlitzGame onScore={passScore} />;
      case "aim-trainer":
        return <AimTrainerGame onScore={passScore} />;
      case "color-conflict":
        return <ColorConflictGame onScore={passScore} />;
      case "number-memory":
        return <NumberMemoryGame onScore={passScore} />;
      case "typing-sprint":
        return <TypingSprintGame onScore={passScore} />;
      case "arrow-rush":
        return <ArrowRushGame onScore={passScore} />;
      case "flash-grid":
        return <FlashTapGridGame onScore={passScore} />;
      default:
        return <PureReactionGame onScore={passScore} />;
    }
  };

  const totalPlayed = Object.keys(gameBests).length;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-logo">
            <span>R</span>
          </div>
          <div>
            <div className="brand-title">Reaction Trainer Arcade</div>
            <div className="brand-subtitle">Train raw speed, focus and control in minutes.</div>
          </div>
        </div>
        <div className="chip-row">
          <div className="chip">
            Games: <span>{GAMES.length}</span>
          </div>
          <div className="chip">
            Modes played: <span>{totalPlayed}</span>
          </div>
          <div className="chip">
            Best reaction: <span>{globalBest ? `${globalBest.toFixed(0)} ms` : "–"}</span>
          </div>
        </div>
      </header>

      <main className="main-layout">
        <section className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Choose your drill</div>
              <div className="panel-subtitle">
                Mix visual, mental and motor tasks to keep your brain responsive.
              </div>
            </div>
            <span className="pill-badge blue">Multi-game</span>
          </div>
          <div className="games-grid">
            {GAMES.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isActive={game.id === currentGame.id}
                onSelect={setSelectedId}
                bestMs={gameBests[game.id]}
              />
            ))}
          </div>
        </section>

        <section className="panel">
          {renderGame()}
          <div className="footer-note">Session data is local and resets on refresh.</div>
        </section>
      </main>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
