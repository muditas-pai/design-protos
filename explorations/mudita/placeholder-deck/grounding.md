# Placeholder decks: grounding

How the spec maps to the code as of 14 Dec 2026. **This ages with the code; re-check before trusting it.**

## What the live app does today (walked on app.presentations.ai, 14 Dec 2026)

Prompt *"Monthly progress update for Granola"*:

1. **Suggested prompt** card: "Your prompt is short", with *Keep my original* / *Use this prompt*.
2. Brief: "Your audience will want to know: 1–5 … The deck answers each one."
3. **Who is this for?** (4 options + type your own).
4. **Three quick questions** (`QuickQuestionsCard`, "1 of 3"), each with **invented answer options**
   (*"$12M ARR with 18% MoM growth"*, *"Windows beta launch"*) and its own **Skip**.
5. After three skips: *"Writing the expert brief… Estimating missing data"*. The workspace brand kit
   (Cardiora) was applied to the Granola deck without asking.

Editor chrome: Home · title · Upgrade · **Review · Verify · Coverage** · undo · avatar · Share · Present ·
**Export as PPT** (blue split button) · ⋮. Thumbnails with *New slide* on the left, one slide on the canvas,
and a floating **Insert · Style · Edit with AI** bar. Primary blue sampled at `#0D99FF`, user bubble `#E5F4FF`.

## The setting that already exists

| Where | What |
|---|---|
| `pitchdeckdoclist/src/chat/ChatSettingsPopover.jsx` `MISSING_DATA_ITEMS` | Options → Missing data: `auto` · `placeholder` · `estimate` |
| `src/chat/components/createprompt/createOptionsStore.js` | default `missingData: "estimate"` (set 3 Nov 2026) |
| `src/chat/ChatFlowScreenV8.jsx` ~L2095, L2224 | sends `missing_data` on the request and in `context.missingData` |
| `presentation-services/.../v8/stream.py` `resolve_missing_data_mode` | stored pick → else what the request asks → else **estimate** |
| `.../writer/prompts/policies.py` `missing_data_rule` | **estimate**: plain figures, no marker, logged in the deck's figure ledger for **Verify**. **placeholder**: a visible `[DATA NEEDED: <what>]` gap |
| `.../intake/directives.py` `missing_data_marker` | the user can name their own marker |

**So the mechanism exists.** The design needs three changes:
1. **Skip on the details ask sets `missing_data = "placeholder"`** for that deck, on top of the Options default.
2. **The marker carries a kind and a format.** Today it's `[DATA NEEDED: weekly active users]`; it needs to become something like
   `[DATA NEEDED: weekly active users | num | 00K]`, so the editor can draw the right spot (mask, chart, image).
3. **The editor turns markers into spots** (highlight, To fill panel, popover). Today the marker would show as literal bracket text.

## Prototype decisions (not spec)

- Paste notes and Connect a source fill canned answers. Only Google Sheets (Granola) and Jira (self-review) are wired.
- A blank submit in the popover fills the sample answer, so the flow can be clicked through fast.
- The brief text and the generation steps are written for the two sample prompts, not produced live.

## TODO

- [ ] Check what `[DATA NEEDED]` looks like on a real slide in placeholder mode (generate one deck with Options → Missing data → Placeholder).
- [ ] Find where Verify reads the figure ledger. "To fill" could share that panel.
- [ ] Confirm whether `QuickQuestionsCard` options come from the brief stage or the intake model, to remove invented figures at the source.
