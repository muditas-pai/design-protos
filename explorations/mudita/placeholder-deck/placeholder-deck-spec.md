# Placeholder decks: when the prompt has nothing behind it

Proto: `placeholder-deck.html` · Started 14 Dec 2026

## The problem

Some prompts depend on facts only the user has: *"Monthly progress update for Granola"*, *"My self-review for H2"*.
We ask for notes, files or a connector. Many people skip that. Today the skip still produces a deck, and we fill the gaps
with invented numbers and generic claims. It looks finished, but it's wrong, and the user has to hunt for what to replace.

**Principle: design everything, write what we know, and highlight what we don't. Never invent a fact.**

## The flow

```
PROMPT
  │
  ▼
ASK ── paste / attach / connect ──────┐
  │                                   │
  └─ "Build it with placeholders" ────┤
                                      ▼
PLAN    "We'll write" · "You'll add" · spots per slide
  │
  ▼
BUILD
  │
  ▼
EDITOR
  ├─ click a spot ........ fill it, Enter moves to the next
  ├─ Paste notes ......... fills many spots at once
  ├─ Connect a source .... fills metrics and charts
  ├─ Remove from slide ... the layout closes the gap
  └─ Present / Share ..... guard if any spot is empty
```

Partial details follow the same path. Whatever the notes cover gets written, and the rest is highlighted.

## 1 · Ask

- Name what this deck needs, specific to its type (*Key metrics · Wins and launches · What slipped · December priorities*).
  A generic "add more context" doesn't tell anyone what to go and find.
- Three inputs on one card: a paste area, **Attach files** and **Connect an app**, with connectors suggested for the deck type.
- **The skip is a real choice, not a grey link:** a full-width row, *"No details yet? Build it with placeholders"*,
  with one line on what happens next. Skipping is a normal path, not a failure.
- After choosing, the card collapses into the user's answer, as `QuickQuestionsCard` does today.

## 2 · Plan

Before building, a two-column split:

| We'll write | You'll add |
|---|---|
| The company's look, the structure, labels that fit the domain, chart and layout choices | Numbers, wins, names, owners, screenshots |

Below it, the outline with **one highlighter dot per spot**, so the user can see where the work sits before any slide exists.

## 3 · What counts as a spot

| Kind | Shown on the slide as | Filled by |
|---|---|---|
| Text | the prompt itself, e.g. *"Sum up November in one line"* | typing, notes |
| List item | *"Priority, owner"* | typing, notes |
| Number | a **format mask**: `00K`, `0.0M`, `000%`, `0 of 0` | typing, connector |
| Chart data | **hatched sample shape** + tag *"Sample shape. Add your numbers"* | month grid, connector |
| Image | dashed area with the hint | upload |

Rules:
- **Masks, not example values.** `00K` shows the format and can't be mistaken for data. `48K` would get presented.
- **Labels are real content.** "Weekly active users" and "Meetings captured" are chosen for a meeting-notes product. That tailoring
  is what makes it a template *for Granola* and not a generic one.
- Public facts we can verify (the company name, what it does, its colours) are written. Anything internal is a spot.

## 4 · The highlight

- One fixed highlighter: amber tint + 2px dashed edge, the same on **every theme**. It belongs to the editor, not to the slide,
  so it never exports and never appears in present mode.
- Hover → solid edge. Filled → the text takes the theme's own styling, with a brief green settle so you see it land.
- **Show highlights** toggle (panel footer) previews the deck as an audience would see it.

## 5 · Editor: filling in

- **First open:** a single coach mark: *"Highlighted means yours"*, plus *Start with the first spot*. Shown once.
- **To fill in panel** (right): a segmented progress bar (**one segment per spot**, so progress shows as a picture, not a number),
  then spots grouped by slide. Click a row → scroll to the slide and open its popover.
- **Popover:** label, hint, field matched to the kind. `Enter` = **Fill and next** (moves through spots in deck order),
  `Esc` closes. *Remove from slide* is always there.
- **Thumbnails** carry *"3 to fill"* tags, which turn to a check when the slide is done. A top-bar chip *"8 to fill"* jumps to the next spot.
- **Paste notes:** one box → we place each fact in its spot, staggered so the user sees where things land, then
  *"We filled 11 spots from your notes. 8 still need you."* plus **Next spot**.
- **Connect a source:** suggested app + file → fills what it can answer (metrics, charts). Every change is visible in the panel.
- **Remove from slide:** the element leaves and **the layout reflows** (4 KPIs → 3 columns). Undo in the toast; the panel row
  shows struck through with a restore icon.

## 6 · Present and share guard

If anything is empty: *"5 spots are still empty"*. **Fill them in** (primary) or **Present anyway**, which hides empty
spots and closes the gaps they leave. Nothing is deleted. The same guard applies to Share and Export.

## Open questions

1. **Which prompts trigger this?** We need a "facts-dependent" signal from the planner (self-review, status update, QBR, board update,
   sales report) so we don't highlight half of an evergreen topic like *"Intro to photosynthesis"*.
2. **Export with empty spots:** PPTX keeps the masks as normal text (user edits in PowerPoint), or blocks with the guard?
3. **Spot data model:** spots need to survive regenerate and remix, so they belong on the slide node (`slot: {kind, label, hint}`),
   not in a separate list.
4. **Coming back later:** a dashboard card for decks with open spots (*"Granola update · 8 to fill"*) is a natural return
   trigger, and it links to the retention work.
