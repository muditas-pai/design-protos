# Placeholder decks: when the prompt has nothing behind it

Proto: `placeholder-deck.html` · Started 14 Dec 2026 · Built on the live app as of 14 Dec 2026 · Code mapping: `grounding.md`

## The problem

Some prompts depend on facts only the user has: *"Monthly progress update for Granola"*, *"My self-review for H2"*.
Today, when the user skips, the deck is filled with **estimates written as plain figures**. Two places in the live
flow do this:

- The quick questions offer made-up answers as one-click options (*"$2.5M ARR (+12% MoM)"*).
- After the skips, the brief runs *"Estimating missing data"*.

The deck looks finished, but its numbers are invented, and nothing on the slide says which ones.

**Principle: design everything, write what we know, highlight what we don't. Never invent a fact. Fewest clicks to a deck.**

## Clicks from prompt to deck, when the user has no details

```
live today   ██████  6+  send · keep original · audience · skip ×3 · …
this design  ██      2   send · skip
```

The live count stops where the 14 Dec walk stopped, at "Estimating missing data".

## The flow

```
HOME ── send ──► CHAT
                   brief: "Your audience will want to know"
                   ONE docked card: paste · attach · connect
                     ├─ Continue → build from notes, gaps marked ──┐
                     └─ Skip     → build with every gap marked  ───┤
                                                                   ▼
                 EDITOR  one slide at a time, To fill panel open
                   ├─ click a spot ......... Enter fills it, moves on
                   ├─ Paste notes .......... fills many at once
                   ├─ Connect a source ..... fills metrics, charts
                   ├─ Remove ............... the layout closes the gap
                   └─ Share / Present / Export → guard if spots are empty
```

## 1 · Chat: one ask, one Skip

