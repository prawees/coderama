# เวรแมว by Code Rama

อยู่เวรดึกกับแมวกันเถอะ

Short Thai medical games with cats, forked from Code Rama's art and sense of humour. Each round takes about a minute and ends with a picture worth posting.

**Play it:** [เวรแมว.coderama.online](https://xn--y3cdlc5ji.coderama.online/), or double-click `index.html`. That is the whole install. No build, no login, no API key. The boards, duels and staff cards need the small server described below. Without it every game still plays, and the boards say where the real ones are.
Inside the main app it is served at `/arcade/index.html`.

| | You do | It takes | What people post |
|---|---|---|---|
| **โยนเคส** | Read one line, fling the patient cat to the right department. Wrong department slaps it back. Some cases belong to the ER cat itself: เราจัดการเอง! | 12 cases, about a minute | Score grid, plus the department that never wants to see you again |
| **ลายมือหมอ** | Ten scribbled orders from 16:00 to 05:40, and the hand gets worse by the hour. Read the drug name before the queue gives up. | About a minute and a half | A score out of 100, and the order that beat you, as a puzzle for your friends |
| **แมวเฉพาะทาง** | Six microgames of a few seconds each and four quick questions, while the specialties fight over you. | About a minute | Which of 48 cats you are, who to share a shift with, and what beats you |

**And six things further in**

- **ไกด์** (`#guide`), the "?" on the menu: the cat hospital cut open. Every room shows its game being played, and the last page shows how to put the game on the home screen. On an iPhone the saved address carries the staff card, because an app on the home screen starts with an empty memory of its own.

- **คู่เวร**, in แมวเฉพาะทาง: your cat and a friend's cat on the same shift, and how long the two of them get to sleep. The link you share carries your cat (`#chapo-med`), so a friend who opens it ends up at the pair. The minutes are worked out from the two names. Nothing is stored or sent.
- **เวรยาว**, in โยนเคส: no end, three lives, faster and faster.
- **โหมดยากสุดสุด** (`#hard`): two patients at a time, three lives, a 60 second clock that every right call tops up a little. No เมด and ศัลย์ to hide behind, only the services you would really have to phone. The stalls change hands while you play.
- **มินิเกมรัวๆ** (`#mini`), in แมวเฉพาะทาง: a lift that never stops. All 45 microgames in random order, faster on every floor, three mistakes and it breaks down. Once in a while a golden fish rides along.
- **ลายมือแมว** (`#khian`): you write five drug names with your finger, and a cat really tries to read them. The result can be sent as a link that carries the strokes, so a friend can try too.

In ลายมือหมอ a right answer is 10 points. The patient cat will tell you what it came in with, but then the order is worth 5. Phoning the doctor is always safe and gives 3. A wrong or late answer gives nothing. Nobody gets hurt: the pharmacist cat catches it.

## Playing against each other

- **A staff card** (`#me`). Pick a cat, type a name, choose a faculty and a year. All of them are needed: nobody is on a board without a name and a place, and the game never makes a name up. Links, phone numbers and rude words are turned down, and anybody can report a name on a board: after three reports it is gone, and the card is off the boards until its owner types another. แผนก says ??? until the player has done แมวเฉพาะทาง. No e-mail, no password: the phone keeps the key, and a link that works once moves the card to another phone.
- **A board for every game** (`#board-yon`), tonight and this week, for everyone, one faculty or one gang. In ลายมือแมว the handwriting itself is on the board, and there is a list of the words nobody could read.
- **Six stamps a night**, one for each way to play. A finished game gives ปลาทู, more for a good run, for three stamps, for all six and for coming back the next night. ปลาทู buys nothing. It adds up to seven ranks, and each rank opens more of the wardrobe.
- **แข่งคณะ**: everything a player earns also lands on their faculty's pile. The piles start again every Monday.
- **Duels** (`#duel-yon.3.Ab3dE9x`): a link to beat one result. In the two nightly games the friend gets the very same shift, with the challenger's marks running along the top. The answer is waiting for the challenger the next time they look in.
- **Gangs** (`#gang-AB3DE`): a link to join, up to 80 cats, everyone's six games of tonight side by side.
- **Bringing a friend**: when somebody makes a card through your link and finishes a game, both get ปลาทู, and the first one brings a hat.

There is no live connection between players. Everything works a minute or a day apart, which is how people on shifts really meet.

## ช่วยกันทำ (no coding needed)

Most of the fun is in a few text files. Edit one, refresh the page, done.

**Add a case** to `data/cases.js`:

```js
{ q: '3 ขวบ กลืนเหรียญสิบ ตอนนี้น้ำลายไหล กลืนข้าวไม่ได้', dx: 'เหรียญติดหลอดอาหาร', why: 'X-ray ดูว่าค้างตรงไหน ส่องกล้องคีบออก แล้วอย่าลืมคืนเงินน้อง', ok: ['ped', 'pedsx', 'gi', 'surg', 'er'] },
```

`q` has to be readable in two seconds (about 60 characters). `why` is one fact, not a lecture. `ok` lists other departments that would also be right, so be generous: a slap has to be deserved. Cases for the services of โหมดยากสุดสุด (cardio, neuro, ICU, rehab and so on) are in `data/wards.js`, same format.

Then run `node tools/cats/cases.js`. It checks every case and complains in plain words. `node tools/cats/cases.js list` prints all 378 for proofreading.

**Add an order to read** to `data/orders.js`:

```
Losec|(20) 1x1 ac|แสบกลางอก ทุกครั้งที่กินหมูกระทะ|ac คือก่อนอาหาร ยาลดกรดชอบท้องว่าง|Lasix,Lorazepam,Loratadine
```

Name, the rest of the order, what the patient says (this is the hint, so it has to settle the matter), how you could have known, and three wrong choices that start alike.

**Add a drug to write** to `data/drugs.js`:

```
Losec|ยาลดกรด|1
```

Name, what it is for, and which round it appears in (1 is short, 5 is cruel, 0 means the cat may dispense it but nobody has to write it). The cat reads letters rather than whole words, so a new drug works straight away with no retraining.

**Add a hospital announcement** to `WM.NEWS` in `js/hub.js`. One line, deadpan, nobody gets hurt.

**Add a name for gangs** at the end of `WM.GANGS` in `data/crew.js`, never in the middle, because the server stores the number. Then raise the count in `api/lists.php`.

**Change what a player's name may be** in two places that have to say the same: `WM.readName` in `data/crew.js` and `name_()` in `api/index.php`. `tools/cats/api.test.js` runs a list of tricky names through both. To draw a name use `WM.fitName` (a spot of a given width), `WM.callOf` (inside a Thai sentence) or `WM.catOf` (แมว + name): a name can be up to 140 pixels wide.

**Change a specialty cat** in `data/specialties.js`: its line, its strength, its price, its shift partner and its weakness.

**Add a คู่เวร line** to `data/duty.js`. It has to fit one row on the picture, and it must read right whichever of the two cats reads it out loud. Every joke has its own range of minutes, so the line and the number agree.

**Add a question** to `data/asks.js`. Three answers, none of them wrong, each with a mutter from the committee and the traits it shows. Afterwards `node tools/cats/norm.js` prints a new `WM.NORM` table, so that no cat wins just because its traits are common.

### House style

- One joke per line, said with a straight face. พี่แอน is never excited.
- Tease the system and ourselves. Never the patient, never a real hospital, never a real person.
- Every specialty gets teased the same amount. When one says no, it is because the patient belongs somewhere better, never because it is lazy.
- No deaths, no politics, no payment schemes, no jokes about who outranks whom.
- If a med student has to stop and think about the wording, cut the wording.
- Specialty jokes should be ones that specialty would laugh at.

## For people who do code

Plain scripts on one global, `WM`. No framework, no dependencies, no build step.

```
index.html            load order
js/engine.js          canvas, input, Thai line breaking, particles, saving, daily number, scenes
js/art.js             WM.cat({...}) draws every cat from parts: coat, hat, face, prop, pose
js/audio.js           all sound is synthesised, there are no audio files
js/ui.js              dialog box, streaks, share card and share sheet
js/hub.js             front page
js/logo.js            the เวรแมว wordmark
js/yon.js             โยนเคส            data/cases.js   js/punch.js (the slap)
js/hard.js            โหมดยากสุดสุด     data/wards.js
js/reading.js         ลายมือหมอ         data/orders.js   js/scrawl.js (makes the handwriting)   data/pen.js (letter shapes)
js/laimue.js          ลายมือแมว         data/drugs.js   js/reader.js   data/reader-weights.js
js/chapo.js           แมวเฉพาะทาง       data/specialties.js   data/asks.js   js/micro.js + js/micro2.js (45 microgames)   data/duty.js (คู่เวร)   js/mini.js (the lift)
js/guide.js           ไกด์: the hospital cut open, a demonstration for every game, the home-screen steps
js/net.js             the line to the server: my card, runs waiting to be sent, boards
js/desk.js            stamps, ranks, the strip and buttons under every result, notes that drop in
js/me.js              the staff card      data/crew.js (what a name may be, faculties, wardrobe)
js/board.js           the boards, and reading other people's handwriting
js/pals.js            duels and gangs
api/index.php         the server: one file, one MySQL database (../../server/wenmaew/README.md)
art/                  หมอบ๊อบ and พี่แอน, cut from Code Rama's own sprites
fonts/                Rama Pixel, a Thai pixel font derived from Chakra Petch
```

A game is a scene: `WM.scenes.name = arg => ({ title, update(dt), draw(), down(x, y), move(x, y), up(x, y) })`. Draw with `G.txt`, `G.box`, `G.btn`, `G.img`, and use `G.lines` for anything that wraps: it nudges a line sideways when Thai marks would run into the line above. The canvas is about 180 to 260 pixels wide and 300 to 460 tall, scaled up by whole pixels (a small laptop window is the exception: under 2x it scales freely, so the game fills the height), so lay things out from `G.W` and `G.H`.

If a scene has a clock, give it `timed()` too: true while a run is on. When the player leaves the page, touches the house or goes back, the engine stops that clock and covers the run with a sleeping cat, who offers to go on (after a count of three), start over or leave. Three more functions tell the cat what to say: `again()` returns what starts the run over, or nothing where that would be unfair, `kept()` is true when leaving loses nothing, and `drop()` lets go of whatever the finger was holding without throwing it. A second press of the phone's back button leaves for the front page.

A run ends with `WM.net.run('yon', { n, t, tape })`: how many, how long in tenths of a second, and a short string of marks for the race bar of a duel. It waits on the phone until there is a card and a connection, and last night's is still taken the next day.

The day's twelve cases and the night's ten orders are saved after every answer, so a player can put the phone away and go on later the same day. The day turns at midnight in Bangkok. A shift that ends after midnight still counts for the day it began, and a page that was left open until the next day opens the new shift when the player comes back to it: a scene with something daily on it says so with `stale()`.

A microgame is one object in `js/micro.js` with `init`, `draw`, `score`, `note` and whichever of `tick`, `down`, `move`, `up` it needs. Adding one takes about ten lines.

### Putting it up

Copy the files. If phones should keep them between visits, write the version into `index.html` and put that file up last, once the others are in place:

```
sed -i -E 's#(src|href)="((js|data|art|fonts)/[^"]+|style\.css)"#\1="\2?v=VERSION"#g' index.html
```

`VERSION` is the commit, in hex. `.htaccess` lets a phone keep anything asked for that way. Without this step the game is the same, only every visit fetches every file again.

The boards need PHP 8.1 and MySQL or MariaDB, and one settings file that lies outside the website: [`server/wenmaew`](../../server/wenmaew/README.md).

## The cat that reads

`js/reader.js` runs a small neural network (230,316 numbers, 239 KB on the way to the phone) in the browser. It turns finger strokes into a 192 by 32 picture, reads it letter by letter, then asks which drug on the list fits best. It accepts half a word followed by a squiggle, because that is how doctors write, and a long word that goes on underneath. In doubt it favours the drug that the office is waiting for, which cannot turn a scribble or a clearly different word into it. The reading happens on the phone and keeps working with the network off. Only when the player has made a staff card, the pen strokes of the words the cat read correctly go to the board, where other people can have a go at them. Anyone can report one, and three reports take it down.

The scribbles in the reading game need no network of either kind. `js/scrawl.js` draws neat letters and then runs the pen path through a filter, because a fast hand cannot turn corners.

How often it dispenses the right drug, tested on letters that strangers wrote and that it never trained on:

| Finger, hurried | Finger, half a word and a wave | Finger, big, on two lines | Joined pen | Scribbles taken for a drug |
|---|---|---|---|---|
| 98% | 98% | 94% | 97% | 4% |

A program put these test words together from real single letters. Nobody has written whole drug names for the test yet, so expect the true figures to be lower.

Training scripts and how to redo it: [`tools/reader`](../../tools/reader/README.md).

## What is not proven yet

- **The medicine needs a clinician's read-through.** 378 cases, 55 orders and 17 look-alike drug pairs were written for quick recall and laughs. Treat them as a draft until someone qualified has checked them.
- **Balance is a guess.** Which cat you get was evened out against simulated players (`tools/cats/norm.js`), each cat winning 4 to 4.5% of the time. Real players will differ.
- **Only one real phone so far.** The game has been played on one iPhone. Beyond that, every screen was checked in Chromium at seven phone and laptop sizes, and in WebKitGTK, which shares its engine with Safari, at iPhone size.
- **The boards trust the phones.** The server refuses results that are impossible, such as twelve cases in two seconds. Somebody determined can still send a good result they never played. The README of the server says how to take a player off the boards.
- **The daily shift needs no server.** Every player gets the same one because it is computed from the date.
- **Some lanyard colours are guesses.** Not every university's colours could be checked against a source.

## Next, if you want something to pick up

1. Friday special in โยนเคส: twelve cases sent in by players that week.
2. More microgames, and a boss round for each specialty cat.
3. A picture of the week's faculty ranking, ready to post every Monday.

## Ideas we dropped

- **Rare-answer daily quiz.** Krillion, MedRare, Zebra and Medical Krillion already do it. A Thai version would be the fifth copy.
- **Merge-the-patients puzzle.** Fun, but it is Suika Game with a stethoscope.
- **Internship lottery simulator.** One good laugh, no second round.
- **Shorthand as a reading puzzle.** Gregg outlines for medical terms look great, but nobody in Thailand writes them. The scribbles are hurried ordinary letters instead.

## Credits

- Doctor and nurse sprites, dialog style and tone: Code Rama.
- The เวรแมว wordmark: letter shapes start from Mali Bold (Cadson Demak, SIL Open Font License 1.1), redrawn as cats.
- Rama Pixel: derived from Chakra Petch, SIL Open Font License 1.1, see `fonts/OFL.txt`. Rebuild with `tools/pixelfont/make_font.py`, then `kern.py`, which closes the gaps that look like spaces.
- Reader training data: letters by real writers from EMNIST (NIST Special Database 19), in the per-writer edition published with TensorFlow Federated, and handwriting fonts from Google Fonts. None of that data ships with the game.

เกมตลก ไม่ใช่คำแนะนำทางการแพทย์
