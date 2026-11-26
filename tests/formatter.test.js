const { formatPrice, pluralizeItems } = require('../src/formatter');

describe('formatPrice', () => {
  test('форматирует число с копейками и пробелом в разряде тысяч', () => {
    expect(formatPrice(1234.5)).toBe('1 234,50 ₽');
  });

  test('добавляет нулевые копейки у целого числа', () => {
    expect(formatPrice(100)).toBe('100,00 ₽');
  });

  test('бросает ошибку, если передана строка', () => {
    expect(() => formatPrice('100')).toThrow('Amount must be a number');
  });

  test('бросает ошибку для NaN', () => {
    expect(() => formatPrice(NaN)).toThrow('Amount must be a number');
  });
});

describe('pluralizeItems', () => {
  test.each([
    [1, '1 товар'],
    [3, '3 товара'],
    [11, '11 товаров'],
  ])('склоняет %i → "%s"', (count, expected) => {
    expect(pluralizeItems(count)).toBe(expected);
  });

  // Дополнительные граничные случаи правил склонения
  test.each([
    [0, '0 товаров'],
    [5, '5 товаров'],
    [12, '12 товаров'],
    [21, '21 товар'],
    [22, '22 товара'],
    [111, '111 товаров'],
  ])('дополнительно: %i → "%s"', (count, expected) => {
    expect(pluralizeItems(count)).toBe(expected);
  });
});
