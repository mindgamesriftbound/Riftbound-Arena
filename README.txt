RIFTBOUND ARENA ALPHA 1.15 — private local build

ALPHA 1.9
Card Strength guide: 36 examples, category highlights and full card previews.
Updated MindGames logo and title. Draft algorithm and ratings unchanged.

ALPHA 1.9
Compact Card Strength layout with revised examples and combo guidance.
Balanced Deck: select one of three Legends to fill a 40-card example.
Draft engine and card ratings unchanged.

ALPHA 1.10
Balanced Deck: Proving Grounds Master Yi, Perfect Execution in Draven,
full-frame Legend selector art, Flex labels and constructed deck guidance.

ALPHA 1.11
Legend Synergy and Chosen Champion considerations: six featured cards and
30 supporting examples with full card previews. Draft logic unchanged.

ALPHA 1.12
Complete How to Play guide, including practice offers using the same strength
selection engine, expanded Card Strength examples and Game Modes guidance.
Practice makes no changes to saved drafts.

ALPHA 1.13
Optional three-copy limit in Settings for new Wild and Frenzy runs.
Standard always enforces the limit. Saved runs retain their original rule.

ALPHA 1.14
All 24 Proving Grounds cards, including four Legends and their signatures.
Both Master Yi Legends share Highlander and Alpha Strike.
Light-mode toggle with animated daytime scenery; short navigation fade.
Existing long Arena entry transition is unchanged.

ALPHA 1.15
Hall of Legends: save one finished deck per Legend in browser storage.
View, export and screenshot a saved Hall deck without affecting your active run.
Light mode removed; dark theme and page transitions preserved.

QUICK START
For deployment, copy index.html and assets/ together to the publishing directory.
All scripts and styles are embedded. Edit template.html and source files, then
run node build.js to regenerate index.html. Node is only needed for rebuilding.
Settings > Draft > Double-tap to confirm picks defaults to off. Tap the same
card or sideboard button twice when enabled. Escape cancels a pending pick.
The top-right fullscreen button requires browser fullscreen support.

Extract the ZIP into one folder and open index.html in Chrome or Edge.
Keep every file in its extracted folder. No installation required.
Card artwork uses gallery image URLs and needs internet access.
Existing music, video, voice clips, visuals and controls are retained.

ARTWORK
The original 1,095 full-resolution images download automatically in small batches.
Settings shows the number saved in IndexedDB and their compressed file size.
Pause stops new background work. Active requests can finish and images you
open are still loaded. Clear Artwork Cache removes managed files and pauses
background work. It leaves run saves, settings and browser HTTP cache intact.
Use Resume to download again. On the first visit, data usage may be substantial.
Storage is specific to the browser and site address. Local file access, browser
policies, disk space and the image host can limit saving. If managed storage
is unavailable, the game uses normal image loading and browser caching.
Full offline operation is not guaranteed. The separate phone launcher was removed.

NEW DRAFT ALGORITHM
Each ordinary offer rolls independently, using the same probabilities
for all runs and all Legends. No run-specific correction or deck assistance.

1. Roll a target strength range, then a uniformly random half-point rating:
   0–2: 10%; 2.5–4: 10%; 4.5–6: 40%; 6.5–7.5: 15%; 8–10: 25%.
   Within 4.5–6, exact target scores use relative weights 1:2:3:4.
2. Roll a maximum-minus-minimum strength difference:
   0: 25%; 0.5: 45%; 1.0: 30%.
3. Find legal three-card rating combinations with the rolled spread,
   then choose one of the combinations closest to the target average.
   If unavailable, prefer the closest feasible spread and target.
   No offer may exceed a one-point strength difference.
4. Sample distinct cards at those exact ratings using their effective
   appearance weights, then shuffle the display positions.

REPEAT WEIGHTS
Strength 0–4: every completed offer containing that card halves its weight
for future offers (50%, 25%, 12.5%, etc.).
Strength 8–10: a selected card gets one 20% appearance boost per run.
Strength 4.5–7.5: unchanged. These multiply existing appearance weights.
Only committed offers count, never preloads; history saves with the run.
Start a fresh run for complete history. Same-strength scarcity can still
produce repeat offers when only a few eligible cards fit the rolled scores.

UNIT APPEARANCE MODIFIERS
1–2 energy: 100%; 3 energy: 70%; 4 energy: 85%;
5 energy: 85%; 6 energy: 75%; 7+ energy: 85%.
These multiply manual appearance ratings, without changing strength.
Spells 4–5 energy: 85%; spells 6+ energy: 70%; others 100%.
Equipment gear: 100%; non-equipment gear: 70%.
Excluded battlefield picks: Emperor's Dais, Star Spring, Aspirant's Climb,
The Arena's Greatest, Obelisk of Power, Reaver's Row, The Dreaming Tree.
They remain in the gallery. No overall unit quota or renormalization.
Matching Champion units also retain the 2x appearance bonus used in the
simulations. If none has been drafted, the final main-deck offer includes
a legal matching Champion and requires selecting one. For this purpose,
generic tags such as Yordle are not champion-name matches.
Zero manual appearance still excludes a card; zero strength is valid.

Standard excludes manual 50% cards and has 10 sideboard slots. Wild keeps original rates and has 5 slots. Frenzy doubles manual 50% rates and has no sideboard.
Recently passed cards above strength 4 have 65% weight for three picks unless recently selected. When all nearest trios have appeared, the draft seeks the nearest unused legal trio. Nine distinct battlefields are reserved at the start. Legacy saves default to Wild and cannot reconstruct previously declined battlefields.
Deck Statistics counts the main deck including the chosen champion. Export supports text and compact deck codes. Remote images need internet access.
Run node tests/draft.test.js to check all modes.

Alpha 1.2 uses the supplied card_rating_riftbound_v6.json. Standard excludes the 14 cards manually set to 50%. The tournament label follows this custom list. Standard limits each card name to three total across both piles. A final eligible champion copy may be reserved for the main deck.
Settings are stored locally. Luck applies at run creation and persists with the run. Below 5 the ordinary strength roll gradually shifts toward 0 to 6.5, with a 1% high roll at zero. Above 5 it shifts toward 8.5 to 10, with a 95% high roll at ten. Legal combinations and champion requirements affect realized odds. Existing picks are kept on migration. Start fresh to apply every rule throughout.
Run node tests/luck.test.js for the Standard stress test.

Alpha 1.3
Hover or focus an energy bar for type counts. Open Deck Screenshot on the finished deck. Click anywhere or press Escape to return. Use a system screenshot after card art loads. The red background uses an existing arena video frame. The 39-card main section excludes the separately displayed chosen champion.

ALPHA 1.6
Settings includes background music, button/card sound effects and legend voices.
Not in my collection mode is off by default. Enable it in Settings, then use
the X on an offer to replace just that card. Replacements are unlimited while
there are eligible alternatives of the same type within the strength spread.
Passed cards stay out until the next pick. Passed battlefields stay out for
the entire run. No cards are removed from the deck, sideboard or gallery.
