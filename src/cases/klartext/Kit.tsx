import { type InputHTMLAttributes, type ReactNode, type Ref } from 'react';

/* THE KIT ITSELF. One field that keeps its own rules: a name that stays, a hint
   before you type, a message that says what to do, all three tied to the box in
   the code. Order on the page = order in which it is read. */
export const Alarm = () => <svg className="kt-i" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.200 18.400 17H1.600Z" /><path d="M10 7.600v4.200M10 14.300v.1" /></svg>;
export const Tick = () => <svg className="kt-i" viewBox="0 0 20 20" aria-hidden="true"><path d="M3.500 10.800 8 15.200 16.800 5" /></svg>;
interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  id: string; label: ReactNode; hint?: ReactNode; error?: ReactNode; /** what is good news: a tick and words */ good?: ReactNode; /** a check that needs the server */ busy?: ReactNode; optional?: boolean;
  value: string; onChange: (v: string) => void; box?: Ref<HTMLInputElement>; /** the picture of a state, without being in it */ look?: 'hover' | 'focus'; word?: string; className?: string;
}
export function Field({ id, label, hint, error, good, busy, optional, value, onChange, box, look, word = 'Error:', className = '', ...more }: FieldProps) {
  const tied = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className={`kt-f ${className}`} data-error={error ? '' : undefined} data-good={good ? '' : undefined} data-look={look}>
      <label htmlFor={id}>{label}{optional && ' (optional)'}</label>
      {hint && <p id={`${id}-hint`} className="kt-f-h">{hint}</p>}
      {error && <p id={`${id}-error`} className="kt-f-e"><Alarm /><span><span className="k-hide">{word} </span>{error}</span></p>}
      <input ref={box} type="text" {...more} id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-required={optional ? undefined : true} aria-invalid={error ? true : undefined} aria-describedby={tied || undefined} />
      {/* it is there from the start, so that a new word in it is also read out */}
      <p role="status" className="kt-f-s">{good ? <><Tick />{good}</> : busy ?? ''}</p>
    </div>
  );
}
