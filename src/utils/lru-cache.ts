interface CacheEntry<TValue> {
  value: TValue;
  expiresAt: number;
}

/**
 * Small LRU cache with per-entry TTL.
 */
export class LruTtlCache<TKey, TValue> {
  private readonly entries = new Map<TKey, CacheEntry<TValue>>();

  public constructor(private readonly maxSize: number) {
    if (!Number.isInteger(maxSize) || maxSize <= 0) {
      throw new Error("Cache maxSize must be a positive integer.");
    }
  }

  /**
   * Read an entry and refresh LRU order.
   */
  public get(key: TKey, nowMs: number = Date.now()): TValue | undefined {
    const entry = this.entries.get(key);
    if (!entry) {
      return undefined;
    }

    if (entry.expiresAt <= nowMs) {
      this.entries.delete(key);
      return undefined;
    }

    this.entries.delete(key);
    this.entries.set(key, entry);

    return entry.value;
  }

  /**
   * Store an entry with a dedicated TTL.
   */
  public set(key: TKey, value: TValue, ttlMs: number, nowMs: number = Date.now()): void {
    if (ttlMs <= 0) {
      return;
    }

    if (this.entries.has(key)) {
      this.entries.delete(key);
    }

    this.entries.set(key, {
      value,
      expiresAt: nowMs + ttlMs,
    });

    this.evictOverflow();
  }

  /**
   * Delete a single cache entry.
   */
  public delete(key: TKey): boolean {
    return this.entries.delete(key);
  }

  /**
   * Delete entries that match a predicate.
   */
  public deleteWhere(predicate: (key: TKey, value: TValue) => boolean): number {
    let removed = 0;

    for (const [key, entry] of this.entries.entries()) {
      if (predicate(key, entry.value)) {
        this.entries.delete(key);
        removed += 1;
      }
    }

    return removed;
  }

  /**
   * Current cache size.
   */
  public size(): number {
    return this.entries.size;
  }

  /**
   * Clear all cached entries.
   */
  public clear(): void {
    this.entries.clear();
  }

  private evictOverflow(): void {
    while (this.entries.size > this.maxSize) {
      const iteratorResult = this.entries.keys().next();
      if (iteratorResult.done) {
        break;
      }

      this.entries.delete(iteratorResult.value);
    }
  }
}
