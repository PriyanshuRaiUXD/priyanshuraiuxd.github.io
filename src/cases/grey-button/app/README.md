# The button that says why it is blocked

A small piece of work software for a service firm. A repair is finished and the bill has to go out. If something is still open, the button "Send bill" can be pressed all the same. It then says what is open, where it is and who can do it.

It runs in the browser: `/run/grey-button`. Every state of the button on one sheet: `/run/grey-button?states`.

## What the button gets

`AnswerButton.tsx` and `answer-button.css` work alone and know nothing about orders. The program around them gives the button:

- `label`: the words on the button.
- `title` and `lead`: a first line of its own and one quiet sentence under it, where counting steps makes no sense.
- `reasons`: a list. Each reason has `what`, `where` and `who`. It can also have `view` (go to the place), `ask` (write a note) and `done` ("Done, 10:15").
- `onGo`: what to do when nothing is open.
- `open` and `onOpen`: whether the answer is showing, and what to do when that changes.

## What it says

| State | In the button | First line of the answer |
|---|---|---|
| Steps are open | 2 open | Not yet. 2 steps are open. |
| It is looking again | Checking | stays as it was |
| Nothing is open | only the label, solid blue | Nothing is open. |
| The bill is out | Sent | Sent. Bill 70031 created. |
| Nobody can send it | No charge | Nobody can send a bill for this. |
| The reason may not be shown | Reason not shown | I can't show you the reason here. This is on purpose. |

With more than five open steps the answer shows groups. "Show all 19 in the table" lists every single one.

## Where things stand

| File | What is in it |
|---|---|
| `data.ts` | The rules. `stepsOf` looks for open steps, `answerOf` decides what the button says. Start here. |
| `orders.ts` | The twelve example orders and how the papers stand at 09:42. |
| `state.ts` | Everything that can happen, in one function: old state and event in, new state out. |
| `words.ts` | The sentences about an order. |
| `Answer.tsx` | Turns the state into the reasons for the button. |
| `Clerk.tsx`, `Others.tsx` | The screens of the four people. |
| `focus.ts` | Where the focus goes after a press, what scrolls, and the short blue flash of the row that "View" leads to. |
| `api.ts` | `openOrder('40023', true)`: a page around the program shows an order with its answer open. |

**To add a rule,** give it a name in the list of kinds in `Step`, and add one more finding in `stepsOf`: when it is open, what is open, where, and who can do it. The count, the list and the answer follow by themselves. If a note can be sent about it, its sentence goes into `noteText` in `words.ts`.

**To put the program into a page,** give it a width and set `--gb-height` in the CSS. After a press only the program scrolls. When it is at its end, the page goes on.

## The test

```
node state.test.mjs
```

Run it in this folder. It needs node 22.18 or newer and no browser. It walks the whole way of order 40017, opens every kind of answer, and checks sums, counts and sentences.

## What is not done

- No real screen reader has read it yet. Names, focus and announcements were checked in the browser only.
- There is no server. The rules run in the browser, on example data. In a real program the server has to check again at the moment the bill goes out.
- "Ask" sends nothing. The note only appears on the screen of the other person.
- Nothing is kept. Loading the page again brings back the morning.
- Nobody who writes bills has used it yet.
- All orders, names, numbers and times are invented.
