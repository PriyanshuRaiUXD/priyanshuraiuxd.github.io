import { Eyes } from './Eyes';
import './board.css';
/** the small drawing on the first screen and on the map, a square that stands on the line: two pairs of eyes, one above the other. They draw themselves, blink, and look at the pointer */
export const EyesMini = ({ done = true }: { done?: boolean }) => <div className="fe-mini"><Eyes who="a" plate="mini" alt="" on={done} ms={1300} rest={[0, 1]} follow={[16, 11]} thick={2.3} /><Eyes who="b" plate="mini" alt="" on={done} ms={1500} rest={[0, 1]} follow={[16, 11]} thick={2.3} /></div>;
