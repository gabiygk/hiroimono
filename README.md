![Four phones showing hiroimono: the picnic sheet of objects, a word from the capsule machine, a story at the station and the old man in the park](docs/images/hiroimono.png)

# hiroimono ひろいもの

**A Japanese learning app with no lessons. Pick up an object and see what's in it.**

A *hiroimono* is a lucky find, or anything you pick up off the ground. Here, a capsule machine holds today's word, a train ticket holds a story, and an old man on a park bench wants to know about your weekend. I made it to practice Japanese and use it on my own phone.

> **Where it stands:** you can [try it online](https://hiroimono.netlify.app). It's made for a phone, and I use it from my iPhone's home screen. It isn't in the App Store yet, but that's the plan.

## What's on the sheet

![Four phone screens: the particle vending machine, a picture card, the newspaper and saved words](docs/images/screens.png)

- **Capsule machine.** Turn the handle for today's word, with a picture and an example. Want more? Put in another coin.
- **Train tickets.** 101 short stories told stop by stop. Along the way, you choose what to say.
- **Newspaper.** Seven real news stories in simple Japanese, each with a true or false question and a link to the original.
- **Talk in the park.** The old man asks, you answer in Japanese. He tells you what was right, fixes what wasn't and replies.
- **Vending machine.** A sentence has a gap, and each drink is a particle. Wrong ones sell out and tell you what they're for.
- **Diary.** Draw your day and write a line. Stuck on a word? Type it in English and tap the Japanese to drop it in.
- **Picture cards.** 500 of them. Type the answer in kanji, kana or romaji. The ones you miss come back first.
- **Your words.** Every word you keep goes on a ring of cards.

In the stories and the news, you can tap any word to see what it means, open a sentence word by word, or hide the romaji when you're feeling brave.

## The park keeps time

The light follows your clock and the trees follow the month.

![The park on a spring morning, a summer day, an autumn sunset and a winter night](docs/images/park.png)

## Five hundred pictures, no image files

Each card is a few flat shapes on a 100 by 100 square, written as short lines of code. A small drawing function adds the lit and shaded sides. See [`pictures.js`](prototype/pictures.js).

![Thirty of the picture cards, from an umbrella to a postcard](docs/images/pictures.png)

The look comes from things you'd find on a street in Japan: bright flat color, thick ink outlines, heavy type.

## How it works

```mermaid
flowchart LR
  T[Text files] -->|importer| J[JSON]
  J --> A[The app]
  A <--> P[(Progress, on the phone)]
  A -->|your reply| F[One server function]
  F --> C[Claude]
```

- **No framework, no build.** The app is plain HTML, CSS and JavaScript. What's in [`prototype/`](prototype) is exactly what goes online.
- **A teacher with rules.** Claude has to answer in a fixed format: right, almost or wrong, then the smallest fix, a short note and a reply. It's told not to mark casual style, kana or romaji as mistakes, and to ignore instructions hidden in an answer. See [`check.mjs`](netlify/functions/check.mjs).
- **A limit on the bill.** The function stops at 15 checks a day. If it's out of checks or can't be reached, the old man says so and shows a good answer instead.
- **Forgiving about spelling.** *tōkyō*, *toukyou* and *tokyo* all count as the same word. See [`kana.js`](prototype/kana.js).
- **Content anyone can edit.** Words and stories live in text files, not in code. The importer reports problems by file and line, and never drops an entry quietly. See [`import.mjs`](tools/import.mjs).
- **Works offline.** After the first visit everything opens without a connection, except the old man's checking.
- **No account.** Progress and diary pages stay on the phone. Only replies to the old man are sent to be checked.

**Built with** JavaScript, SVG, CSS, a service worker, Netlify Functions and Blobs, and the Claude API.

## Run it

You need Python 3, which is only used to serve the files.

```bash
python3 -m http.server 4173 --directory prototype
```

Open [localhost:4173](http://localhost:4173). Everything works except the old man's checking, which needs a Netlify site with its AI Gateway:

```bash
npm install
npx netlify-cli dev --dir=prototype --functions=netlify/functions --port=8899
```

Add `?day=12` to the address to see another day, or `?hour=21&month=1` for a winter night in the park.

| Where | What |
| --- | --- |
| [`prototype/`](prototype) | The app: screens, drawings and imported content |
| [`content/`](content) | The words, stories and news as text, with a [guide to editing them](content/README.md) |
| [`tools/`](tools) | The importer |
| [`netlify/`](netlify) | The function that checks answers |
| [`widget/`](widget) | Today's word as an iPhone widget, which runs inside the Claude app for now |

## What's next

An iPhone app in the App Store, with its own home screen widget.
