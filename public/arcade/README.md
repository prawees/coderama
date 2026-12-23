# เวรแมว · Code Rama Arcade

สามเกมสั้นสำหรับคนเรียนหมอ มีแมว ไม่มีข้อสอบ เล่นจบในรถไฟฟ้าสองสถานี

Three short Thai medical games with cats, forked from Code Rama's art and sense of humour. Each round takes about a minute and ends with a picture worth posting.

**Play it:** [เวรแมว.prawees.com](https://xn--y3cdlc5ji.prawees.com/), or double-click `index.html`. That is the whole install. No build, no server, no account, no API key.
Inside the main app it is served at `/arcade/index.html`.

| | You do | It takes | What people post |
|---|---|---|---|
| **โยนเคส** | Read one line, fling the patient cat to the right department. Wrong department slaps it back. | 12 cases, about a minute | Score grid, plus the department that never wants to see you again |
| **ลายมือหมอ** | The system is down. Write five drug names with your finger before the pharmacist grabs the pad. A cat then really tries to read them. | About 45 seconds | Your own handwriting, and what the cat dispensed |
| **แมวเฉพาะทาง** | Eight microgames of four seconds each. Hammer! Suture! Don't press! | About a minute | Which of 13 specialty cats you are, and who you should never share a shift with |

## ช่วยกันทำ (no coding needed)

Most of the fun is in three text files. Edit one, refresh the page, done.

**Add a case** to `data/cases.js`:

```js
{ q: '3 ขวบ กลืนเหรียญสิบ แล้วขอเงินคืน', dx: 'กลืนเหรียญ', why: 'X-ray ก่อนว่าค้างหลอดอาหารไหม ถ่านกระดุมคือด่วนมาก', ok: ['ent', 'surg'] },
```

`q` has to be readable in two seconds (about 60 characters). `why` is one fact, not a lecture. `ok` lists other departments that would also be right.

**Add a drug** to `data/drugs.js`:

```
Losec|ยาลดกรด|1
```

Name, what it is for, and which round it appears in (1 is short, 5 is cruel, 0 means the cat may dispense it but nobody has to write it). The cat reads letters rather than whole words, so a new drug works straight away with no retraining.

**Add a hospital announcement** to `WM.NEWS` in `js/hub.js`. One line, deadpan, nobody gets hurt.

**Change a specialty cat** in `data/specialties.js`: its line, its strength, its price, its best and worst shift partner.

### House style

- One joke per line, said with a straight face. พี่แอน is never excited.
- Tease the system and ourselves. Never the patient, never a real hospital, never a real person.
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
js/yon.js             โยนเคส            data/cases.js
js/laimue.js          ลายมือหมอ         data/drugs.js   js/reader.js   data/reader-weights.js
js/chapo.js           แมวเฉพาะทาง       data/specialties.js   js/micro.js
art/                  หมอบ๊อบ and พี่แอน, cut from Code Rama's own sprites
fonts/                Rama Pixel, a Thai pixel font derived from Chakra Petch
```

A game is a scene: `WM.scenes.name = arg => ({ title, update(dt), draw(), down(x, y), move(x, y), up(x, y) })`. Draw with `G.txt`, `G.box`, `G.btn`, `G.img`. The canvas is about 180 to 260 pixels wide and 300 to 460 tall, scaled up by whole pixels (a small laptop window is the exception: under 2x it scales freely, so the game fills the height), so lay things out from `G.W` and `G.H`.

A microgame is one object in `js/micro.js` with `init`, `draw`, `score`, `note` and whichever of `tick`, `down`, `move`, `up` it needs. Adding one takes about ten lines.

## The cat that reads

`js/reader.js` runs a small neural network (83,923 numbers, 119 KB) in the browser. It turns finger strokes into a 160 by 32 image, reads it letter by letter, then asks which drug on the list fits best. It accepts half a word followed by a squiggle, because that is how doctors write. It is never told which word you were asked to write. Handwriting is not uploaded anywhere.

How often it dispenses the right drug, tested on letters from writers it never trained on:

| Rushed | Wild | Half a word and a squiggle | Drugs added after training |
|---|---|---|---|
| 97% | 82% | 86% | 95% |

These test words were assembled by a program from real letters. No real phone handwriting has been tested yet, so expect the true figures to be lower.

Training scripts and how to redo it: [`tools/reader`](../../tools/reader/README.md).

## What is not proven yet

- **The medicine needs a clinician's read-through.** 132 cases and 17 look-alike drug pairs were written for quick recall and laughs. Treat them as a draft until someone qualified has checked them.
- **Balance is a guess.** Which cat you get was evened out against a simulated player (`WM.PAR` and `WM.BIAS` in `data/specialties.js`). Real scores should replace that.
- **iPhone Safari has not been tested**, only Chromium at phone sizes.
- **There is no server**, so there is no leaderboard and the game does not pretend to have one. Every player gets the same daily shift because it is computed from the date.

## Next, if you want something to pick up

1. Faculty versus faculty: post daily scores to Code Rama's existing Firebase and rank medical schools. Probably the strongest reason for people to come back.
2. Friday special in โยนเคส: twelve cases sent in by players that week.
3. More microgames, and a boss round for each specialty cat.
4. A "read my handwriting" duel by link. The link format already exists (`#laimue-...` carries the strokes themselves), and works once this is hosted on its own address.

## Ideas we dropped

- **Rare-answer daily quiz.** Krillion, MedRare, Zebra and Medical Krillion already do it. A Thai version would be the fifth copy.
- **Merge-the-patients puzzle.** Fun, but it is Suika Game with a stethoscope.
- **Internship lottery simulator.** One good laugh, no second round.

## Credits

- Doctor and nurse sprites, dialog style and tone: Code Rama.
- The เวรแมว wordmark: letter shapes start from Mali Bold (Cadson Demak, SIL Open Font License 1.1), redrawn as cats.
- Rama Pixel: derived from Chakra Petch, SIL Open Font License 1.1, see `fonts/OFL.txt`. Rebuild with `tools/pixelfont/make_font.py`.
- Reader training data: letters by real writers from EMNIST (NIST Special Database 19), in the per-writer edition published with TensorFlow Federated, and handwriting fonts from Google Fonts. None of that data ships with the game.

เกมตลก ไม่ใช่คำแนะนำทางการแพทย์