- The live chat's brief stays (*"Your audience will want to know … The deck answers each one."*).
- The **three quick questions become one docked card**, using the same docking, width and look as `QuickQuestionsCard`:
  - a title written for this deck (*"What happened at Granola in November?"*)
  - chips naming what the deck needs (*Key metrics · Wins and launches · What slipped · December priorities*)
  - **first, a tall paste box** (five lines, grows to fit) so it's clear a whole block of text is welcome. No separate chips for
    what the deck needs: the placeholder says it (*"Paste your key metrics, wins and launches, what slipped and December
    priorities. Rough notes are fine."*), then a sample in bullets (*"- paid workspaces up about 20%"*). `Enter` is a new line; `⌘ Enter` sends.
  - then two option groups, like the live card's answer rows (icon box, label, hint; hairline between). **Both take more than one.**
    - **Attach files** opens a multi-select picker. Once anything is picked, the row becomes a header, **Files** with a count and
      **+ Add more**, over a list of one line per file: file-type icon · name · a progress bar while uploading, then
      ✓ type · size · pages · ✕ to remove.
    - **Connect apps** is a row like Attach: label, hint, the suggested apps' logos overlapped on the right, chevron. It opens the
      **existing connector modal** (unchanged, not redesigned here). Each app added there shows in the card as *Connecting to
      Google Sheets…*, then joins a list under an **Apps** header with a count and **+ Add more** (same modal): app logo with a green
      check · name · *Using "Growth metrics 2026"* · **Change** · ✕.
    - Lists are single lines so the card stays short with several items in it.

  - **one button in the footer: Skip until anything is added (text, a file or an app), then Continue.** It's disabled while an upload or connection is still working.
  - The collapsed answer lists what was given: *"A: 3 files · Google Sheets · Notion"*, or *"A: Skipped"*.
- **No invented answer options.** Option rows that are figures (*"$12M ARR"*) are how made-up numbers get into a deck.
- **Skip builds straight away**: no plan step, no confirmation. The answer collapses to *"Q: … A: Skipped"* (live pattern),
  and one line says what happens next: *"We'll design the whole deck and highlight every spot that needs your numbers, so nothing is made up."*
- Skipping sets this deck's missing-data mode to **placeholder**. The user doesn't have to find Options → Missing data.
- Out of scope but on the path: for a prompt that depends on the user's facts, the *Suggested prompt* card and the audience
  question each add a click. Worth dropping both for these prompts.

## 2a · What the web already knows

We search the web for the subject before asking. Anything public and checkable goes in as written; only what the
user alone knows becomes a spot. Example: a November board update for Granola.

```
              public (web, filled + sourced)          private (spots)
 Title        ·                                       presenter
 In brief     ·                                       one line · ARR · net new ARR · NRR · paid
 ARR chart    ·                                       six months · what it shows
 Shipped      agent brief · languages · API search    screenshot
 Market       category · rivals · pricing             what we see in deals
 Cash         last raise (Series C, Mar 2026)         cash · burn · runway · headcount
 Risks        class action · press on consent         status of each · a risk only the team sees
 Priorities   ·                                       three, with owners
 Board ask    ·                                       the ask
```

- **The deck type sets the structure, not the search.** A board update gets the same slides with or without web results;
  the web only fills spots inside them. It may add a slide only for something material the structure has no place for
  (a lawsuit, an acquisition, a leadership change), and never drops one because it found nothing.
- **Board structure:** numbers first (brief, ARR), then what changed (shipped, market), then cash, risks, priorities and the
  ask. Public facts cluster in the middle, so the deck reads as well researched even before the user adds anything.
- **Web facts aren't highlighted.** They aren't missing, so they don't count toward "to fill" and aren't in the panel.
  They read as normal slide text; in the editor a hover shows *From the web · source · date*.
- **Sources are slide content:** a small source line at the bottom of each slide that uses web facts, as a board deck would
  have anyway. It exports and presents.
- **Pairing:** where a public fact needs an inside view, the layout pairs them, e.g. each risk (public) beside where it stands
  (spot), and three public market cards beside one card for what the team sees in deals.
- **Chat:** no list of what was found; the facts show up on the slides. The ask becomes *"What happened inside Granola
  in November?"*, with the placeholder listing only what's still needed.
- **Judgement stays with the user.** The one-line summary, the trend explanation and the ask are never written from the web,
  even when the web has a lot to say.

## 2 · What counts as a spot

| Kind | Shown on the slide as | Filled by |
|---|---|---|
| Text | the prompt itself, e.g. *"Sum up November in one line"* | typing, notes |
| List item | *"Priority, owner"* | typing, notes |
| Number | a **format mask**: `00K`, `0.0M`, `000%`, `0 of 0` | typing, connector |
| Chart data | **hatched sample shape** + tag *"Sample shape. Add your numbers"* | month grid, connector |
| Image | dashed area with the hint | upload |

- **Masks, not example values.** `00K` holds the layout and can't be mistaken for data. `48K` would get presented.
- **Labels are real content.** "Weekly active users" and "Meetings captured" are chosen for a meeting-notes product. That tailoring
  makes it a template *for Granola*, not a generic one.
- Public facts we're sure of (name, what the company does, its look) are written. Anything internal is a spot.

## 3 · The highlight

- **A fill-in line** (chosen from the editor crazy 8s, option 02): the mask in faint ink (about a third of the slide's
  text colour) on a **dotted blue underline**, with no box and no fill. The slide reads as finished, yet each spot still
  reads as a line to write on. On dark slides the line is a lighter blue.
- **Hover / selected:** the underline goes solid, the ink darkens, and a light blue wash appears behind the text.
- **Image spots:** a dotted blue outline, no fill. **Sample charts:** a light blue hatch.
- It belongs to the editor, not the slide: it never exports and never appears in present mode.
- Web facts carry no underline; hovering one only shows its source.
- On the details page (v2 and the three details prototypes), previews don't use this: their placeholders are plain
  grey text in brackets, because nothing there is editable.

## 4 · Editor (live chrome)

- **To fill** sits in the top bar next to Review, Verify and Coverage: a blue-tinted chip with a count, which turns green at *All filled*.
  It toggles the panel, and the panel is **open on first load** so no coach mark is needed.
- **Panel: a form of your details.** "Your details" with how many are left, **Paste notes**, **Connect a source**, then one
  field per spot, grouped by slide: text box, number field (the mask as placeholder), one small field per chart month, or an
  image upload. Fields are plain inputs, no blue; the blue stays on the slide. Typing updates the slide as you go, and focusing a field shows its
  slide with the spot selected; editing on the slide fills the field too: the moment you start typing on a spot, its field scrolls into view in the form
  with a blue focus ring and blue label, and mirrors every keystroke (chart values month by month). The caret stays on the slide. Web facts aren't in the form; they aren't missing. Neither is the presenter: name and role come from the user's profile.
- **Every field has Remove**, a quiet text button at the right of its label, above the input. Removing leaves the metric
  out: the slide closes the gap, the field collapses to "Removed. Left out of the deck." with **Undo** (also in the toast).
  Update deck then reworks the deck around **what's filled**, leaves **what's removed** out, and keeps **everything still
  empty** as a highlighted spot, with its field still in the form.
- **The form ends with two buttons: Done and Update deck.** *Done* closes the form and keeps the outline exactly as it
  is; anything still empty stays highlighted, and the To fill chip brings the form back. *Update deck* (below)
  reworks the outline and narrative around the new details.
- **Update deck makes an updated copy; it never rewrites the deck in place.** Changing the outline in place makes it hard
  to see what changed, so the original stays exactly as it was and the copy opens, titled "(updated)". A switch beside the
  title, **Original · Updated**, moves between the two so the user can compare; edits on either stay with that deck.
  Updating again while on the copy reworks the copy. The toast after an update offers **View original**.
- **What Update deck changes** (in the copy) reworks the story around the new details. It turns blue once anything has changed.
  Because it can change the narrative, it never does so silently:
  - **Your own words are never rewritten.** Refresh only changes titles, order and things it can work out or draft.
  - What it does, from the example: titles become the finding (*"ARR up 71% since Jun, to $41M"*), it works out what follows
    from your numbers (runway from cash and burn), drafts the one-line summary if it's empty, and **reorders** when the data
    says so (46 months of runway → Cash moves after Risks, because the class action is the story).
  - Afterwards there's no review step: the deck shows the new version, and a toast says it was refreshed, with **Undo**,
    which restores titles, order and values in one click.
- **Thumbnails:** a blue dot under the slide number while it has spots; nothing once it's done. Nothing on the thumbnail itself.
- **Type straight into the spot. No popover, no modal.** Click a spot (or its panel row) and it becomes the field: the
  hint shows as greyed text until you type. `Enter` commits and jumps to the next spot, even on another slide. `Esc` cancels. Clicking away commits.
  The toolbar is the **live editor's own selection toolbar** (white, centred just above the slide), with two additions:
  the spot's name in front (blue dashed icon box) and, at the end, a **trash** button that removes the
  spot and lets the layout close the gap. Text spots keep the live text tools (Highlight, colour, B / I / U, link);
  chart spots show **Edit as table**. Editing shows the live selection: a thin solid blue box, no tint.
  - **Chart:** each bar gets a number field on top. Bars grow as you type; `Enter` moves to the next month, and the last `Enter` commits.
  - **Image:** clicking opens the file picker directly.
- **Paste notes / Connect a source:** spots fill a beat apart, and the canvas follows each one to its slide so the user sees where it landed.
  The toast then says how many still need them, with **Next spot**.
- **Remove:** the element leaves and the layout reflows (4 metric tiles → 3). **Undo** sits in the toast, and the panel row stays, struck through, with a restore icon.

## 5 · Guard on Share, Present and Export

If any spot is empty: *"5 spots are still empty"*, with **Fill them in** (primary) or **Present / Share / Export anyway**.
Going ahead anyway hides the empty spots and closes the gaps they leave. Nothing is deleted.

## Current directions (17 Dec 2026)

Two prototypes carry forward; v1, v2, the overview and the table stay as earlier explorations.

**1 · Preview, then the editor** (`placeholder-deck-preview.html`). One form across both screens, so nothing is relearned:

```
 chat ── Skip ──▶ preview + form ── Update deck ──▶ editor + same form (open while anything is left)
                        │                               │
                        └── Open editor ────────────────┘        Done closes it · Update deck makes a copy
```

- Left: the deck as read-only previews in a two-column grid, under the counted heading. Missing content is grey and in
  square brackets. The slide for the focused field gets a blue outline and scrolls into view; clicking a spot on a
  preview focuses its field.
- Right: **the editor's form, unchanged**: Your details with the count, Paste notes, Connect a source, mono slide
  headings, every field with **Remove** and Undo. Only the footer changes: **Open editor** · **Update deck** here,
  **Done** · **Update deck** in the editor.
- Update deck here reworks titles and order in place (there is no deck yet to keep), then opens the editor.
- In the editor the form stays open, scrolled where it was, **whenever any detail is still missing**. It only starts
  closed when every detail is in.

**Sources (both directions).** Three buttons sit together, styled as actions (a light blue fill, blue icons) so they
never read as input fields: **Paste notes**, **Upload files**, **Connect apps**. In the form they're three tiles above the
fields; in the story they sit on the title row. Each source added gets a row in a tray beneath them:

```
 [icon] name                     state            actions
 [XLS]  Granola November metrics  ▬▬▬▬ Uploading           ✕
 [GS]   Google Sheets · “Board…”  ◌ Connecting             ✕
 [XLS]  Granola November metrics  ◌ Filling 5              ✕
 [  ]   Pasted notes · 9 lines    ✓ Filled 7      Edit     ✕
 [N]    Notion · Workspace        Nothing new              ✕
```

- Connect apps opens the existing connector modal and Upload files opens Finder, so neither is drawn here; the proto
  goes straight to the row. Paste notes keeps its small modal; **Edit** on its row reopens it with the text.
- While a source reads, **the form is locked** for about two seconds: a light veil covers the fields and the footer
  (they can't be focused or typed into), with one card: a spinner, *"Filling 9 details / from Google Sheets"* and a
  progress bar. Nothing scrolls or moves underneath. The fields it can answer shimmer under the veil, and so do their
  spots on the slide previews. Several sources at once share the one card (*"from 3 sources"*).
- When the last one finishes, every value lands at once, the card turns into the success state (*"✓ Filled 9 details"*)
  for about a second, the veil lifts, and the new values hold a green tint for a moment so you can see what changed.
  The source's row in the tray reads *Filled 9*.
- Removing a source empties the details it filled (anything edited since stays).

**Story header (17 Dec 2026, from crazy 8s round 4, option 4).** Under the counted heading, three grey upload boxes
side by side (light grey fill, grey dashed stroke), one per kind, all 176px tall whatever's inside, with 48px before
the story.
- Empty: a white icon tile top-left, the action bottom-left (Paste notes, Upload files, Connect apps) and one quiet line:
  *or press ⌘V anywhere* (⌘V outside a field opens Paste notes with the text), the file types, the apps. Dragging a
  file over Upload files turns it light blue with a blue edge.
- Filled: the same grey box. The heading (icon + action), then each source as a small white card (icon, name, state:
  Connecting, an upload bar, Filling N, ✓ N, Nothing new; ✕ on hover). Two show; more fold into *+N more*, which opens
  the full list over the story. The add is a white button at the bottom (*Paste more*, *Upload another*, *Connect another*).
- No progress bar or counts on the boxes; the heading carries the count.
- While a source reads, the story shows no pop-up and no veil: **every empty blank shimmers** (a light sweep across the box, stroke kept) and the paragraphs are locked (nothing can be typed). When it finishes, the values land straight in their blanks. A filled blank keeps the same white box and grey stroke as an empty one; only the text changes, from placeholder grey to dark.

**2 · The story with gaps** (`details-story.html`), as described in the table below.

## Variant B · a details step before the editor

Proto: `placeholder-deck-v2.html`. Same chat and editor; between them, when spots are left after the chat, a **details page**
opens instead of the editor:

```
 chat ── Skip ──▶ details page ── Update deck ──▶ editor (refreshed, panel closed, Undo in a toast)
                      │
                      └── Skip to editor ─────────▶ editor (as built)
```

- One row per slide: the slide preview on the left, its fields on the right (same fields as the editor form). Typing
  updates the preview; clicking a spot on the preview focuses its field. Slides with nothing to add shrink to a small row.
- A bottom bar: how many details are left (with one dot per detail), **Paste notes**, **Connect a source**, **Update deck**.
- **Details go into a form, never onto the slides.** Filling a form is the more natural task, and typing on a slide makes it
  feel final. The slides here are **previews** (labelled so): they show why each detail is needed, and they get rewritten
  on update anyway, which may change the outline itself. Clicking a spot on a preview only focuses its field.
  In previews, missing content is **grey text in square brackets** (*[$00M]*, *[Sum up November in one line]*): no tint,
  no border, not the editor's blue, so nothing looks clickable or editable. Image spots get a faint dashed outline; sample
  bars a grey hatch. The bracketed text for the focused field turns darker.
- **One action per detail: Don't use.** "Skip", "not applicable" and "not relevant" were the same thing, so every details
  page has a single quiet **Don't use** beside each field. The detail is left out ("Not used. Left out of the deck."), the
  preview reflows without it, and Undo brings it back. In the story, Esc does the same.
- **Two ways out, once anything is added:** **Keep this outline** puts the details in and changes nothing else (titles and
  order stay exactly as built). **Update the story** (primary) does that and then reworks the deck around them.
- **Update the story** runs the same refresh as the editor's (titles, order, worked-out numbers), with a short three-step
  progress card, then opens the editor on the updated deck. Anything left empty stays highlighted there.
- Why try it: the user meets one job ("add what only you know") before a full editor with many tools; the cost is one
  more screen between prompt and deck.

## Details step: three prototypes

**Leaving the details page.** Update deck (or Skip to editor) opens the editor. If **more than half the details are
still missing**, the form opens beside the slides so the user keeps filling there; otherwise the editor opens clean and
the To fill chip brings the form back. The editor's form is the same as v1's: Done, or Update deck, which makes an
updated copy.

On arrival, the cursor is already in the **first empty field**, so the user can start typing straight away.

Every details page opens with the same heading, a count of the ask: *"Here's the story. / 21 data points required
from you."* It counts every detail still empty (skipped ones don't count), drops as the user fills, and reads
*"Everything's in."* at zero. No subtitle.

From crazy 8s round 1, options 6, 7 and 8, each a full prototype on the v2 flow (chat → details → editor):

| Proto | Shape | Note |
|---|---|---|
| `details-overview.html` | grid of slide previews + a sheet for one slide | deck-wide actions never live in the sheet, because the sheet changes per slide: Paste notes and Connect a source sit right-aligned on the title row; **Skip to editor** and **Update deck** sit centred and large in a fixed full-width footer (no Keep outline, no progress line). No white header: a round back button floats on the grey page. Previous / Next follow the sheet's fields directly. Slide previews carry no badges or captions |
| `details-table.html` | one row per detail, grouped by slide | previews on the left in a single column (own scroll, follows the row you're in); rows are just the detail, your value and Don't use (no format column); the per-row action is **Not relevant**; title row, floating back button and footer as in the overview (Skip to editor · Update deck); pasting a column fills down |
| `details-story.html` | the deck as a story with gaps, in short paragraphs (numbers · what changed · risks · cash · what's next) | one paragraph in focus at a time (the rest at 30% until you click into them, wide gaps between paragraphs); the slide for the focused gap lights up, and tapping a slide brings its paragraph into focus at its first empty gap; Esc or the inline Skip leaves a gap out; title row, floating back button and footer as in the overview |

## Open questions

1. **Which prompts get the one-card ask?** The brief stage already knows which questions are about the user's own facts;
   those are the trigger. An evergreen topic (*"Intro to photosynthesis"*) keeps today's flow.
2. **PPTX with empty spots:** export the masks as plain text for editing in PowerPoint, or always hide them?
3. **Spots need to survive** regenerate, remix and Edit with AI, so they belong on the slide node, not in a side list.
4. **Coming back later:** a dashboard card for decks with spots left (*"Granola update · 8 to fill"*) is a natural return trigger.

---

## Form panel tabs (21 Dec 2026, from crazy 8s panel round 1, option 04)
The form panel (preview page and editor) has two tabs under "Your details": **Details** and **Sources**.
- **Details:** the form at full height. Until a source is added, a slim banner offers it ("Have notes, files or a sheet? We'll fill these for you." · Add, which opens Sources).
- **Sources:** Paste notes, Upload files, Connect apps, then an *Added* list with every source and its state, unclipped.
- The Sources tab shows how many sources are in, and a spinner while any is connecting, uploading or filling.
- When a source starts filling, the panel switches to Details, where the form locks under the one Filling card, then lifts with Filled N.
- Footer unchanged: Done (Open editor on the preview page), Update deck, one-line hint.
