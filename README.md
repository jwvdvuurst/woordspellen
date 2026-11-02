# Wordsteps

A small, responsive word-guessing game in Dutch and English. Choose a language and one of the available word lengths, then use alphabetic clues to find the hidden word.

## Run locally

Requires Node.js 20 or newer.

```sh
npm ci
npm run dev
```

Run the game tests and production build with:

```sh
npm test
npm run build
```

## Publish on GitHub Pages

The included GitHub Actions workflow tests and builds the app on pushes to `main`, then deploys it to GitHub Pages. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

## Word lists

The Dutch and English lists in `src/words.ts` are curated starter lists, not comprehensive dictionaries. Each language has at least 50 unique entries at every length from 3 to 7; some lengths have more. Common plurals and inflected forms are included. Guesses must match an entry in the selected list. To add or replace words, edit the corresponding language list. The app automatically offers word lengths that are present in that list.

## How to play

The game chooses a target from the selected language's list. The first and last words of that length are shown as the initial search boundaries. A valid guess earlier than the target moves the first boundary forward; a later guess moves the last boundary back. Guess the target to win.
