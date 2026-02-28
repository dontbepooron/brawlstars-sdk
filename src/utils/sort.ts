/**
 * Return a sorted copy of an array without mutating the source.
 */
export function sortByNumber<T>(
  items: readonly T[],
  selector: (item: T) => number,
): T[] {
  return [...items].sort((left, right) => selector(left) - selector(right));
}
