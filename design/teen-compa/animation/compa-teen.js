// Teen Compa reference state helper.
// Maps teen design states onto the existing engine state names.

export const NORO_TEEN_STATES = {
  idle: 'idle',
  directing: 'directing',
  thinking: 'thinking',
  hint: 'hint',
  misconception: 'misconception',
  celebrate: 'celebrate',
  encourage: 'encourage',
  sleep: 'sleep',
  listening: 'listening',
  speaking: 'speaking',
  loading: 'loading',
  welcome: 'welcome',
  mastery: 'mastery',
  thumbs_up: 'thumbs_up',
  like: 'like',
  star: 'star',
  high_five: 'high_five',
  try_again: 'try_again',
  oops: 'oops',
  spin: 'spin',
  shake_no: 'shake_no',
  cartwheel: 'cartwheel',
  flying: 'flying',
  vertical_spin: 'vertical_spin',
  waiting: 'waiting',
  nod_yes: 'nod_yes',
  compare: 'compare',
  trace: 'trace',
  step_aside: 'step_aside',
  questioning: 'questioning',
  explaining: 'explaining',
  farewell: 'farewell',
  entrance: 'entrance',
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
  el.setState?.(NORO_TEEN_STATES[state] || state);
  el.dispatchEvent(new CustomEvent('teen-state', { detail: { state } }));
}
