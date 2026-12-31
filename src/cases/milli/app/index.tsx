/* The prototype of Milli, for the page: one component per device, one state.
     <Desk at={name} onAt={f} ask />   <Phone at={name} onAt={f} ask="Weigh Mia" />
   How it is used: research/proto/milli.md, part 12. */
export { Desk, deskLine } from './Desk';
export { Phone, phoneLine } from './Phone';
export { between, createRoom, look, MOMENTS, room, useRoom, type Moment, type Room, type State } from './state';
