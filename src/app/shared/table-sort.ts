export type SortOrder = 1 | -1;

export function compareSortValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  const as = String(a);
  const bs = String(b);
  const an = Number(as);
  const bn = Number(bs);
  if (!Number.isNaN(an) && !Number.isNaN(bn) && as.trim() !== '' && bs.trim() !== '') {
    return an - bn;
  }
  return as.localeCompare(bs, 'pt-BR', { sensitivity: 'base', numeric: true });
}

export function nextSortOrder(currentField: string | null, currentOrder: SortOrder, field: string): SortOrder {
  if (currentField !== field) return 1;
  return currentOrder === 1 ? -1 : 1;
}

export function ariaSortValue(currentField: string | null, currentOrder: SortOrder, field: string): 'ascending' | 'descending' | null {
  if (currentField !== field) return null;
  return currentOrder === 1 ? 'ascending' : 'descending';
}

export function sortIconClass(currentField: string | null, currentOrder: SortOrder, field: string): string {
  if (currentField !== field) return 'pi pi-sort';
  return currentOrder === 1 ? 'pi pi-sort-up' : 'pi pi-sort-down';
}
