export interface Serializable<T> {
  dehydrate(): unknown;
  toJSON(): string;
}

interface Deerializable<T> {
  rehydrate(data: unknown): T;
  rehydrateJson(json: string): T;
}

export function dehydrate<T>(cls: Serializable<T>): unknown {
  return cls.dehydrate();
}

export function dehydrateJson<T>(cls: Serializable<T>): string {
  return cls.toJSON();
}

export function rehydrate<T>(data: unknown, cls: Deerializable<T>): T {
  return cls.rehydrate(data);
}

export function rehydrateJson<T>(json: string, cls: Deerializable<T>): T {
  return cls.rehydrateJson(json);
}
