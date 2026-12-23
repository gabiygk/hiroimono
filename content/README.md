# Content

Everything the app teaches is in these text files. Edit them in any text editor, then run the importer from the project folder:

    node tools/import.mjs

It writes `prototype/content/*.json`, which is what the app reads, and lists problems with file and line numbers in `IMPORT_REPORT.md`. Nothing is dropped or shortened, even when it's flagged.

- **Fix a word or sentence:** change it in its `.txt` file and run the importer. If you change a SENTENCE, change its WORDS lines too.
- **Add content:** put another `.txt` file in the matching folder, in the same format. Every `.txt` in a folder is read, in name order.
- **New weekly news:** delete the old file in `news/`, put the new one there, and run `node tools/import.mjs news`. Only the news changes. The first story is the front page.
- **New drink labels:** add `NEW LABELS:` with six labels to each drink in the set. The cans change by themselves.
- **Quiet words:** start a word line with `*` to keep a particle or ending quiet.
- **Pictures:** `prototype/pictures.js` has one drawing per English meaning. A word without a drawing shows its Japanese in large letters.

Files named `zz-original.txt` hold what the app had before the content pack: six words, the sudden rain story, and lookup words that the pack doesn't have. Delete them if you don't want them.

To see another day, add `?day=12` to the local address.

## Putting a new version online

After running the importer, run `cd ~/Documents/languagelearning && npx netlify-cli deploy --prod --dir=prototype` in the terminal. Don't drag the folder into Netlify: that leaves out the part that checks answers in the park. The phone picks up the new version the next time the app opens with a connection. Progress stays on the phone.

The iPhone widget (`widget/`) holds its own copy of the daily words and questions. After changing those two files, ask Claude to refresh the widget.
