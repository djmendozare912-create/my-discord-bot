const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(
    path.join(__dirname, "clovx.db")
);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

console.log("✅ Connected to SQLite.");

// Load database schema
const schema = require("./schema");

schema(db);

module.exports = db;