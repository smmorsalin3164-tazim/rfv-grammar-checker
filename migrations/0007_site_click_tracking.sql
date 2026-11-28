CREATE TABLE IF NOT EXISTS site_clicks (
  id TEXT PRIMARY KEY,
  device_hash TEXT NOT NULL,
  clicked_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_site_clicks_clicked_at ON site_clicks(clicked_at);

CREATE TABLE IF NOT EXISTS site_click_excluded_devices (
  device_hash TEXT PRIMARY KEY,
  added_at INTEGER NOT NULL
);
