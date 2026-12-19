const express = require("express");
const path = require("path");
const Database = require("better-sqlite3");

const app = express();
const db = new Database("game.db");
const PORT = process.env.PORT || 3000;

db.exec(`
  CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_name TEXT NOT NULL,
    moves INTEGER NOT NULL,
    seconds INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/scores", (req, res) => {
  const rows = db.prepare(`
    SELECT player_name AS name, moves, seconds, created_at
    FROM scores
    ORDER BY moves ASC, seconds ASC
    LIMIT 10
  `).all();
  res.json(rows);
});

app.post("/api/scores", (req, res) => {
  const name = String(req.body.name || "Player").trim().slice(0, 18) || "Player";
  const moves = Number(req.body.moves);
  const seconds = Number(req.body.seconds);
  if (!Number.isInteger(moves) || moves < 1 || !Number.isInteger(seconds) || seconds < 0) {
    return res.status(400).json({ error: "Please send valid score details." });
  }
  db.prepare("INSERT INTO scores (player_name, moves, seconds) VALUES (?, ?, ?)")
    .run(name, moves, seconds);
  res.status(201).json({ message: "Score saved." });
});

app.listen(PORT, () => console.log(`Memory Match running at http://localhost:${PORT}`));
