// Engine/save.js - Local Persistence Module (IndexedDB)

const DB_NAME = 'OmenSRPG_DB';
const STORE_NAME = 'gameState';
const DB_VERSION = 1;

export function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onerror = (event) => reject("Database error: " + event.target.errorCode);
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
        
        request.onsuccess = (event) => resolve(event.target.result);
    });
}

export async function saveGame(gameState) {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(JSON.stringify(gameState), 'current_save');
        
        request.onsuccess = () => resolve(true);
        request.onerror = (event) => reject("Save error: " + event.target.errorCode);
    });
}

export async function loadGame() {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get('current_save');
        
        request.onsuccess = (event) => {
            if (event.target.result) {
                resolve(JSON.parse(event.target.result));
            } else {
                resolve(null);
            }
        };
        request.onerror = (event) => reject("Load error: " + event.target.errorCode);
    });
}
