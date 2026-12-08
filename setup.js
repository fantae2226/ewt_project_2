// Creates all tables and seeds test accounts + starting equipment.
// Run with: npm run setup

const sqlite3 = require('sqlite3').verbose();
const sqlite = require("sqlite");
const bcrypt = require("bcrypt");

async function setup()
{
  const db = await sqlite.open({
    filename: 'loans.db',
    driver: sqlite3.Database
  });

  // Drop in reverse order: loan_requests points at equipment, so it goes first
  await db.exec("DROP TABLE IF EXISTS loan_requests");
  await db.exec("DROP TABLE IF EXISTS equipment");
  await db.exec("DROP TABLE IF EXISTS users");
  await db.exec("DROP TABLE IF EXISTS settings");

  await db.exec(`
    CREATE TABLE equipment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT
    )
  `);

  await db.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('coordinator', 'depot'))
    )
  `);

  await db.exec(`
    CREATE TABLE loan_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_code TEXT UNIQUE NOT NULL,
      equipment_id INTEGER NOT NULL REFERENCES equipment(id),
      requester_name TEXT NOT NULL,
      requester_email TEXT NOT NULL,
      department TEXT NOT NULL,
      purpose TEXT NOT NULL,
      needed_from TEXT NOT NULL,
      needed_until TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'denied', 'picked_up', 'returned')),
      decision_reason TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      decided_at TEXT,
      picked_up_at TEXT,
      returned_at TEXT
    )
  `);

  await db.exec(`
    CREATE TABLE settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      api_enabled INTEGER NOT NULL DEFAULT 1
    )
  `);
  await db.run("INSERT INTO settings (id, api_enabled) VALUES (1, 1)");

  // Test accounts (both use password123)
  const hash = await bcrypt.hash("password123", 10);
  await db.run("INSERT INTO users (email, password, role) VALUES (?, ?, ?)",
               ["coordinator@test.com", hash, "coordinator"]);
  await db.run("INSERT INTO users (email, password, role) VALUES (?, ?, ?)",
               ["depot@test.com", hash, "depot"]);

  // Starting equipment, taken from the items in the tracker spreadsheet
  const equipment = [
    ["HDMI Projector", "AV", "Portable projector with HDMI input"],
    ["Wireless Mic (Pair)", "Audio", "Two handheld wireless microphones"],
    ["Portable PA Speaker", "Audio", "Battery-powered speaker with mic input"],
    ["Tripod + DSLR Camera", "Video", "DSLR camera kit with tripod"],
    ["Zoom Conference Kit", "AV", "Webcam, speakerphone and laptop stand"],
    ["Laptop Cart (10 units)", "Computers", "Charging cart with 10 laptops"],
    ["Whiteboard on Wheels", "Furniture", "Double-sided mobile whiteboard"],
    ["Extension Cords (Set of 4)", "Power", "Four 25 ft extension cords"]
  ];

  for (const item of equipment) {
    await db.run("INSERT INTO equipment (name, category, description) VALUES (?, ?, ?)", item);
  }

  console.log("Database created: loans.db");
  console.log("Coordinator login: coordinator@test.com / password123");
  console.log("Depot login:       depot@test.com / password123");
}

setup();