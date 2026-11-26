const {
  createCart,
  addItem,
  removeItem,
  countItems,
} = require('../src/cart');

const book = { id: 'b1', title: 'Книга', price: 500, quantity: 1, category: 'books' };
const phone = { id: 'e1', title: 'Телефон', price: 30000, quantity: 1, category: 'electronics' };

describe('createCart', () => {
  test('возвращает пустой массив', () => {
    expect(createCart()).toEqual([]);
  });

  test('каждый вызов возвращает новый массив', () => {
    expect(createCart()).not.toBe(createCart());
  });
});

describe('addItem', () => {
  test('добавляет новый товар в пустую корзину и сохраняет все поля', () => {
    const cart = addItem(createCart(), book);

    expect(cart).toHaveLength(1);
    expect(cart[0]).toEqual({
      id: 'b1',
      title: 'Книга',
      price: 500,
      quantity: 1,
      category: 'books',
    });
  });

  test('не мутирует исходную корзину', () => {
    const original = createCart();
    addItem(original, book);
    expect(original).toEqual([]);
  });

  test('увеличивает quantity, если товар с тем же id уже есть', () => {
    let cart = createCart();
    cart = addItem(cart, { ...book, quantity: 2 });
    cart = addItem(cart, { ...book, quantity: 3 });

    expect(cart).toHaveLength(1);
    expect(cart[0].id).toBe('b1');
    expect(cart[0].quantity).toBe(5);
  });
});

describe('removeItem', () => {
  test('удаляет товар по id, остаётся только нужный', () => {
    const cart = [book, phone];

    const result = removeItem(cart, 'b1');

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(phone);
  });
});

describe('countItems', () => {
  test('считает общее количество единиц, а не количество позиций', () => {
    const cart = [
      { ...book, quantity: 2 },
      { ...phone, quantity: 3 },
    ];
    expect(countItems(cart)).toBe(5);
  });

  test('возвращает 0 для пустой корзины', () => {
    expect(countItems(createCart())).toBe(0);
  });
});
