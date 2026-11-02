import { useMemo, useState, type FormEvent } from "react";
import { createRound, getAvailableLengths, submitGuess, type Round } from "./game";
import type { Language } from "./words";

const copy = {
  en: {
    eyebrow: "A little wordplay",
    title: "Find the hidden word",
    intro: "Pick a language and word length. Use the alphabet to narrow it down.",
    language: "Language",
    length: "Word length",
    start: "Start a game",
    first: "First word",
    last: "Last word",
    hidden: "Your word",
    placeholder: "Type your guess",
    guess: "Guess",
    guesses: "guesses",
    instruction: "Every guess must be a word in the list. The alphabet tells you which way to go.",
    tooShort: "Your guess needs {count} letters.",
    notListed: "That word is not in this game's word list.",
    repeated: "You already tried that word.",
    empty: "Type a word to make a guess.",
    lower: "Earlier in the alphabet. The first word moves up.",
    higher: "Later in the alphabet. The last word moves down.",
    won: "You found it!",
    playAgain: "Play again",
    listNote: "Starter word lists · Dutch and English",
    howTo: "Guess the hidden word. After each valid guess, the alphabet shows whether to search earlier or later.",
    chooseEn: "English",
    chooseNl: "Nederlands",
  },
  nl: {
    eyebrow: "Een klein woordspel",
    title: "Vind het verborgen woord",
    intro: "Kies een taal en woordlengte. Gebruik het alfabet om te zoeken.",
    language: "Taal",
    length: "Woordlengte",
    start: "Start een spel",
    first: "Eerste woord",
    last: "Laatste woord",
    hidden: "Jouw woord",
    placeholder: "Typ je gok",
    guess: "Raden",
    guesses: "gokken",
    instruction: "Je gok moet in de woordenlijst staan. Het alfabet wijst je de goede kant op.",
    tooShort: "Je gok moet {count} letters hebben.",
    notListed: "Dat woord staat niet in de woordenlijst van dit spel.",
    repeated: "Dat woord heb je al geprobeerd.",
    empty: "Typ een woord om te raden.",
    lower: "Eerder in het alfabet. Het eerste woord schuift op.",
    higher: "Later in het alfabet. Het laatste woord schuift terug.",
    won: "Je hebt het gevonden!",
    playAgain: "Nog een keer spelen",
    listNote: "Startwoordenlijsten · Nederlands en Engels",
    howTo: "Raad het verborgen woord. Na elke geldige gok vertelt het alfabet of je eerder of later moet zoeken.",
    chooseEn: "English",
    chooseNl: "Nederlands",
  },
} as const;

function App() {
  const [language, setLanguage] = useState<Language>("nl");
  const [wordLength, setWordLength] = useState(5);
  const [round, setRound] = useState<Round | null>(null);
  const [guess, setGuess] = useState("");
  const [message, setMessage] = useState("");
  const lengths = useMemo(() => getAvailableLengths(language), [language]);
  const text = copy[language];
  const targetLength = round?.wordLength ?? wordLength;

  function chooseLanguage(nextLanguage: Language) {
    setLanguage(nextLanguage);
    const availableLengths = getAvailableLengths(nextLanguage);
    if (!availableLengths.includes(wordLength)) {
      setWordLength(availableLengths[0]);
    }
    setRound(null);
    setGuess("");
    setMessage("");
  }

  function startGame(event?: FormEvent) {
    event?.preventDefault();
    setRound(createRound(language, wordLength));
    setGuess("");
    setMessage("");
  }

  function handleGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!round || round.status === "won") return;

    const result = submitGuess(round, guess);
    if (result.kind === "invalid") {
      const messages = {
        empty: text.empty,
        "wrong-length": text.tooShort.replace("{count}", String(round.wordLength)),
        "not-in-list": text.notListed,
        "already-guessed": text.repeated,
      };
      setMessage(messages[result.reason]);
      return;
    }

    setRound(result.round);
    setGuess("");
    setMessage(
      result.kind === "won"
        ? text.won
        : result.round.start === guess.trim().toLocaleLowerCase(language)
          ? text.lower
          : text.higher,
    );
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="./" aria-label="Wordsteps home">
          <span className="brand-mark" aria-hidden="true">W</span>
          <span>wordsteps</span>
        </a>
        <span className="topbar-note">{text.eyebrow}</span>
      </header>

      <section className="game-card" aria-labelledby="page-title">
        <div className="game-copy">
          <p className="eyebrow">{text.eyebrow}</p>
          <h1 id="page-title">{text.title}</h1>
          <p className="intro">{text.intro}</p>
        </div>

        <div className="setup">
          <fieldset className="language-picker">
            <legend>{text.language}</legend>
            <div className="language-options">
              <button
                type="button"
                className={language === "nl" ? "language-option selected" : "language-option"}
                aria-pressed={language === "nl"}
                onClick={() => chooseLanguage("nl")}
              >
                {text.chooseNl}
              </button>
              <button
                type="button"
                className={language === "en" ? "language-option selected" : "language-option"}
                aria-pressed={language === "en"}
                onClick={() => chooseLanguage("en")}
              >
                {text.chooseEn}
              </button>
            </div>
          </fieldset>

          <label className="length-picker">
            <span>{text.length}</span>
            <select
              value={wordLength}
              onChange={(event) => {
                setWordLength(Number(event.target.value));
                setRound(null);
                setMessage("");
              }}
            >
              {lengths.map((length) => (
                <option key={length} value={length}>{length}</option>
              ))}
            </select>
          </label>

          <button className="start-button" type="button" onClick={() => startGame()}>
            {text.start}
            <span aria-hidden="true">↗</span>
          </button>
        </div>

        <p className="how-to">{text.howTo}</p>

        {round ? (
          <div className="round" aria-live="polite">
            <div className="word-range">
              <div className="range-word">
                <span className="range-label">{text.first}</span>
                <strong>{round.start}</strong>
              </div>
              <div className="range-divider" aria-hidden="true">
                <span>·····················</span>
                <span className="range-arrow">›</span>
              </div>
              <div className="range-word range-word-end">
                <span className="range-label">{text.last}</span>
                <strong>{round.end}</strong>
              </div>
            </div>

            <div className="letter-slots" aria-label={`${targetLength} letter word`}>
              {Array.from({ length: targetLength }, (_, index) => (
                <span className="letter-slot" key={index} aria-hidden="true" />
              ))}
            </div>
            <p className="hidden-word-label">{text.hidden}</p>

            <form className="guess-form" onSubmit={handleGuess}>
              <label className="visually-hidden" htmlFor="guess-input">{text.placeholder}</label>
              <input
                id="guess-input"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={targetLength}
                value={guess}
                onChange={(event) => setGuess(event.target.value)}
                placeholder={text.placeholder}
                disabled={round.status === "won"}
              />
              <button type="submit" disabled={round.status === "won"}>{text.guess}</button>
            </form>

            <div className={message ? "feedback visible" : "feedback"} role="status">
              {message || text.instruction}
            </div>
            <p className="guess-count">{round.guesses.length} {text.guesses}</p>
            {round.status === "won" && (
              <button className="play-again" type="button" onClick={() => startGame()}>
                {text.playAgain}
              </button>
            )}
          </div>
        ) : (
          <div className="ready-panel">
            <div className="ready-icon" aria-hidden="true">Aa</div>
            <p>{text.instruction}</p>
          </div>
        )}
      </section>

      <footer className="footer">
        <span>WORDSTEPS</span>
        <span>{text.listNote}</span>
      </footer>
    </main>
  );
}

export default App;
