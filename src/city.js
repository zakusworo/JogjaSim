import { YOGYA_MAPS } from './data/yogya-maps.js';

/** The map in use, from `?map=<key>`, read once when this file is first imported. The city itself is `kota`; code that places things by city coordinates asks IS_KOTA. */
const key = globalThis.window?.location ? new URLSearchParams(window.location.search).get('map') ?? '' : '';
export const MAP = Object.hasOwn(YOGYA_MAPS, key) ? key : 'kota';
export const IS_KOTA = MAP === 'kota';

/** Tugu Pal Putih in world metres: the centre of the city map and of the start view. */
export const TUGU_AT = [5451, 3.5];
