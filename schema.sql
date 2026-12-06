-- AITH Speaking Club assistant — D1 schema
CREATE TABLE IF NOT EXISTS meetings (
  id          TEXT PRIMARY KEY,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  date        TEXT NOT NULL,           -- meeting date, YYYY-MM-DD
  topic       TEXT NOT NULL,
  host        TEXT,
  agenda      TEXT,
  speakers    TEXT NOT NULL,           -- JSON: ["Anna", "Said", ...]
  transcript  TEXT NOT NULL,           -- JSON: [{speaker, text, start}]  (private)
  report      TEXT NOT NULL,           -- JSON: public report
  feedback    TEXT,                    -- JSON: per-speaker feedback   (private)
  recording_url TEXT                   -- link to the meeting video
);
-- Added after v0. On an existing database run:
-- ALTER TABLE meetings ADD COLUMN recording_url TEXT;

CREATE INDEX IF NOT EXISTS meetings_date ON meetings(date DESC);
