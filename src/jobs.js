/**
 * A queue of background jobs. Each job runs a few milliseconds after it is queued, one at a time in
 * the order queued; `drained()` resolves once every queued job has finished.
 */
export function createQueue({ delayMs = 5 } = {}) {
  const jobs = [];
  let tail = Promise.resolve();
  let nextId = 1;

  function add(name, work) {
    const job = { id: nextId++, name, status: 'queued', result: undefined, error: undefined };
    jobs.push(job);
    tail = tail.then(async () => {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      job.status = 'running';
      try {
        job.result = await work();
        job.status = 'done';
      } catch (error) {
        job.error = error.message;
        job.status = 'failed';
      }
    });
    return job;
  }

  return {
    add,
    get: (id) => jobs.find((j) => j.id === id),
    list: () => [...jobs],
    drained: () => tail,
  };
}

/** Restocks a product: adds `quantity` to its stock. */
export function restock(product, quantity) {
  if (!Number.isInteger(quantity) || quantity <= 0) throw new Error('quantity must be a positive whole number');
  product.stock += quantity;
  return product.stock;
}

/** A shipping label's text for an order. */
export function label(order) {
  if (!order.address) throw new Error(`order ${order.id} has no address`);
  return `${order.id}\n${order.address.name}\n${order.address.lines.join('\n')}`;
}
