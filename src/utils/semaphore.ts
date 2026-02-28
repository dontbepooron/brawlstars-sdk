/**
 * Lightweight FIFO semaphore used to cap in-flight requests.
 */
export class Semaphore {
  private readonly queue: Array<() => void> = [];
  private inUse = 0;

  public constructor(private readonly capacity: number) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Semaphore capacity must be a positive integer.");
    }
  }

  /**
   * Acquire one slot and return a release function.
   */
  public async acquire(): Promise<() => void> {
    if (this.inUse < this.capacity) {
      this.inUse += 1;
      return () => {
        this.release();
      };
    }

    await new Promise<void>((resolve) => {
      this.queue.push(resolve);
    });

    this.inUse += 1;

    return () => {
      this.release();
    };
  }

  private release(): void {
    this.inUse = Math.max(0, this.inUse - 1);

    const next = this.queue.shift();
    if (next) {
      next();
    }
  }
}
