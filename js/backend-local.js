// Stores a list in this browser only. Used by the preview link, so visitors never touch the real list.
const KEY = 'grocery.preview';
const EMPTY = { items: [], learned: {} };

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

function write(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage is full or blocked */ }
}

export function createLocalBackend(sampleItems = []) {
  let state = read();
  if (!state) {
    state = { ...EMPTY, items: sampleItems };
    write(state);
  }
  let callbacks = null;
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel(KEY) : null;

  const publish = () => {
    if (!callbacks) return;
    callbacks.onItems(state.items.map((item) => ({ ...item })));
    callbacks.onLearned({ ...state.learned });
    callbacks.onStatus('synced');
  };

  const commit = (change) => {
    state = read() || state;
    change(state);
    write(state);
    publish();
    channel?.postMessage('changed');
    return Promise.resolve();
  };

  if (channel) {
    channel.onmessage = () => {
      state = read() || state;
      publish();
    };
  }

  return {
    demo: true,
    subscribe(handlers) {
      callbacks = handlers;
      publish();
      return () => { callbacks = null; };
    },
    add: (item) => commit((s) => { s.items.push(item); }),
    update: (id, patch) => commit((s) => {
      const item = s.items.find((x) => x.id === id);
      if (item) Object.assign(item, patch);
    }),
    remove: (ids) => commit((s) => { s.items = s.items.filter((x) => !ids.includes(x.id)); }),
    restore: (items) => commit((s) => { s.items.push(...items); }),
    setLearned: (key, category) => commit((s) => { s.learned[key] = category; }),
  };
}
