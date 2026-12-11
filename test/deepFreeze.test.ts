import { describe, expect, test } from 'vitest';
import { deepFreeze, Store } from '../src/main';

describe('deepFreeze', () => {
  test('freezes nested objects and arrays', () => {
    const obj = { user: { name: 'John' }, items: [{ id: 1 }] };

    const result = deepFreeze(obj, undefined);

    expect(result).toBe(obj);
    expect(Object.isFrozen(obj)).toBe(true);
    expect(Object.isFrozen(obj.user)).toBe(true);
    expect(Object.isFrozen(obj.items)).toBe(true);
    expect(Object.isFrozen(obj.items[0])).toBe(true);
  });

  test('freezes an object that has a field named hasOwnProperty', () => {
    const obj = {
      hasOwnProperty: 'server field',
      nested: { value: 1 },
    };

    expect(() => deepFreeze(obj, undefined)).not.toThrowError();

    expect(Object.isFrozen(obj)).toBe(true);
    expect(Object.isFrozen(obj.nested)).toBe(true);
  });

  test('freezes the value of a field named hasOwnProperty', () => {
    const obj = { hasOwnProperty: { value: 1 } };

    deepFreeze(obj, undefined);

    expect(Object.isFrozen(obj.hasOwnProperty)).toBe(true);
  });

  test('freezes an object with a null prototype', () => {
    const obj: Record<string, { value: number }> = Object.create(null);
    const nested = { value: 1 };
    obj.nested = nested;

    expect(() => deepFreeze(obj, undefined)).not.toThrowError();

    expect(Object.isFrozen(obj)).toBe(true);
    expect(Object.isFrozen(nested)).toBe(true);
  });

  test('does not freeze inherited properties', () => {
    const proto = { inherited: { value: 1 } };
    const obj: { own: { value: number } } = Object.create(proto);
    obj.own = { value: 2 };

    deepFreeze(obj, undefined);

    expect(Object.isFrozen(proto.inherited)).toBe(false);
  });

  test('skips ignored values', () => {
    const ignored = { value: 1 };
    const obj = { ignored, kept: { value: 2 } };

    deepFreeze(obj, (value) => value === ignored);

    expect(Object.isFrozen(obj.ignored)).toBe(false);
    expect(Object.isFrozen(obj.kept)).toBe(true);
  });
});

describe('store freeze in development', () => {
  test('setState accepts a state with a field named hasOwnProperty', () => {
    process.env.NODE_ENV = 'development';

    const store = new Store<{
      item: { hasOwnProperty: string; nested: { value: number } } | null;
    }>({
      state: { item: null },
    });

    expect(() => {
      store.setState({
        item: { hasOwnProperty: 'server field', nested: { value: 1 } },
      });
    }).not.toThrowError();

    expect(Object.isFrozen(store.state.item?.nested)).toBe(true);
  });
});
