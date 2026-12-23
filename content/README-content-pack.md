# Hiroimono — prototype content, December 15, 2026

Seven UTF-8 plain-text content files follow the supplied templates. Keep this README outside the app importer.

## Inventory
- 01-daily-words.txt: 280 entries
- 02-daily-questions.txt: 500 entries
- 03-stories.txt: 100 entries
- 04-news.txt: 7 entries
- 05-grammar-drinks.txt: 162 entries
- 06-picture-cards.txt: 500 entries
- 07-lookup-words.txt: 767 entries

## Editorial decisions
- Target: English-speaking near-beginners, primarily polite Japanese for travel and daily living. Daily words, questions, learner-facing story replies and news use polite forms; Ren and Mika retain casual speech between themselves per the original guide. Casual lines are marked in their English glosses. The grammar deck teaches casual recognition as well as polite production.
- Daily questions are 50 question patterns across ten time contexts (500 unique Japanese question strings). The 100 stories are 20 interaction patterns across five contexts. These are intentional drill variants rather than 100 completely unrelated plots. Some variant endings assume the successful route; the reply reactions distinguish the choices. Review them before public release.
- The picture cards include drawing briefs only. Some similar visual concepts need stronger differentiation during illustration. Acceptable variants are suggested, not an exhaustive Japanese answer matcher.
- Grammar: 27 sets of six. Sets 1–15 use the existing six particle buttons. Sets 16–27 use NEW LABELS, requiring app support. The English prompt is part of disambiguation; Japanese often permits alternative particles with different emphasis. A native-language review should test all six options. Repeated sentence frames are deliberate for contrast.
- The diary lookup bank intentionally overlaps other decks. The lookup file has one TYPE header and one entry per line.
- News: seven real published items dated December 9–15, 2026, each based on the original source page accessed during preparation. The date field is publication date; reporting can refer to earlier events. News is simplified, not a direct translation. Keep the source URL with each item and replace news weekly.

## QA and limitations
- Structural checks: content counts; word-by-word reconstruction for daily word, story and news sentences; Japanese question, story-line, daily-sentence and news-sentence lengths; question hint count; number of story stops, lines and reply choices; picture-card English length.
- Human Japanese fluency review has not been performed. This is a large generated prototype, not a professionally proofread textbook. CHECK: ask a fluent Japanese speaker to review idiomatic language, contextual word glosses, romaji, answer variants, and grammar-gap ambiguity before public launch. A few multiword grammatical chunks are grouped to make the reading aid usable.
- No app code, drawings, audio or integration testing were requested or completed. Use the exact TYPE/field labels for the importer and test the NEW LABELS extension separately.
