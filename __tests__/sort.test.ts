import { sortItems } from '../src/logic/sort';
import { PantryItem } from '../src/types';
import { RULES } from '../src/config/student';

const today = new Date(2026, 11, 2); // 2 Dec 2026

function item(id: string, name: string, expiry: string): PantryItem {
  return { id, name, expiry, createdAt: '2026-12-01T00:00:00.000Z' };
}

const items: PantryItem[] = [
  item('1', 'Yogurt', '2026-12-05'), // 3 days
  item('2', 'apples', '2026-12-05'), // 3 days, same days as Yogurt -> tie
  item('3', 'Milk', '2026-12-01'), // -1 day
  item('4', 'Bread', '2026-12-10'), // 8 days
  item('5', 'Milk', '2026-12-04'), // 2 days, same name as id 3 -> tie
  item('6', 'Cheese', '2026-12-02'), // 0 days
];

const ids = (list: PantryItem[]) => list.map((i) => i.id);

describe('sort by expiry date', () => {
  test('fewest days left first, same days left -> A-Z (case-insensitive)', () => {
    // Milk(-1), Cheese(0), Milk(2), apples(3) before Yogurt(3) by name, Bread(8)
    expect(ids(sortItems(items, 'expiry', today))).toEqual(['3', '6', '5', '2', '1', '4']);
  });

  test('tie-break alone: equal days are ordered by name', () => {
    const tie = [item('a', 'Zucchini', '2026-12-05'), item('b', 'Eggs', '2026-12-05'), item('c', 'butter', '2026-12-05')];
    expect(ids(sortItems(tie, 'expiry', today))).toEqual(['c', 'b', 'a']);
  });
});

describe('sort by name', () => {
  test('A-Z, same name -> fewest days left first', () => {
    // apples, Bread, Cheese, Milk(-1) before Milk(2), Yogurt
    expect(ids(sortItems(items, 'name', today))).toEqual(['2', '4', '6', '3', '5', '1']);
  });

  test('tie-break alone: equal names are ordered by days left', () => {
    const tie = [item('a', 'Milk', '2026-12-20'), item('b', 'milk', '2026-11-28'), item('c', 'Milk', '2026-12-03')];
    expect(ids(sortItems(tie, 'name', today))).toEqual(['b', 'c', 'a']);
  });
});

test(`my rule B (${RULES.sortOrder}) is the one the list uses and keeps the input untouched`, () => {
  const copy = [...items];
  const sorted = sortItems(items, RULES.sortOrder, today);
  expect(items).toEqual(copy); // not mutated
  expect(sorted).toHaveLength(items.length);
  expect(['expiry', 'name']).toContain(RULES.sortOrder);
});

test('empty list stays empty', () => {
  expect(sortItems([], RULES.sortOrder, today)).toEqual([]);
});
