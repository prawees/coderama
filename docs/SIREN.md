# The hospital and the siren (the front page of coderama.online)

25 December 2026, second version. The site opens on a small hospital you walk around in. You can do nothing there for as long
as you like. The red button is one emergency, about half a minute, and then you are home again. The older clinic with its
31-day story is still here, unchanged, at `/clinic`, and its saves are untouched.

Patients whose diagnosis you have to find yourself, practising for the licence exam, live rooms for a class, homework and the teacher's page `/teach` came between 29 December
and 2 January. They have their own notes: `docs/ROOMS.md`.

Why: the first version of this page was only emergencies, one after another. It was fun but it was long, and it had lost what
people liked about the old game: walking about, looking after a place, the 3D patient. So the calm part is home now, and the
rush is something you choose.

## What a player meets

1. Somebody new: a title, one button, one patient (VF at a molam show). After that the front page is the hospital itself.
2. The hospital: a ward, a lobby, a resus room, a staff room, a street and a garden on one map. Drag anywhere to walk, tap to
   go somewhere. Twelve colleagues to talk to and give things to (hearts), a cat, a dog, a koi pond, plots to plant, a
   wheelchair to ride, a fortune tree, a radio, a study timer at the desk. It follows the real clock: dusk, night, some rain.
   Sit on the bench and the camera goes for a stroll on its own.
3. The patients you saved lie in the ward for a few real minutes. They ask for small things. When they are well they go home,
   leave something for the cabinet and come back as visitors, some of them with a job (a stall, a dance on the stage).
4. The 3D bedside: turn the patient round, listen, shine a light, tap a knee, take a pulse, hold an X-ray lens over them. Three
   checks per patient, then play as long as you like. The lens also shows what they ate.
5. Coins buy more beds, plots, fish, lamps, a piano, a molam stage. Nothing is urgent and nothing can be lost.
6. ออกรถ! (or the counter, or the phone when it rings): one call, or a whole shift. A triage splash, a patient, one short line,
   ทำอะไรก่อน, three cards. A wrong card is slapped away with a reason, the right one becomes a hands-on act. The patient gets up,
   one line to remember stays on screen, and a trolley brings them to your ward.
7. A whole shift ends in a group photo at sunrise. The daily, the endless shift, the book of 51 patients and the friend link
   (make yourself, send a link, a friend has to save you) are places and pages inside the hospital.

Rules that hold everywhere: everything moves at 110 beats a minute, the middle of the CPR range, so whoever presses along
with the music presses at the right speed. Nobody dies: when time runs out an older colleague steps in. Jokes tease the
system, never the patient. Thai follows `docs/WRITING.md`.

## Where things live

Plain scripts on one canvas, no build step, one global `CR`. The page is `public/index.html`.

- `public/game/data/cases.js` the 51 patients. The comment at the top explains every field. **A clinician should read this
  file before it is used for teaching.** Each case names its source in `ref`, `more` links to the long version in the clinic.
- `public/game/js/engine.js` canvas, text, input, saves (`localStorage` `coderama2`), scenes, the frame loop.
- `audio.js` all music and sound, synthesised. `A.beat()` is the one clock: never let it jump, scenes count from it.
- `world.js` the map, the furniture, what blocks the way and how to get somewhere. `mini.js` the small people, cat, dog and icons.
- `home.js` the hospital: `CR.hq` keeps what is saved (coins, beds, ward, hearts, garden), `CR.scenes.hospital` is the place.
- `panels.js` its pages (call, bed, shop, build, gifts, garden, mail, fortune, piano). `data/town.js` everything people say, want,
  leave behind and cost, and every patient's findings at the bedside (`T.EXAM`).
- `bed3d.js` the 3D bedside: a small WebGL renderer of its own at the size of the game's pixels, no library. `T.LYING` lists the
  three who may not sit up, they get a quick examination in the ward. So does everybody in a browser without WebGL.
- `body.js` people, `tools.js` cards and instruments, `places.js` backgrounds, `stage.js` monitor, patient and voice box.
- `acts.js` what the thumb does, 37 small jobs. `extras.js` wounds, babies, a snake, a bus.
- `run.js` a shift. `scenes.js` the story (5 chapters, 14 shifts), first title, daily, endless, photo, friend link, book, about.
- `ui.js` share sheet, links, nickname box, streak. `front.js` the hospital at night and at sunrise, the ambulance, the crowd.
- `clip.js` the ten-second film of a shift. Offered only where the browser can write H.264 with AAC and hand over a file.

The banner of a case shows the complaint (`cc`), the diagnosis (`dx`) only when the patient is saved.

