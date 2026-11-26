const {
  getQuantityDiscount,
  getCategoryDiscount,
  getTotal,
} = require('../src/pricing');

const make = (overrides) => ({
  id: 'x',
  title: 'Товар',
  price: 100,
  quantity: 1,
  category: 'clothing',
  ...overrides,
});

describe('getQuantityDiscount', () => {
  // price = 100, поэтому lineTotal = 100 * quantity
  test.each([
    [1, 0],
    [2, 0], // граница: ещё без скидки
  ])('quantity = %i → скидки нет', (quantity, expected) => {
    expect(getQuantityDiscount(make({ quantity }))).toBe(expected);
  });

  test('quantity = 3 → 5% (нижняя граница)', () => {
    expect(getQuantityDiscount(make({ quantity: 3 }))).toBeCloseTo(15); // 300 * 5%
  });

  test('quantity = 4 → всё ещё 5%', () => {
    expect(getQuantityDiscount(make({ quantity: 4 }))).toBeCloseTo(20); // 400 * 5%
  });

  test('quantity = 5 → 10% (нижняя граница)', () => {
    expect(getQuantityDiscount(make({ quantity: 5 }))).toBeCloseTo(50); // 500 * 10%
  });

  test('quantity = 9 → всё ещё 10%', () => {
    expect(getQuantityDiscount(make({ quantity: 9 }))).toBeCloseTo(90); // 900 * 10%
  });

  test('quantity = 10 → 15% (нижняя граница)', () => {
    expect(getQuantityDiscount(make({ quantity: 10 }))).toBeCloseTo(150); // 1000 * 15%
  });

  test('quantity = 100 → остаётся 15%', () => {
    expect(getQuantityDiscount(make({ quantity: 100 }))).toBeCloseTo(1500); // 10000 * 15%
  });
});

describe('getCategoryDiscount', () => {
  test('5% на книги и 7% на электронику при подытоге ≥ 10000 (подытог — по всей корзине)', () => {
    const cart = [
      make({ id: 'b', category: 'books', price: 1000, quantity: 1 }),       // 1000
      make({ id: 'e', category: 'electronics', price: 8000, quantity: 1 }), // 8000 (< 10000 сам по себе)
      make({ id: 'c', category: 'clothing', price: 1500, quantity: 1 }),    // 1500 → подытог 10500
    ];

    // 1000 * 5% + 8000 * 7% = 50 + 560
    expect(getCategoryDiscount(cart)).toBeCloseTo(610);
  });

  test('ровно 10000 — граница включена, скидка на электронику есть', () => {
    const cart = [make({ category: 'electronics', price: 10000, quantity: 1 })];
    expect(getCategoryDiscount(cart)).toBeCloseTo(700);
  });

  test('подытог ниже 10000 — скидки на электронику нет, на книги есть', () => {
    const cart = [
      make({ id: 'b', category: 'books', price: 1000, quantity: 1 }),
      make({ id: 'e', category: 'electronics', price: 8000, quantity: 1 }), // подытог 9000
    ];
    expect(getCategoryDiscount(cart)).toBeCloseTo(50); // только 5% от книг
  });
});

describe('getTotal', () => {
  test('обычная корзина: итог = подытог − сумма всех скидок', () => {
    const cart = [
      make({ id: 'b', category: 'books', price: 500, quantity: 5 }),        // 2500
      make({ id: 'e', category: 'electronics', price: 7500, quantity: 1 }), // 7500
      make({ id: 'c', category: 'clothing', price: 100, quantity: 4 }),     // 400
    ];
    // подытог = 2500 + 7500 + 400 = 10400, всего единиц = 10
    // скидки за количество: книги 5 шт → 10% от 2500 = 250; одежда 4 шт → 5% от 400 = 20
    // скидки по категориям: книги 5% от 2500 = 125; электроника 7% от 7500 = 525 (подытог ≥ 10000)
    // скидка за объём корзины: 10 шт → 3% от 10400 = 312
    // итог = 10400 − (250 + 20) − (125 + 525) − 312 = 9168
    expect(getTotal(cart)).toBe(9168);
  });

  test('итог не уходит в минус, если скидки превышают подытог', () => {
    const cart = [
      make({ id: 'b', category: 'books', price: 1000, quantity: 10 }), // 10000
      // позиция с отрицательной ценой (например, «купон») уменьшает подытог до 100
      make({ id: 'coupon', category: 'other', price: -9900, quantity: 1 }),
    ];
    // подытог = 100; скидки: 1500 (кол-во) + 500 (книги) + 300 (объём, 11 шт) = 2300 > 100
    expect(getTotal(cart)).toBe(0);
  });
});
