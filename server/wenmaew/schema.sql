-- เวรแมว: the tables behind the boards. No e-mail, phone number or address is in here: a player is a cat with a staff card and the name they typed.
-- Days are counted like WM.day() in js/engine.js (1 = 23 Dec 2026, Bangkok time). A span below 30000 is a night, 30000 + n is week n (Monday to Sunday).

CREATE TABLE IF NOT EXISTS players (
  id     INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  pub    CHAR(7) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,     -- shown in links
  nick   SMALLINT UNSIGNED NOT NULL,                                        -- nick and tail were the made-up name of the first days. Not used any more, always 0
  tail   SMALLINT UNSIGNED NOT NULL,
  name   VARCHAR(48) NOT NULL DEFAULT '',                                   -- typed. '' keeps the card off every board until there is one
  org    VARCHAR(12) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT '', -- the same goes for the place
  yr     TINYINT UNSIGNED NOT NULL DEFAULT 0,
  look   VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT '',
  spec   VARCHAR(8) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT '',
  fish   INT UNSIGNED NOT NULL DEFAULT 0,
  streak SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  night  SMALLINT UNSIGNED NOT NULL DEFAULT 0,                              -- the last night on duty
  pals   SMALLINT UNSIGNED NOT NULL DEFAULT 0,                              -- friends who came along
  ref    INT UNSIGNED NULL,                                                 -- who brought this one, until the reward is paid
  hidden TINYINT UNSIGNED NOT NULL DEFAULT 0,                               -- 1 takes a player off every board
  born   INT UNSIGNED NOT NULL,
  seen   INT UNSIGNED NOT NULL,
  KEY org (org), KEY seen (seen)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS phones (                                         -- one player can carry the card on a few phones
  tok BINARY(32) NOT NULL PRIMARY KEY,                                      -- sha256 of the key the phone holds
  p   INT UNSIGNED NOT NULL,
  at  INT UNSIGNED NOT NULL,
  KEY p (p)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS scores (
  g     VARCHAR(6) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  span  SMALLINT UNSIGNED NOT NULL,
  p     INT UNSIGNED NOT NULL,
  score INT UNSIGNED NOT NULL,                                              -- what the board sorts by
  a     SMALLINT UNSIGNED NOT NULL DEFAULT 0,                               -- right answers or points
  b     SMALLINT UNSIGNED NOT NULL DEFAULT 0,                               -- out of how many
  t     MEDIUMINT UNSIGNED NOT NULL DEFAULT 0,                              -- tenths of a second
  at    INT UNSIGNED NOT NULL,
  tape  VARCHAR(600) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT '', -- when each point came, so that a friend can race this run
  PRIMARY KEY (g, span, p), KEY top (g, span, score, at), KEY mine (p, span)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hands (                                          -- handwriting: pen strokes, only of words the cat could read
  id    INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  p     INT UNSIGNED NOT NULL,
  night SMALLINT UNSIGNED NOT NULL,
  word  CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  ink   VARCHAR(1400) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  t     SMALLINT UNSIGNED NOT NULL,
  seen  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  got   SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  bad   TINYINT UNSIGNED NOT NULL DEFAULT 0,                                -- three reports hide it
  at    INT UNSIGNED NOT NULL,
  UNIQUE KEY one (p, night, word), KEY night (night)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS guesses (
  h INT UNSIGNED NOT NULL, p INT UNSIGNED NOT NULL, ok TINYINT UNSIGNED NOT NULL, night SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (h, p), KEY p (p, night)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS flags (h INT UNSIGNED NOT NULL, p INT UNSIGNED NOT NULL, PRIMARY KEY (h, p), KEY p (p)) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tells (o INT UNSIGNED NOT NULL, p INT UNSIGNED NOT NULL, PRIMARY KEY (o, p), KEY p (p)) ENGINE=InnoDB; -- typed names that were reported: o = whose, p = by whom. Three take the name down

CREATE TABLE IF NOT EXISTS replies (                                       -- answers to a challenge: p tried to beat what o did on that night
  g     VARCHAR(6) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  night SMALLINT UNSIGNED NOT NULL,
  o     INT UNSIGNED NOT NULL,
  p     INT UNSIGNED NOT NULL,
  score INT UNSIGNED NOT NULL, a SMALLINT UNSIGNED NOT NULL, b SMALLINT UNSIGNED NOT NULL, t MEDIUMINT UNSIGNED NOT NULL,
  at    INT UNSIGNED NOT NULL,
  told  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (g, night, o, p), KEY o (o, told), KEY p (p, at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS gangs (
  id   INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  code CHAR(5) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
  nick SMALLINT UNSIGNED NOT NULL,                                          -- position in WM.GANGS
  p    INT UNSIGNED NOT NULL,
  at   INT UNSIGNED NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS crew (gang INT UNSIGNED NOT NULL, p INT UNSIGNED NOT NULL, at INT UNSIGNED NOT NULL, PRIMARY KEY (gang, p), KEY p (p)) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS moves (code CHAR(12) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY, p INT UNSIGNED NOT NULL, till INT UNSIGNED NOT NULL) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS limits (k BINARY(16) NOT NULL, slot INT UNSIGNED NOT NULL, n SMALLINT UNSIGNED NOT NULL, PRIMARY KEY (k, slot), KEY slot (slot)) ENGINE=InnoDB;
