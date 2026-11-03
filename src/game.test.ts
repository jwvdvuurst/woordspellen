import { describe, expect, it } from "vitest";
import { createRound, getAvailableLengths, submitGuess } from "./game";
import { wordLists } from "./words";

describe("word game", () => {
  it("offers only lengths that exist in the selected list", () => {
    for (const language of ["en", "nl"] as const) {
      const expected = [...new Set(wordLists[language].map((word) => word.length))].sort(
        (a, b) => a - b,
      );
      expect(getAvailableLengths(language)).toEqual(expected);
    }
  });

  it("contains only normalized alphabetic entries", () => {
    for (const words of Object.values(wordLists)) {
      expect(words.every((word) => /^\p{L}+$/u.test(word))).toBe(true);
      expect(words.every((word) => word === word.toLowerCase())).toBe(true);
      expect(new Set(words).size).toBe(words.length);
    }
  });

  it("limits Dutch corpus entries to the supported 3-to-7 letter range", () => {
    expect(wordLists.nl.length).toBeGreaterThan(50_000);
    expect(wordLists.nl.every((word) => /^[a-z]+$/.test(word))).toBe(true);
    expect(wordLists.nl.every((word) => word.length >= 3 && word.length <= 7)).toBe(true);
    expect(
      wordLists.nl.some((word) =>
        /^(?=[mdclxvi])m{0,3}(?:cm|cd|d?c{0,3})(?:xc|xl|l?x{0,3})(?:ix|iv|v?i{0,3})$/.test(
          word,
        ),
      ),
    ).toBe(false);
  });

  it("has at least 50 words for each supported length in both languages", () => {
    for (const language of ["en", "nl"] as const) {
      for (let length = 3; length <= 7; length += 1) {
        expect(
          wordLists[language].filter((word) => word.length === length).length,
          `${language} words of length ${length}`,
        ).toBeGreaterThanOrEqual(50);
      }
    }
  });

  it("chooses a target and the alphabetically first and last words of that length", () => {
    const round = createRound("en", 4, () => 0);
    const words = [...new Set(wordLists.en)]
      .filter((word) => word.length === 4)
      .sort(new Intl.Collator("en", { sensitivity: "base" }).compare);

    expect(round.target).toBe(words[0]);
    expect(round.start).toBe(words[0]);
    expect(round.end).toBe(words[words.length - 1]);
  });

  it("moves only the corresponding boundary after a valid non-winning guess", () => {
    const round = createRound("en", 4, () => 0.5);
    const before = wordLists.en.find(
      (word) =>
        word.length === 4 &&
        new Intl.Collator("en").compare(word, round.target) < 0,
    )!;
    const result = submitGuess(round, before);

    expect(result.kind).toBe("updated");
    if (result.kind === "updated") {
      expect(result.round.start).toBe(before);
      expect(result.round.end).toBe(round.end);
    }
  });

  it("marks the round won for the target word", () => {
    const round = createRound("nl", 4, () => 0.5);
    const result = submitGuess(round, round.target.toUpperCase());

    expect(result.kind).toBe("won");
    if (result.kind === "won") {
      expect(result.round.status).toBe("won");
      expect(result.round.guesses).toEqual([round.target]);
    }
  });

  it("rejects guesses that are not in the approved list", () => {
    const round = createRound("en", 4, () => 0.5);

    expect(submitGuess(round, "qzxv")).toEqual({
      kind: "invalid",
      reason: "not-in-list",
    });
  });

  it("rejects incorrect lengths and repeated guesses", () => {
    const round = createRound("en", 4, () => 0.5);
    const validGuess = wordLists.en.find(
      (word) => word.length === 4 && word !== round.target,
    )!;

    expect(submitGuess(round, "cat")).toEqual({
      kind: "invalid",
      reason: "wrong-length",
    });

    const firstGuess = submitGuess(round, validGuess);
    expect(firstGuess.kind).toBe("updated");
    if (firstGuess.kind === "updated") {
      expect(submitGuess(firstGuess.round, validGuess)).toEqual({
        kind: "invalid",
        reason: "already-guessed",
      });
    }
  });
});
