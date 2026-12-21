# crazy8s · cumulative spec

Baseline: the details step (`stage=details`) in `placeholder-deck-v2.html`.

## Round 1 · 16 Dec 2026
- **Varying:** page format · how much of the deck shows while asking · copy and framing
- **Fixed:** design system and live app chrome · Granola board content (9 slides, 21 details) · both end actions (Keep this outline / Update the story) · Paste notes and Connect a source

### Round 1, revised · 16 Dec 2026 (constraints added, carried forward)
- **No editing on slides.** Details go in through a form; typing on a slide makes it feel final. Variant 04 (fill the deck itself) was replaced by *One question at a time*.
- **Slides are previews.** They show why a detail is needed and get rewritten on update, which may change the outline.
- **Every detail can be skipped or marked not applicable.** Skip keeps it highlighted for later; not applicable leaves it out.

### After round 1 · 16 Dec 2026
Picked 6, 7 and 8; built as prototypes (`details-table.html`, `details-overview.html`, `details-story.html`) instead of another round.
- 6: larger previews; Skip and Not applicable merged into one Skip.
- 7: deck-wide actions moved out of the sheet into a page-wide bar.
- 8: kept as designed.

---

# crazy8s · missing-spot style in the editor (`crazy8s-spots-round-1.html`)

The details-page round above now lives in `crazy8s-details-round-1.html`.

## Round 1 · 16 Dec 2026
- **Baseline:** the dashed blue boxes in `placeholder-deck.html` (v1, straight to the editor)
- **Varying:** the look of a missing spot on the slide, at rest and on hover / selected
- **Fixed:** it reads as editable (not an uneditable placeholder) · editor chrome · Granola board deck and layouts · format masks stay
- **Picked 02 (fill-in line), 16 Dec 2026.** Applied to the editor in v1, v2 and the three details prototypes; no further rounds.

---

# crazy8s · adding context on the story page (current `crazy8s.html`; rounds 1 to 3 in `crazy8s-context-round-1.html` to `-round-3.html`)

## Round 1 · 17 Dec 2026
- **Baseline:** the story page header in `details-story.html` (title row with Paste notes, Upload files, Connect apps; a tray of source cards below)
- **Varying:** placement · the buttons' form · previews of added sources · how the heading and the options relate
- **Fixed:** "Here's the story. / 21 data points required from you." · three options (Paste notes, Upload files, Connect apps) · fill states (Connecting, Uploading, Filling, the locked story, Filled N) · design system and Granola content
- Each option shows two frames: nothing added, and three added (notes and Google Sheets done, a spreadsheet still filling).
- **Picked 07 (cards that become the source), 17 Dec 2026.**

## Round 2 · 17 Dec 2026
- **Seed:** round 1, option 7 (variant 01, unchanged)
- **Varying:** several sources in one card · card density · the empty cards' styling · how Uploading, Filling and Filled N look on a card
- **Fixed (added this round):** three cards side by side · one card per kind (notes, files, apps). Everything from round 1 carries forward.
- Added frames from 02 on: notes (filled 7), two files (one filling 3, one filled 2), two apps (Sheets filled 9, Notion nothing new).
- **Picked 08 (tied to the count), 17 Dec 2026**, built into `details-story.html` without the tick bar or "N of 21" counts, and with white cards when empty too.

## Round 3 · 17 Dec 2026
- **Seed:** the cards as built in `details-story.html` (variant 01)
- **Working, keep:** the same heading empty or filled · sources become a list · the add action ("Upload another") is an actionable list row
- **Not working:** the empty-state subtitles · card heights that change with how many sources are in them
- **Varying:** what an empty card shows instead of a subtitle · how a card keeps one height when more sources arrive than fit
- Added frames: one note, four files (one filling, one nothing new), two apps.

## Round 4 · 17 Dec 2026
- **Relaxed:** the empty state no longer has to share the filled card's heading style.
- **New:** every card is an upload box, dashed stroke on light blue or light grey (or white, in 06), in both states. Filled, the box keeps its fill; sources sit inside as white cards or chips, and the add (Upload another) is a button.
- **Varying:** box fill · what the empty box holds · alignment and loudness · sources as cards or chips · the add as a white or dashed button
- **Still fixed:** three across, one per kind · one height, empty or filled · sources as a list, add as an action · heading, fill states, design system
- Right frame: files and apps filled, notes still empty, so both states sit side by side.

---

## Details panel · round 1 · 21 Dec 2026
New topic (the story header rounds are kept as `crazy8s-context-round-1.html` to `-round-4.html`).
- **Problem:** the editor's right panel stacks five fixed sections (title, source buttons, added sources, form, footer); at 600px tall the form gets one field.
- **Varying:** where the source buttons live · how added sources show · what's fixed vs what scrolls · how the footer and its hint are carried
- **Fixed:** all five pieces present · 360px panel · design system · Granola content
- Frames: a 600px window, editor panel; left nothing added, right three sources (one still filling).
