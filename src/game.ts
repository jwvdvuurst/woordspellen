import { wordLists, type Language } from "./words";

export type Round = {
  language: Language;
  wordLength: number;
  target: string;
  start: string;
  end: string;
  guesses: string[];
  status: "playing" | "won";
};

export type GuessResult =
  | { kind: "updated"; round: Round }
  | { kind: "won"; round: Round }
  | {
      kind: "invalid";
      reason: "empty" | "wrong-length" | "not-in-list" | "already-guessed";
    };

export function getAvailableLengths(language: Language): number[] {
  return [...new Set(wordLists[language].map((word) => word.length))].sort(
    (a, b) => a - b,
  );
}

export function createRound(
  language: Language,
  wordLength: number,
  random: () => number = Math.random,
): Round {
  const collator = new Intl.Collator(language, { sensitivity: "base" });
  const words = [...new Set(wordLists[language])]
    .filter((word) => word.length === wordLength)
    .sort(collator.compare);

  if (words.length === 0) {
    throw new Error(`No ${language} words of length ${wordLength} are available.`);
  }

  const randomIndex = Math.min(
    words.length - 1,
    Math.max(0, Math.floor(random() * words.length)),
  );

  return {
    language,
    wordLength,
    target: words[randomIndex],
    start: words[0],
    end: words[words.length - 1],
    guesses: [],
    status: "playing",
  };
}

export function submitGuess(round: Round, input: string): GuessResult {
  const guess = input.trim().toLocaleLowerCase(round.language);
  if (!guess) return { kind: "invalid", reason: "empty" };
  if (guess.length !== round.wordLength) {
    return { kind: "invalid", reason: "wrong-length" };
  }
  if (round.guesses.includes(guess)) {
    return { kind: "invalid", reason: "already-guessed" };
  }
  if (!wordLists[round.language].includes(guess)) {
    return { kind: "invalid", reason: "not-in-list" };
  }

  const guesses = [...round.guesses, guess];
  const collator = new Intl.Collator(round.language, { sensitivity: "base" });
  const comparison = collator.compare(guess, round.target);

  if (comparison === 0) {
    return {
      kind: "won",
      round: { ...round, guesses, status: "won" },
    };
  }

  return {
    kind: "updated",
    round: {
      ...round,
      start: comparison < 0 ? guess : round.start,
      end: comparison > 0 ? guess : round.end,
      guesses,
    },
  };
}
