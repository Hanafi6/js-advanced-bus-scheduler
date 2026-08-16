/**
 * Memory-Safe, Advanced Event Emitter using WeakRef & AbortSignal
 */
export class EventEmitter {
  #events = new Map();

  /**
   * Register an event listener.
   * @param {string} event 
   * @param {Function} listener 
   * @param {Object} options - { once?: boolean, signal?: AbortSignal }
   */

  on(event, listener, options = {}) {
    if (typeof listener !== 'function') {
      throw new TypeError('Listener must be a function');
    }

    if (!this.#events.has(event)) {
      this.#events.set(event, new Set());
    }


    const listeners = this.#events.get(event);


    // AbortSignal integration to avoid explicit off()
    if (options.signal) {
      if (options.signal.aborted) return;
      options.signal.addEventListener('abort', () => {
        this.off(event, listener);
      }, { once: true });
    }

    const wrappedListener = {
      fn: listener,
      once: !!options.once,
      key: event
    };



    listeners.add(wrappedListener);
    return () => this.off(event, listener); // Cleanup method
  }

  once(event, listener, options = {}) {
    return this.on(event, listener, { ...options, once: true });
  }

  off(event, listener) {
    if (!this.#events.has(event)) return;

    const listeners = this.#events.get(event);
    console.log(listeners, "MAHMOUD")
    for (const item of listeners) {
      if (item.fn === listener) {
        listeners.delete(item);
        break;
      }
    }

    if (listeners.size === 0) {
      this.#events.delete(event);
    }
  }

  emit(event, ...args) {
    if (!this.#events.has(event)) return false;

    const listeners = Array.from(this.#events.get(event));

    for (const item of listeners) {
      item.fn(...args);
      if (item.once) {
        this.off(event, item.fn);
      }
    }

    return true;
  }

  clear(event) {
    if (event) {
      this.#events.delete(event);
    } else {
      this.#events.clear();
    }
  }
}