Links: `/#daily`, `/#endless`, `/#book`, `/#about`, `/#dxlist`, `/#nl` (practice for the licence exam), `/#room`, `/1234` (a room), `/?dx=s_op` or `/?dx=s_op,s_fen`, `/?hw=k3m9x2` (homework), `/?c=choke` (one question), `/?h=...` (save this friend), and the old dare links
`/?vf=34.0&cpr=88&n=name`.

## Changing it

Edit the files and reload: `node scripts/siren/serve.js`, then http://localhost:8770. `?v=dev` in `index.html` is replaced by
a hash of the files when the site is built (`scripts/stamp-game.mjs`, runs after `npm run build`), so phones never mix versions.

Bots, in `scripts/siren/` (they need the server above, `PW_MODULE` and `PW_CHROMIUM` as for the other bots):

- `check.js` every case: tools, acts and places exist, and the words fit their boxes. Run it after any text change.
- `auto.js "vf,choke" prefix` plays those cases by itself and takes pictures. `WRONG=1` picks a wrong card first.
- `story.js` plays all 14 shifts from an empty phone (about five minutes). `strip.js` makes a film strip of the first minutes.
- `scene.js out "CR.go('book')" 1` a picture of any page, also at other screen sizes. `cards.js` every share card.
- `hqbot.js 8 21 save.json` taps about in the hospital at random for 8 minutes, `hqstory.js` plays all 14 shifts from the hospital.
  `hq.js` takes pictures of it, `x3t.js vf` uses every instrument on one patient in 3D, `x3bot.js` does all 47 at random,
  `x3lost.js` takes the graphics away mid-examination the way a phone does.
- `beat.js` checks with real sound that the beat never jumps. `clip.js` films a clip the way a phone does.
- `move.js` the hand-over from the old address to the new one, with old saves, new saves and a network that blocks the new name.
- `ig.js out` the first Instagram row and the profile picture. `film.js` the trailer: `stills "4,20,33" name`, `video film/x.mp4`, `audio film/x.f32`. The shots are in `t/film.js`,
  `mix.sh` levels the sound and joins it to the picture. Second cut: calm first, every line up for two seconds or more.

## Putting it live

The host builds nothing. It fetches a finished site from the branch `coderama-site`:

1. `NEXT_PUBLIC_SHARE_URL=coderama.online npm run build` if anything outside `public/` changed.
2. `bash scripts/siren/pack.sh` copies the newest game into `out/`, stamps it, pushes `coderama-site` and prints the commit.
3. On the host: `~/deploy-coderama.sh <commit>`. It downloads that commit, checks it and swaps the files.

`public/sw.js` keeps a copy of a page that was opened, so that it opens again without a net. It asks the net first, so a deploy shows at the next visit. `/privacy` says what is kept about
players and students. It is also the address an app store asks for.

The site as it was before this game is on the host in `~/coderama-backup-20261224`.

## The addresses

Since 25 December 2026 the game lives at https://coderama.online.

- There is one copy of the game on the host, in `domains/prawees.com/public_html/coderama`. That is where step 3 puts it.
- coderama.online is a website of its own. Its folder, `domains/coderama.online/public_html`, holds a link `cr` to that copy and a
  small `.htaccess` that shows it at the bare address. Never replace the link with a copy: deploys would stop showing.
- coderama.prawees.com still answers from the same copy, because the link was already with people. Its pages are `moved.html`. A
  browser keeps saves per address, so a plain redirect would have emptied everybody's hospital. The page packs the save, opens
  `welcome.html` on the new address, and that page unpacks it. A newer save there is kept.
- Where coderama.online cannot be reached, for example on a network that blocks new names, the old address keeps running the game.
- เวรแมว.coderama.online is the cat game. It has its own folder in the same website and is not part of this repository.
- The hosting plan holds three websites and all three are used (prawees.com, g7club.org, coderama.online).

## Open

- Doses and the order of steps were checked against the sources named in each case, not by a clinician.
- The 3D bedside has only been drawn by a computer without a graphics chip. Look at it once on a real iPhone.
- Sound coming back after leaving and returning was fixed for a simulated phone. The author reported the bug from a real one and
  has not confirmed the fix yet.
- The findings at the bedside (`T.EXAM` in `data/town.js`) are written to match how each case ended. They need the same reading.
- Sign-in in the clinic does not work on coderama.online until that name is added in Firebase under Authentication, Settings,
  Authorized domains. On 25 December the list held only the old address.
- Prices and recovery times are guesses. Watch how far people get in a first evening.
