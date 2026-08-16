import { EventEmitter, TaskScheduler } from '../index.js';

console.log('=== 1. Event Bus with AbortSignal Demo ===');
const bus = new EventEmitter();
const controller = new AbortController();


const onOrderPlaced = (data) => {
  console.log(`[Notification Service] Order #${data.id} placed for $${data.total}`);
};

bus.on('order:created', onOrderPlaced, { signal: controller.signal });

bus.emit('order:created', { id: 101, total: 250 });

// Abort subscription automatically without calling bus.off()
controller.abort();
console.log('Signal aborted! Emitting second event:');
bus.emit('order:created', { id: 102, total: 500 }); // Will NOT execute listener

console.log('\n=== 2. Concurrency-Controlled Micro-task Scheduler Demo ===');
const scheduler = new TaskScheduler(2); // Max 2 parallel requests

const fakeFetch = (id, delay) => () => new Promise((resolve) => {
  console.log(`[Start] Task ${id}`);
  setTimeout(() => {
    console.log(`[Done] Task ${id}`);
    resolve(`Data for ${id}`);
  }, delay);
});

// Adding 5 tasks with varying priorities
scheduler.add(fakeFetch('Low-Priority 1', 1000), { priority: 1 });
scheduler.add(fakeFetch('Low-Priority 2', 800), { priority: 1 });
scheduler.add(fakeFetch('CRITICAL TASK', 500), { priority: 10 }); // Priority 10 jumps ahead in queue
scheduler.add(fakeFetch('Normal 1', 600), { priority: 5 });
scheduler.add(fakeFetch('Normal 2', 400), { priority: 5 });
