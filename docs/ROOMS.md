# Patients you work out yourself, and live rooms for a class

29 December 2026. Two things that belong together: 30 patients whose diagnosis nobody tells you, and a room in which a whole
class treats the same patient at the same moment while the teacher's screen shows what everybody picked.

Why: teachers asked for it. The game used to print "DKA" before the first question, and a student who saw it said that most of
the information was already interpreted. And cases are taught by specialists and internists as well as by emergency physicians,
so a teacher has to find a patient by department or by complaint and have everybody in it at once.

## What a student meets

1. A patient, one line from whoever brought them in, and vital signs. Eight labels to examine, six tests to send, ten treatments.
   Tests take time, so the clever thing is to send them and go on examining.
2. Nothing says "wrong". You see what happens: the monitor moves, the patient changes, the nurse says what she sees.
3. The diagnosis, the telling signs, the order of treatment, what to remember and the sources come at the end.
4. Alone: the button เคสปริศนา on the 1669 sheet, `/#dxlist` for all 30, `/?dx=s_op` for one.

## Points

A patient is worth 1,000. `CR.dxScore` in `public/game/js/dx.js` is the only place that counts them, for the phone and for the
teacher's page.

- 600 for the right treatments, shared out evenly. One that comes too early gets 60 percent of its share.
- 250 for having looked at the telling signs **before** treating. That is what makes a careful student beat a lucky guess: somebody
  who guesses right at once gets 750.
- 150 for time, all of it for whoever is done within a quarter of the limit, then less and less. Only for somebody who finished.
- Each treatment that does harm takes 150 off, each useless one 30.

The short patients (the old 32 medical and 19 first-aid ones) give 850 for steps that were right the first time and 150 for time.

## A room, from the teacher's side

`/teach`, no login. Look patients up by department, complaint or word, read the whole answer first, tick up to 20, choose 60 to
180 seconds each, open the room. The big screen shows a QR and four digits. Students scan, type a nickname and stand in front of
the hospital. Then one button, or the space bar, or a clicker:

lobby → play (clock, patient, who is done) → look (what the class did, still no diagnosis) → show (diagnosis, telling signs,
order) → rank → the next patient → end (podium, scores as a CSV, more patients for the same class).

A round ends by itself when everybody has sent or the time is up. The teacher's page may be closed or reloaded in the middle: it
builds everything again from the room's log. The key of the room is in that browser only.

## Where things live

- `public/game/data/dx.js` the 30 patients, six sets of five. The comment at the top explains every field. A set shares one complaint and
  the same ten treatments, so the buttons give nothing away.
- `public/game/js/look.js` what a finding looks like up close (`CR.lens`) and what a test looks like (`CR.doc`).
- `public/game/js/dx.js` playing one, the points, the page at the end, the list.
- `public/game/js/room.js` the phone in a room. `public/room.php` the server.
- `public/teach.html` with `public/game/teach/` the teacher's page. `qr.js` draws the QR, no library. Its folder is not called `teach`, because
  that would hide the address `/teach`.
- `public/game/data/teach.js` departments and complaints of all 81 patients.

## The server

One PHP file, no database, no accounts. Everything is in `~/coderama-rooms` on the host, outside the web space and outside the
folder that a deploy replaces. The comment at the top of `room.php` lists the files.

- A room takes up to 300 people and is deleted a day after it was made, names included. Nobody is asked for a real name.
- What stays is `stats.jsonl`: per class and patient how many played, the average and what they gave first. No names, no addresses.
- **Not too many questions.** A class on hospital Wi-Fi is one address to the world, and the host's network shuts an address out for some
  minutes (403 for the whole site) when it asks too much. On 29 December 120 people behind one address were fine at about 70 questions a
  second, 296 at once were shut out. So `pace()` in `room.php` keeps a whole room under about 45 a second: every 1.2 seconds up to 55 people,
  2.6 at 120, 6.6 at 300, half as often while a phone is busy with the patient. The countdown before a patient grows with it, so that everybody
  has heard before it ends. A hop travels with the next question instead of asking on its own.
- For the same reason the packed site has one script and one stylesheet per page (`scripts/stamp-game.mjs`): a phone asks for 6 things, not 31.
- When it happens anyway the phone says เน็ตนี้แน่น ปิด Wi-Fi ใช้เน็ตมือถือ and waits longer and longer between questions. The answer is not lost.
- `end` and `t0` are on the server's clock and every answer says what time it is there, so a phone with a wrong clock still stops with
  the others.

## Corrections from teachers

แจ้งแก้ under every answer on `/teach` writes to `~/coderama-rooms/notes.jsonl`. To read them: `https://coderama.online/room.php?a=notes&key=…`, where
the key is in `~/coderama-rooms/notes.key` on the host. The key is made the first time somebody asks for the notes.

**No clinician has read these patients.** The page says so in red, at the top and in every answer. When somebody has read one,
put `ok: 'their name'` on that patient in `data/dx.js` (or `data/cases.js`): the red line in that answer becomes ตรวจแล้วโดย and the name. Only with
their consent.

## Changing and testing

- The rooms need PHP: `CODERAMA_ROOMS=/tmp/rooms PHP_CLI_SERVER_WORKERS=8 php -S localhost:8771 -t public scripts/siren/router.php`. The rest of the game
  runs from `serve.js` as before.
- `dxcheck.js` (needs `serve.js`) every text of the 30 fits on a 360 pixel phone and everything they point at exists. Run it after any text change.
- `dxsoak.js` (needs `serve.js`) plays all 30 carefully, by guessing, harmfully and not at all, and prints the points.
- `class.js` (needs the PHP host) a teacher, three phones and twenty bots play a whole class: points equal on both sides, a phone closed in the
  middle, net gone, a double click, more patients, a name taken off the board. `B=` for another address.
- `crowd.js 100 20` a hundred people for twenty seconds: how long the server takes to answer. Only against your own machine: on the real address a
  big crowd gets the sender shut out.
- `bots.js` students without a browser, `load.js` the data without a browser.

## Open

- Nobody has run it with a real class yet: not on a real iPhone, not on hospital Wi-Fi, not on a projector. Phone and teacher's page were played through
  in WebKitGTK, the engine of Safari, and in Chrome. On coderama.online itself a class of ten pretend students went from the lobby to
  the podium.
- After the 296 people of the test the host's network also asked browsers it did not know to prove that they are not robots, for some time that day.
  If a hospital ever meets that page, solving it once lets the phone in.
- The seizing set has the five diagnoses that a neurology teacher at Ramathibodi teaches. The patients and the wording are ours, and she has not seen
  them.
- Doses are for adults and follow the source named under each patient. Hospitals differ (which benzodiazepine, which antiseizure drug,
  which antivenom): the teacher should say so when it matters.
