/**
 * Micro-task & Macro-task Concurrency Limiter and Scheduler
 */
export class TaskScheduler {
  #concurrency; // أقصى عدد للمهام التي تعمل بالتوازي
  #running = 0; // عدد المهام الشغالة حالياً
  #queue = [];   // الطابور اللي بتستنى فيه المهام

  constructor(concurrency = 3) {
    this.#concurrency = concurrency;
  }

  /**
   * Add an async task with optional priority.
   * @param {Function} taskFn - Returns a Promise
   * @param {Object} options - { priority?: number }
   * @returns {Promise<any>}
   */

  add(taskFn, { priority = 0 } = {}) {
    return new Promise((resolve, reject) => {
      this.#queue.push({
        taskFn,
        priority,
        resolve,
        reject
      });

      // Sort queue by priority descending (higher number = runs first)
      this.#queue.sort((a, b) => b.priority - a.priority);

      this.#next();
    });
  }

  #next() {
    if (this.#running >= this.#concurrency || this.#queue.length === 0) {
      return;
    }

    const { taskFn, resolve, reject } = this.#queue.shift();
    this.#running++;


    // Enqueue job via microtask engine boundary
    queueMicrotask(async () => {
      try {
        const result = await taskFn();
        resolve(result);
      } catch (error) {
        reject(error);
      } finally {
        this.#running--;
        this.#next();
      }
    });
  }

  get pendingCount() {
    return this.#queue.length;
  }

  get runningCount() {
    return this.#running;
  }
}
