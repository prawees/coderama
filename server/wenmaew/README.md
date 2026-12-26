# The office behind เวรแมว

One PHP file (`public/arcade/api/index.php`) and one MySQL database. It keeps the boards, the staff cards, handwriting and groups. The game works without it: a phone that cannot reach the server plays on and hands its results in later.

## What it needs on the hosting

1. A MySQL database. Load `schema.sql` into it (it only creates tables that are missing).
2. A folder `.wenmaew` **outside** the website, in any folder above it, with two things in it:
   - `cache/`, a folder PHP may write to
   - `config.php`, readable by the owner only (`chmod 600`):

```php
<?php return [
  'dsn'   => 'mysql:host=127.0.0.1;port=3306;dbname=NAME;charset=utf8mb4',
  'user'  => 'USER',
  'pass'  => 'PASSWORD',
  'salt'  => 'forty random letters, only used to count requests per address',
  'cache' => __DIR__ . '/cache',
  'log'   => __DIR__ . '/errors.log',   // optional: where PHP writes what went wrong; keep it out of the website folder
];
```

The password belongs in that file and nowhere else: not in this repository, not in the website folder.

## The address

The game lives at `https://cat.coderama.online/`. The folder `moved/` holds the two files that stand at every older address (เวรแมว.coderama.online, เวรแมว.prawees.com): a page that carries the player's save to the new address, and a 301 for everything else, with `api/` still answering for tabs that were open at the time. Moving again: change `WM.SITE` in `js/ui.js`, the head of `index.html`, the list of old addresses in its `#carry=` script, and both files in `moved/`.

## Looking after it

Everything can be seen and changed in phpMyAdmin (hPanel, Databases).

| What | How |
| --- | --- |
| Take a player off every board | `UPDATE players SET hidden = 1 WHERE pub = 'Ab3dE9x'` (the code is in their links) |
| Take a name down | `UPDATE players SET name = '' WHERE pub = 'Ab3dE9x'`: the card is off every board until its owner types another name. Three reports from different players do the same by themselves |
| Remove one handwriting | `UPDATE hands SET bad = 99 WHERE id = 123` |
| Start the week over | nothing to do: a week is counted Monday to Sunday and starts empty |
| Add names for gangs | at the END of `WM.GANGS` in `data/crew.js`, then put the new count into `api/lists.php` |

What is stored: a cat with the name its owner typed, where they are from, scores, and pen strokes of words the cat could read. A card without a name or a place (from the days of made-up names, or from a page left open since then) is kept but shown to nobody. No e-mail, phone number or address: `name_()` turns down links and phone numbers, and a short list of rude words (the same list is in `data/crew.js`, `WM.readName`). Internet addresses are only counted, as a salted hash, for a few hours.

## Testing

With a local database and `WENMAEW_CONFIG=/path/to/config.php php -S 127.0.0.1:8123 -t public/arcade` running:

```
node tools/cats/api.test.js
```

It writes test players, so it refuses to run against anything but this computer.
