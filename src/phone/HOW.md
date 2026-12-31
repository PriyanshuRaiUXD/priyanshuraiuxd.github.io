# The strip: how a project gets its piece of the phone

On a phone (narrower than 600 px, or touch and upright below 820 px, see `when.ts`) the home page is one long strip of paper. A phone held sideways gets the strip too (`LOW` in `when.ts`): it lies on the left, as wide as an upright phone, and its parts stand beside it. Your piece needs nothing for that, as long as it takes its width from `W` and `u`, never from `innerWidth` or `vw`. A golden line runs through it without a break. Your project brings one piece of it. Example for everything: `cases/zeiss/Phone.tsx`.

## What you write
1. `cases/<slug>/Phone.tsx`, default export = your piece. Without it, `Plain.tsx` shows logo, question, proof and your `Mini`.
2. In `board/core/worlds.ts`: `phone: () => import('../../cases/<slug>/Phone')`.
3. In the same file, if you have a plate: `export const band: Band = { plate, c, at, z, r?, only?, fade? }`, the cut-out for the folded strip ("All projects"). Point `c` of the plate lies at `at` (window 390 wide, band 170 high), `z` times as large.
4. Inside the project (the page `/case/<slug>`): rules under `[data-phone]` in your own css, see the last section.

## What the strip gives you
- **The paper**: a `<section>` in `ground`, words in `ink`, `data-tone` for buttons and focus. You only fill it. Its height is whatever your words and spacers need. Never use `position: sticky` or your own scroll.
- **`useStrip({ draw, line, above })`** (`parts.tsx`), once per piece. It returns the strip; `strip.again()` draws once more after something changed.
  - `draw(s)`: called while your piece is near the window. All numbers are css px, 0,0 = upper left corner of your piece. Return `true` while something moves, otherwise nothing: then nothing runs.
  - `line(r)`: the points of the golden line, from `[r.rail, 0]` to `[r.rail, r.h]`. Corners become curves by themselves. It must begin and end there, so that it never breaks. It has to BECOME something in your piece (the wait, the signature, the floor). Left out = straight down.
  - `gold(r)`: for a piece in which the golden line can stop. Pairs of heights between which it is there, `[[0, 400], [900, r.h]]`. Between them your piece may draw the line itself. If it ends inside the piece, it begins again at the upper edge of the next one. Example: `cases/grey-button/Phone.tsx`, where the line is the current and waits at an open lever.
  - `above`: so many px (of 390) you draw above your own edge. Only the first project needs it, for the fall into the ear.
- **What `s` knows**: `W`, `H` (window without address bar), `u` (1 at 390 px: multiply drawings with it, never words), `h` (your height), `rail`, `calm` (less motion: show the finished state), `box(el)` (where an element of yours lies), `top` / `bottom` (the window in your piece), `t` (0..1 on the way through the window), `reach` (how far down the golden line has come), `f` (0..1 of your line), `tip()` (the point of the pen), `dt`.
- **Drawing**: `s.L` is the line engine (`ui/lines.ts`). `if (!L.has('<slug>')) L.set('<slug>', q.data, q.n)`, then `L.draw('<slug>', { m: s.m(cam(c, at, z, r)), color, p, ... })`. Always send the matrix through `s.m`. Names begin with your slug, all pieces share one engine. Also: `s.cut(y0, y1, f)` draws only between two heights, `s.veil(from, to, end)` lets what is drawn fade away (room for words), `s.lead(word, place, ink)`, `s.pen(points, {...})`.
- **Words**: `<Who line="..." />` (logo, name, one line), `<Say x y ground>` (label over a drawing), `<Unfold />` (the way in; the paper opens exactly there), classes `p-h` (31 px serif), `p-p` (17 px), `p-soft` (16 px).

## What your piece must have
- Logo and name, the question, one drawing larger than the window, ONE touch that shows the idea in five seconds, `<Unfold />` always in reach (quiet before the touch, solid after it). A concept says so in the first lines.
- About one and a half to two windows high. Words stay left of the rail: 60 px free on the right.
- The drawing grows with `s.reach`. Give your strokes their time by depth, as in `begin()` in the example, then the pen really draws downwards.
- Space for the fixed row at the lower edge: 50 to 70 px (`var(--foot)`). Use `svh` for heights, never `vh` or `innerHeight`.
- Text at least 16 px, targets at least 44 px, `touch-action` stays as it is, nothing needs hover. A real `<button>` for every touch, its result in an `aria-live` element, an `aria-label` for the drawing.
- Weight: the js of the piece at most 5 kB gzip, plates load by themselves. Anything that computes longer than 10 ms goes into a worker (`engrave.worker.ts`).

## The scale under the thumb (inside a project)
`phone/Scale.tsx` is the one control wherever a value changes: tone, days, weeks. A ruler runs below a golden needle that stands still.
`<Scale value={v} count={320} onChange={set} high={(v) => 4 + ...} label="Tone" text="1.07 kHz, picture 135 of 320"><b>1.07 kHz</b><small>picture 135 of 320</small></Scale>`
- `high` = half the height of the tick at a value, 4 to 30 px: the ruler shows what waits there. Define it OUTSIDE the component, or it is computed again on every render. `gap` = px per value (3), `every` = a tick at every n-th value. For days: `gap={16} every={1}` and higher ticks every seventh day.
- `onChange` must be stable (`useCallback` or a `useState` setter).
- It stands below what it changes, near the lower edge. Never two of them in one window. Only `if (usePhone())`: on the desktop your own control stays.

## Inside a project on the phone
The row at the top is there already (logo, name, "All projects", 56 px, `var(--row)`): keep 70 px free at the top of a sticky stage and 88 px or 146 px (with a scale) at the bottom. `Cover`, `Sec`, `Heights`, `Made`, `Next` have their phone form in `cases/case.css`. Everything stands left, drawings run over both edges, prototypes have no frame. Text inside a scaled sheet counts too: 16 px as it arrives on the glass.

## Look at it
`node tools/phone.mjs out.png "hello <slug> <slug>+400 tap:.my-button wait2000 fold pick:1 open back"` (`--w 360 --h 640`, `--reduced`, `--more` for four made-up neighbours), `--path case/<slug>` for the inside, `node tools/fps-phone.mjs strip`.

## Held sideways, inside a project
There `usePhone()` is false: the wide layout, under the row with logo and name, in a window about 390 px high (`@media (max-height: 499.98px) and (min-width: 600px)`). Title 25 px and text 16 px close to the row (from 62 px on), about 150 px for the words of a sticky stage, the rest for the drawing. A stage with fixed measures in its code needs a third set for `H < 500` (examples: `LOW` in `cases/zeiss/Wall.tsx`, `flat` in `cases/studigo/Way.tsx`).
Look at it: `node tools/phone.mjs out.png "y0 #part:0.4" --path case/<slug> --w 844 --h 390 --cols 3 --cell 844`.
