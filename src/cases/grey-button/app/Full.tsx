import { useEffect } from 'react';
import Program from './Program';
import { States } from './States';

/** /run/grey-button: the program alone in the window. A link one can send.
    /run/grey-button?states shows the sheet with every state of the button instead */
export default function Full() {
  const sheet = new URLSearchParams(location.search).has('states');

  useEffect(() => {
    const titleBefore = document.title;
    document.title = 'Why is this button grey? · Priyanshu Rai';
    return () => {
      document.title = titleBefore;
    };
  }, []);

  if (sheet) {
    return (
      <main id="main" className="gb-sheet">
        <h1>Send bill, every state</h1>
        <States />
      </main>
    );
  }
  return (
    <main id="main" className="gb-window">
      {/* the program has no first heading of its own, because it also stands inside a page that has one */}
      <h1 className="gb-hide">Why is this button grey? The program</h1>
      <Program full />
    </main>
  );
}
