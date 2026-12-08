// Creates all tables and seeds test accounts + starting equipment.
// Run with: npm run setup

const sqlite3 = require('sqlite3').verbose();
const sqlite = require("sqlite");
const bcrypt = require("bcrypt");
const { randomUUID } = require("crypto");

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

  // Sample requests based on rows from the tracker spreadsheet, so every section of the
  // app has something to show right after setup. Dates are relative to today
  // (e.g. "-3 days"), so the overdue and upcoming loans stay correct whenever this runs.
  // [equipment_id, name, email, department, purpose, needed_from, needed_until,
  //  status, decision_reason, created_at, decided_at, picked_up_at, returned_at]
  const samples = [
    [4, "Marcus Chen", "marcus.chen@example.com", "Media Studies", "Student film project",
     "-10 days", "-3 days", "picked_up", null, "-12 days", "-11 days", "-10 days", null],
    [2, "Katarina Novak", "katarina.novak@example.com", "Business", "Panel discussion",
     "+3 days", "+4 days", "approved", null, "-2 days", "-1 days", null, null],
    [2, "Sofia Lindqvist", "sofia.lindqvist@example.com", "Nursing", "Skills fair",
     "+4 days", "+5 days", "pending", null, "-1 days", null, null, null],
    [1, "Tunde Okafor", "tunde.okafor@example.com", "Business", "Guest lecture",
     "+2 days", "+2 days", "pending", null, "-1 days", null, null, null],
    [6, "Ravi Patel", "ravi.patel@example.com", "Engineering Technology", "New hire onboarding week",
     "+7 days", "+11 days", "denied", "All carts already out that week", "-3 days", "-2 days", null, null],
    [3, "Amara Beaulieu", "amara.beaulieu@example.com", "Student Services", "Club fair",
     "-6 days", "-6 days", "returned", null, "-9 days", "-8 days", "-6 days", "-5 days"]
  ];

  for (const sample of samples) {
    const trackingCode = randomUUID().slice(0, 8).toUpperCase();
    await db.run(
      `INSERT INTO loan_requests
         (tracking_code, equipment_id, requester_name, requester_email, department, purpose,
          needed_from, needed_until, status, decision_reason,
          created_at, decided_at, picked_up_at, returned_at)
       VALUES (?, ?, ?, ?, ?, ?,
               date('now', 'localtime', ?), date('now', 'localtime', ?), ?, ?,
               datetime('now', 'localtime', ?), datetime('now', 'localtime', ?),
               datetime('now', 'localtime', ?), datetime('now', 'localtime', ?))`,
      [trackingCode, ...sample]
    );
    console.log(`Sample request ${trackingCode}: ${sample[1]} (${sample[7]})`);
  }

  console.log("Database created: loans.db");
  console.log("Coordinator login: coordinator@test.com / password123");
  console.log("Depot login:       depot@test.com / password123");
}

setup();