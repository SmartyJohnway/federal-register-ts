import { RequestValidationError } from '../request/validation';
import type { Observation } from './types';

export const MAX_ROWS = 10_000;
export function invalidInput(field: string): never {
  // Never echo a value or retain it on the error.
  throw new RequestValidationError('Invalid discovery input: ' + field, field);
}
export function absent<T>(): Observation<T> { return Object.freeze({ state: 'absent' as const }); }
export function invalid<T>(): Observation<T> { return Object.freeze({ state: 'invalid' as const }); }
export function present<T>(value: T): Observation<T> { return Object.freeze({ state: 'present' as const, value }); }

export function plainObject(value: unknown): value is object {
  try {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  } catch { return false; }
}
export function own(value: unknown, key: string): Observation<unknown> {
  if (!plainObject(value)) return invalid();
  try {
    const d = Object.getOwnPropertyDescriptor(value, key);
    if (!d) return absent();
    return d.enumerable && Object.prototype.hasOwnProperty.call(d, 'value') ? present(d.value) : invalid();
  } catch { return invalid(); }
}
export function observe<T>(o: unknown, key: string, check: (v: unknown) => v is T): Observation<T> {
  const v = own(o, key);
  if (v.state !== 'present') return v;
  return check(v.value) ? present(v.value) : invalid();
}
export function exactInput(value: unknown, allowed: readonly string[], field: string): Record<string, unknown> {
  if (!plainObject(value)) return invalidInput(field);
  try {
    const copy: Record<string, unknown> = Object.create(null);
    for (const k of Reflect.ownKeys(value)) {
      if (typeof k !== 'string' || !allowed.includes(k)) return invalidInput(field);
      const d = Object.getOwnPropertyDescriptor(value, k);
      if (!d || !d.enumerable || !Object.prototype.hasOwnProperty.call(d, 'value')) return invalidInput(field);
      copy[k] = d.value;
    }
    return copy;
  } catch { return invalidInput(field); }
}
export const positive = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0;
export const nonnegative = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
export const nonblankString = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

export type ArrayInspection = { readonly state: 'invalid' | 'limit' } |
  { readonly state: 'present'; readonly length: number; readonly values: readonly unknown[] };
export function inspectArray(value: unknown, limit: number, collect = true): ArrayInspection {
  try {
    if (!Array.isArray(value)) return { state: 'invalid' };
    const proto = Object.getPrototypeOf(value);
    if (proto !== Array.prototype && proto !== null) return { state: 'invalid' };
    const d = Object.getOwnPropertyDescriptor(value, 'length');
    if (!d || !nonnegative(d.value)) return { state: 'invalid' };
    const length: number = d.value;
    if (length > limit) return { state: 'limit' };
    // JSON arrays must not carry additional keys, accessors or holes.
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1) return { state: 'invalid' };
    const values: unknown[] = [];
    for (let i = 0; i < length; i++) {
      const item = Object.getOwnPropertyDescriptor(value, String(i));
      if (!item || !item.enumerable || !Object.prototype.hasOwnProperty.call(item, 'value')) return { state: 'invalid' };
      if (collect) values.push(item.value);
    }
    return { state: 'present', length, values };
  } catch { return { state: 'invalid' }; }
}
export function observedArray(o: unknown, key: string, limit = MAX_ROWS, collect = true):
  { observation: Observation<number>; values?: readonly unknown[]; limit: boolean } {
  const value = own(o, key);
  if (value.state !== 'present') return { observation: value, limit: false };
  const a = inspectArray(value.value, limit, collect);
  if (a.state !== 'present') return { observation: invalid(), limit: a.state === 'limit' };
  return { observation: present(a.length), values: a.values, limit: false };
}
export function valueOf<T>(o: Observation<T>): T | undefined { return o.state === 'present' ? o.value : undefined; }

export function validDate(v: unknown): v is string {
  if (typeof v !== 'string' || v.length !== 10 || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y,m,d] = v.split('-').map(Number);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  return m >= 1 && m <= 12 && d >= 1 && d <= [31,leap?29:28,31,30,31,30,31,31,30,31,30,31][m-1];
}
export function validTimestamp(v: unknown): v is string {
  if (typeof v !== 'string' || v.length > 40) return false;
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/.exec(v);
  if (!m || m[0].length !== v.length || !validDate(m[1])) return false;
  if (+m[2] > 23 || +m[3] > 59 || +m[4] > 59) return false;
  return m[5] === 'Z' || (+m[5].slice(1,3) <= 23 && +m[5].slice(4,6) <= 59);
}
export const nullableTimestamp = (v: unknown): v is string | null => v === null || validTimestamp(v);
export function validText(v: unknown, limit: number): v is string {
  if (typeof v !== 'string' || v.length > limit || !v.trim() || /[\u0000-\u001f\u007f]/.test(v)) return false;
  // Lone UTF-16 surrogates are rejected without coercion.
  for (let i = 0; i < v.length; i++) {
    const x = v.charCodeAt(i);
    if (x >= 0xd800 && x <= 0xdbff) {
      const next = v.charCodeAt(++i);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
    } else if (x >= 0xdc00 && x <= 0xdfff) return false;
  }
  return true;
}
