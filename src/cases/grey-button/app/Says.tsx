import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { chosenOrder, type Action, type State } from './state';

/* The small buttons beside the big one. None of them stays silent either: a
   press opens a few words under the button. */

interface Props {
  label: string;
  /** a quiet word inside the button, shown before the press: "spare parts only" */
  hint?: string;
  /** called when the press opens the words */
  onPress?: () => void;
  children: ReactNode;
}

export function Says({ label, hint, onPress, children }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  /* a press somewhere else closes it */
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  /* a double click counts once, as in the big button */
  function press(event: MouseEvent) {
    if (event.detail > 1) return;
    if (!open) onPress?.();
    setOpen(!open);
  }

  return (
    <div
      ref={root}
      className="gb-says"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.stopPropagation();
        setOpen(false);
        root.current?.querySelector('button')?.focus();
      }}
      onBlur={(event) => {
        if (!root.current?.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button type="button" className="gb-act" aria-expanded={open} onClick={press}>
        {label}
        {hint && <small>{hint}</small>}
      </button>
      {/* role="status": a screen reader reads the words when they appear. The box is always there and empty while closed */}
      <div className="gb-says-box" role="status">
        {open && children}
      </div>
    </div>
  );
}

/** "Check stock" works for spare parts only, and says so before and after the press */
export function StockCheck({ state, dispatch }: { state: State; dispatch: (action: Action) => void }) {
  const order = chosenOrder(state);
  const chosen = order.items.find((item) => item.no === state.item);
  const sparePart = order.items.find((item) => item.type === 'Spare part');
  const fits = chosen?.type === 'Spare part';

  return (
    <Says label="Check stock" hint={chosen && !fits ? 'spare parts only' : undefined} onPress={() => fits && dispatch({ type: 'check stock' })}>
      {state.stockSaid ? (
        <p>{state.stockSaid}</p>
      ) : (
        <>
          <p>Only for spare parts. {sparePart ? `Item ${sparePart.no} is one.` : 'This order has none.'}</p>
          {sparePart && (
            <button
              type="button"
              className="gb-edge"
              onClick={(event) => {
                /* this button goes away with the press, so the focus moves to "Check stock" */
                event.currentTarget.closest('.gb-says')?.querySelector('button')?.focus();
                dispatch({ type: 'check stock', item: sparePart.no });
              }}
            >
              Check item {sparePart.no}
            </button>
          )}
        </>
      )}
    </Says>
  );
}
