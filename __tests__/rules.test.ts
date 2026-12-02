import { deriveRules } from '../src/logic/rules';
import { RULES, STUDENT_ID } from '../src/config/student';

test('example ID from the exam sheet: 202312345 -> 2 days, by expiry, storage location', () => {
  expect(deriveRules('202312345')).toEqual({ soonThreshold: 2, sortOrder: 'expiry', extraField: 'storage' });
});

test.each([
  ['10', 2], ['11', 3], ['12', 4], ['13', 5], ['14', 6],
  ['15', 2], ['16', 3], ['17', 4], ['18', 5], ['19', 6],
])('last digit of %s -> threshold %i', (id, threshold) => {
  expect(deriveRules(id).soonThreshold).toBe(threshold);
});

test('second-to-last digit: even -> by expiry, odd -> by name', () => {
  expect(deriveRules('205').sortOrder).toBe('expiry');
  expect(deriveRules('215').sortOrder).toBe('name');
});

test('digit sum mod 3: 0 -> price, 1 -> storage, 2 -> quantity', () => {
  expect(deriveRules('12').extraField).toBe('price'); // 3 % 3 = 0
  expect(deriveRules('13').extraField).toBe('storage'); // 4 % 3 = 1
  expect(deriveRules('14').extraField).toBe('quantity'); // 5 % 3 = 2
});

test('my ID 202400005 -> 2 days, by expiry date, storage location', () => {
  expect(STUDENT_ID).toBe('202400005');
  expect(RULES).toEqual({ soonThreshold: 2, sortOrder: 'expiry', extraField: 'storage' });
});

test('my configured rules match my student ID (unless overridden)', () => {
  expect(RULES).toMatchObject(deriveRules(STUDENT_ID));
});
