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

## Looking after it

Everything can be seen and changed in phpMyAdmin (hPanel, Databases).

| What | How |
| --- | --- |
| Take a player off every board | `UPDATE players SET hidden = 1 WHERE pub = 'Ab3dE9x'` (the code is in their links) |
| Clear a typed name | `UPDATE players SET name = '' WHERE pub = 'Ab3dE9x'`: the card goes back to its made-up name. Three reports from different players do the same by themselves |
| Remove one handwriting | `UPDATE hands SET bad = 99 WHERE id = 123` |
| Start the week over | nothing to do: a week is counted Monday to Sunday and starts empty |
| Add names to the card | at the END of the lists in `data/crew.js`, then put the new counts into `api/lists.php` |

What is stored: a cat with a made-up or typed name, where it is from if the player said so, scores, and pen strokes of words the cat could read. No e-mail, phone number or address: `name_()` turns down links and phone numbers, and a short list of rude words (the same list is in `data/crew.js`, `WM.readName`). Internet addresses are only counted, as a salted hash, for a few hours.

## Testing

With a local database and `WENMAEW_CONFIG=/path/to/config.php php -S 127.0.0.1:8123 -t public/arcade` running:

```
node tools/cats/api.test.js
```

It writes test players, so it refuses to run against anything but this computer.
