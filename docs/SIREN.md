# The siren game (the front page of coderama.prawees.com)

25 December 2026. The site now opens on a new game. One patient at a time, one thing to do first, then your own thumb does
it. The clinic with its 31-day story is still here, unchanged, at `/clinic`, and its saves are untouched.

Why: the old front page asked for reading before anything happened, and the first thing after the cold open was a second
title screen. The new one goes title, siren, patient. A shift takes about a minute and ends in a picture worth posting.

## What a player meets

1. Title: a call from 1669 and one button, ออกรถ!. No name, no menu, no setup.
2. A shift: a triage splash, a patient, one short line, ทำอะไรก่อน, three cards. A wrong card is slapped away with a reason.
   The right one becomes a hands-on act (press on the beat, place pads, push the cat off the bed, twist a tourniquet).
3. The patient gets up, waves, says something, and one line to remember is left on screen.
4. Everybody who came in stands in a group photo at sunrise. That is the card for a Story, and a ten-second clip.
5. After the first shift: เวรวันนี้ (the same for everyone, one try, with an emoji result), ยื้อเวร (three hearts, faster and
   faster), สมุดคนไข้ (51 faces to collect) and ใครช่วยเราได้ (make yourself, send a link, a friend has to save you).

Rules that hold everywhere: everything moves at 110 beats a minute, the middle of the CPR range, so whoever presses along
with the music presses at the right speed. Nobody dies: when time runs out an older colleague steps in. Jokes tease the
system, never the patient. Thai follows `docs/WRITING.md`.

## Where things live

Plain scripts on one canvas, no build step, one global `CR`. The page is `public/index.html`.

- `public/game/data/cases.js` the 51 patients. The comment at the top explains every field. **A clinician should read this
  file before it is used for teaching.** Each case names its source in `ref`, `more` links to the long version in the clinic.
- `public/game/js/engine.js` canvas, text, input, saves (`localStorage` `coderama2`), scenes, the frame loop.
- `audio.js` all music and sound, synthesised. `A.beat()` is the one clock: never let it jump, scenes count from it.
- `body.js` people, `tools.js` cards and instruments, `places.js` backgrounds, `stage.js` monitor, patient and voice box.
- `acts.js` what the thumb does, 37 small jobs. `extras.js` wounds, babies, a snake, a bus.
- `run.js` a shift. `scenes.js` the story (5 chapters, 14 shifts), title, daily, endless, photo, friend link, book, about.
- `ui.js` share sheet, links, nickname box, streak. `front.js` the hospital at night and at sunrise, the ambulance, the crowd.
- `clip.js` the ten-second film of a shift. Offered only where the browser can write H.264 with AAC and hand over a file.

Links: `/#daily`, `/#endless`, `/#book`, `/#about`, `/?c=choke` (one question), `/?h=...` (save this friend), and the old dare links
`/?vf=34.0&cpr=88&n=name`.

## Changing it

Edit the files and reload: `node scripts/siren/serve.js`, then http://localhost:8770. `?v=dev` in `index.html` is replaced by
a hash of the files when the site is built (`scripts/stamp-game.mjs`, runs after `npm run build`), so phones never mix versions.

Bots, in `scripts/siren/` (they need the server above, `PW_MODULE` and `PW_CHROMIUM` as for the other bots):

- `check.js` every case: tools, acts and places exist, and the words fit their boxes. Run it after any text change.
- `auto.js "vf,choke" prefix` plays those cases by itself and takes pictures. `WRONG=1` picks a wrong card first.
- `story.js` plays all 14 shifts from an empty phone (about five minutes). `strip.js` makes a film strip of the first minutes.
- `scene.js out "CR.go('book')" 1` a picture of any page, also at other screen sizes. `cards.js` every share card.
- `beat.js` checks with real sound that the beat never jumps. `clip.js` films a clip the way a phone does.
- `film.js` the trailer: `stills "4,20,33" name`, `video film/x.mp4`, `audio film/x.f32`. The shots are in `t/film.js`.

## Putting it live

The host builds nothing. It fetches a finished site from the branch `coderama-site`:

1. `NEXT_PUBLIC_SHARE_URL=coderama.prawees.com npm run build` if anything outside `public/` changed.
2. `bash scripts/siren/pack.sh` copies the newest game into `out/`, stamps it, pushes `coderama-site` and prints the commit.
3. On the host: `~/deploy-coderama.sh <commit>`. It downloads that commit, checks it and swaps the files.

The site as it was before this game is on the host in `~/coderama-backup-20261224`.

## Open

- Doses and the order of steps were checked against the sources named in each case, not by a clinician.
- Never tried on a real iPhone: sound after the first tap, the share menu, the clip button, the safe areas.
- Nobody but the author's bots has played it. Watch where the first five real players stop.
