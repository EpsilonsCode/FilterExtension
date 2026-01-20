import Filter from '@src/lib/model/Filter';
import FilterOptions from '@src/lib/model/FilterOptions';

const DB_NAME = "Smart_Filter";
const DB_VERSION = 1;

const COUNTER_ID = "id_counter";

enum Store {
    FILTERS = "filters",
    OPTIONS = "options",
    MISC = "misc",
    NODES = 'nodes',
}

async function openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            for (const store of Object.values(Store)) {
                if (!db.objectStoreNames.contains(store)) {
                    db.createObjectStore(store, { keyPath: "id" });
                }
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function saveToDatabase<T extends { id: string }>(data: T, storeName: Store): Promise<void> {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.put(data);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

async function getFromDatabase<T>(id: string, storeName: Store): Promise<T | undefined> {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, "readonly");
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => resolve(request.result ?? undefined);
        request.onerror = () => reject(request.error);
    });
}

async function deleteFromDatabase(id: string, storeName: Store): Promise<void> {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);

        request.onsuccess = () => resolve(request.result ?? undefined);
        request.onerror = () => reject(request.error);
    });
}

async function getAllFromDatabase<T>(storeName: Store): Promise<T[]> {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, "readonly");
        const store = transaction.objectStore(storeName);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result ?? undefined);
        request.onerror = () => reject(request.error);
    });
}

export async function saveFilterToDatabase(data: Filter): Promise<void> {
    return saveToDatabase<Filter>(data, Store.FILTERS);
}

export async function getFilterFromDatabase(id: string): Promise<Filter | undefined> {
    return getFromDatabase<Filter>(id, Store.FILTERS);
}

export async function deleteFilterFromDatabase(id: string): Promise<void> {
    return deleteFromDatabase(id, Store.FILTERS);
}

export async function getAllFiltersFromDatabase(): Promise<Filter[]> {
    return getAllFromDatabase<Filter>(Store.FILTERS);
}

export async function getCounterFromDatabase(): Promise<string> {
    const value = await getFromDatabase<{ id: string, count: number }>(COUNTER_ID, Store.MISC);
    if (value === undefined) {
        const counter = {
            id: COUNTER_ID,
            count: 0, // Start with 1 since this is the first access
        };
        await saveToDatabase<{ id: string, count: number }>(counter, Store.MISC);
        return counter.count.toString();
    } else {
        value.count++;
        await saveToDatabase<{ id: string, count: number }>(value, Store.MISC);
        return value.count.toString();
    }
}

// export async function addFilterToDatabase(filterOptions: FilterOptions): Promise<Filter> {
//     const id: string = await getCounterFromDatabase();
//     let newFilter: Filter = new Filter(id, filterOptions);
//     await saveFilterToDatabase(newFilter);
//     return newFilter;
// }

export async function addFilterToDatabase(name: string): Promise<Filter> {
    const id: string = await getCounterFromDatabase();
    let newFilter: Filter = new Filter(id, name);
    await saveFilterToDatabase(newFilter);
    return newFilter;
}

export async function updateFilterInDatabase(updatedFilter: Filter): Promise<void> {
    const filter = await getFilterFromDatabase(updatedFilter.id);
    if (filter !== undefined) {
        await saveFilterToDatabase(updatedFilter);
    }
    else {
        throw new Error("Filter not present in database");
    }

}

export async function updateFilterOptionsInDatabase(id: string, filterOptions: FilterOptions): Promise<void> {
    const filter = await getFilterFromDatabase(id);
    if (filter !== undefined) {
        filter.filterOptions = filterOptions;
        await updateFilterInDatabase(filter);
    }
    else {
        throw new Error("Filter not present in database");
    }
}

export function Test() {
    for (const store of Object.values(Store)) {
        console.log(store);
    }
}

