import { FakeCrudService, FakeEntity } from './fake-crud.service';

interface Item extends FakeEntity {
  nome: string;
}

class TestService extends FakeCrudService<Item> {
  constructor() {
    super();
    this.seed([
      { id: 1, nome: 'A' },
      { id: 2, nome: 'B' },
    ]);
  }
}

const store = new Map<string, string>();

const localStorageMock: Storage = {
  getItem: (k: string) => (store.has(k) ? (store.get(k) as string) : null),
  setItem: (k: string, v: string) => {
    store.set(k, String(v));
  },
  removeItem: (k: string) => {
    store.delete(k);
  },
  clear: () => {
    store.clear();
  },
  key: (i: number) => Array.from(store.keys())[i] ?? null,
  get length() {
    return store.size;
  },
};

describe('FakeCrudService', () => {
  let service: TestService;

  beforeEach(() => {
    store.clear();
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
      configurable: true,
    });
    service = new TestService();
  });

  afterEach(() => {
    store.clear();
  });

  it('should seed initial data', async () => {
    const items = await service.getAll();
    expect(items.length).toBe(2);
  });

  it('should create with next id', async () => {
    const created = await service.create({ nome: 'C' });
    expect(created.id).toBe(3);
    expect((await service.getAll()).length).toBe(3);
  });

  it('should update existing item', async () => {
    const updated = await service.update(1, { nome: 'A2' });
    expect(updated.nome).toBe('A2');
    expect((await service.getById(1))?.nome).toBe('A2');
  });

  it('should throw when updating missing id', async () => {
    let threw = false;
    try {
      await service.update(999, { nome: 'X' });
    } catch {
      threw = true;
    }
    expect(threw).toBe(true);
  });

  it('should remove item', async () => {
    await service.remove(1);
    expect(await service.getById(1)).toBeUndefined();
    expect((await service.getAll()).length).toBe(1);
  });

  it('should persist to localStorage', async () => {
    await service.create({ nome: 'Persistido' });
    const raw = localStorage.getItem(`autoinject:${TestService.name}`);
    expect(raw).toBeTruthy();
    expect(raw).toContain('Persistido');
  });
});
