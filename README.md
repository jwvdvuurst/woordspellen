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

The English list in `src/words.ts` is a curated starter list. The Dutch list combines its starter words with entries from the [OpenTaal Dutch wordlist](https://github.com/OpenTaal/opentaal-wordlist/blob/master/wordlist.txt), version 2.20.23 (2023-03-10). Dutch entries are lowercased, deduplicated, restricted to letters only, and limited to 3–7 letters; entries containing digits, spaces, or punctuation are excluded. OpenTaal is credited under the terms in [`public/LICENSE-OpenTaal.txt`](./public/LICENSE-OpenTaal.txt), which is included in the deployed site. Each language has at least 50 unique entries at every length from 3 to 7. Guesses must match an entry in the selected list. The app automatically offers word lengths that are present in that list.

## How to play

The game chooses a target from the selected language's list. The first and last words of that length are shown as the initial search boundaries. A valid guess earlier than the target moves the first boundary forward; a later guess moves the last boundary back. Guess the target to win.
