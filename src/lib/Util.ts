export type NonFunctionPropertyNames<T> = {
  [K in keyof T]: T[K] extends Function ? never : K;
}[keyof T];

export function setProperty<T, K extends keyof T>(obj: T, key: K, value: T[K]) {
  obj[key] = value;
}

export function setVariableProperty<T, K extends keyof T>(obj: T, key: K, value: Exclude<T[K], Function>) {
  obj[key] = value;
}

// --- JSON stringify replacer for Maps
export function mapReplacer(key: string, value: any) {
  if (value instanceof Map) {
    return {
      __type: "Map",
      entries: Array.from(value.entries()), // convert Map to array
    };
  }
  return value;
}

// --- JSON parse reviver for Maps
export function mapReviver(key: string, value: any) {
  if (value?.__type === "Map" && Array.isArray(value.entries)) {
    return new Map(value.entries);
  }
  return value;
}
