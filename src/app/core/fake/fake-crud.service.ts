import { Injectable, signal } from '@angular/core';

export interface FakeEntity {
  id: number;
}

const delay = (ms = 300) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const DATE_KEYS = /Em$|dataHora|inicio|fim|prazo|atualizadoEm/i;

function reviveDates(item: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(item)) {
    if (typeof value === 'string' && DATE_KEYS.test(key)) {
      const parsed = new Date(value);
      out[key] = Number.isNaN(parsed.getTime()) ? value : parsed;
    } else {
      out[key] = value;
    }
  }
  return out;
}

@Injectable()
export abstract class FakeCrudService<T extends FakeEntity> {
  protected readonly items = signal<T[]>([]);

  readonly list = this.items.asReadonly();

  private readonly storageKey: string;

  constructor() {
    this.storageKey = `autoinject:${this.constructor.name}`;
  }

  async getAll(): Promise<T[]> {
    await delay();
    return [...this.items()];
  }

  async getById(id: number): Promise<T | undefined> {
    await delay(150);
    return this.items().find((item) => item.id === id);
  }

  async create(payload: Omit<T, 'id'>): Promise<T> {
    await delay();
    const nextId = this.items().reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const created = { ...payload, id: nextId } as T;
    this.items.update((list) => [...list, created]);
    this.persist();
    return created;
  }

  async update(id: number, payload: Partial<T>): Promise<T> {
    await delay();
    let updated!: T;
    this.items.update((list) =>
      list.map((item) => {
        if (item.id === id) {
          updated = { ...item, ...payload, id };
        }
        return item.id === id ? updated : item;
      }),
    );
    if (!updated) {
      throw new Error(`Registro #${id} não encontrado`);
    }
    this.persist();
    return updated;
  }

  async remove(id: number): Promise<void> {
    await delay();
    this.items.update((list) => list.filter((item) => item.id !== id));
    this.persist();
  }

  protected seed(data: T[]): void {
    const stored = this.load();
    if (stored && stored.length > 0) {
      this.items.set(stored as T[]);
      return;
    }
    this.items.set(data);
    this.persist();
  }

  protected reset(): void {
    localStorage.removeItem(this.storageKey);
  }

  private load(): T[] | null {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Record<string, unknown>[];
      return parsed.map((item) => reviveDates(item)) as T[];
    } catch {
      return null;
    }
  }

  private persist(): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.items()));
    } catch {
      // storage full/unavailable — segue apenas em memória
    }
  }
}
