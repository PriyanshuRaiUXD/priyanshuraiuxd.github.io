/* STEP 4, the software: a machine that writes to the company that built it, and
   the desk where one person answers. Two devices, one state. `at` = a moment of
   the way (WAY in state.ts), `onAt` tells which one the visitor has reached. */
export { Panel, PanelView, PANEL, PANEL_LINE, type PanelState } from './panel';
export { Desk, DESK_LINE, formOf } from './desk';
export { Note } from './parts';
export { again, ARRIVAL, moment, now, set, turnTo, useStep4, WAY, type Moment, type Side, type State } from './state';
export { YOURS } from './data';
