const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function initDb() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS holdings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            symbol TEXT NOT NULL,
            name TEXT,
            buyDate TEXT NOT NULL,
            buyPrice REAL NOT NULL,
            quantity INTEGER NOT NULL
        )
    `);

    await db.exec(`
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            symbol TEXT,
            name TEXT,
            type TEXT,
            quantity INTEGER,
            price REAL,
            date TEXT,
            total REAL,
            gain REAL
        )
    `);

    try {
        await db.exec('ALTER TABLE holdings ADD COLUMN name TEXT');
    } catch (e) {
        // Column likely already exists
    }

    return db;
}

module.exports = initDb;
