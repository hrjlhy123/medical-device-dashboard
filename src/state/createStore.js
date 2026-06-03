export function createStore(initialState, onChange = () => {}) {
  const listeners = new Set();
  let proxy;

  proxy = new Proxy(initialState, {
    set(target, key, value) {
      const oldValue = target[key];

      if (Object.is(oldValue, value)) {
        return true;
      }

      target[key] = value;

      const change = {
        key,
        value,
        oldValue,
        state: proxy,
      };

      onChange(change);
      listeners.forEach((listener) => listener(change));

      return true;
    },
  });

  return {
    state: proxy,
    subscribe(listener) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };
}
