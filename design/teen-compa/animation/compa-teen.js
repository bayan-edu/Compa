// Teen Compa reference state helper.
// Maps teen design states onto the existing engine state names.

export const NORO_TEEN_STATES = {
  idle: 'idle',
  directing: 'directing',
  thinking: 'thinking',
  hint: 'hint',
  misconception: 'feedback',
  celebrate: 'celebrate',
  encourage: 'encourage',
  sleep: 'sleep',
  listening: 'listening',
};

export const SMOG_TEEN_STATES = {
  lurk: '02_lurk',
  blocking: '03_blocking',
  fog_cast: '06_fog_cast',
  temptation: '04_taunt',
  annoyed: '08_annoyed',
  hit: '10_hit',
  defeated: '11_defeated',
  banished: '12_banished',
};

/** Apply a teen state to a character element (sets data-state for CSS). */
export function setTeenState(el, state) {
  if (!el) return;
  el.dataset.state = state;
  el.dispatchEvent(new CustomEvent('teen-state', { detail: { state } }));
}
