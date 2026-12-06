/* The contact sheet can be opened from anywhere: the header, a button in the
   page, or ?contact=1. One event, one listener (ContactSheet in App). */
const EVENT = 'pr:contact';
export const openContact = () => window.dispatchEvent(new Event(EVENT));
export const onContact = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
};
