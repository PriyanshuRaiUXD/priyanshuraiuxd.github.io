/* The time in the program is one number: the minutes since midnight. It is
   made up, and it only moves when something happens (see state.ts). */

export function clockTime(hours: number, minutes: number): number {
  return hours * 60 + minutes;
}

/** 582 minutes become 09:42 */
export function hhmm(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}
