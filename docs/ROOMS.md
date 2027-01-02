# Patients you work out yourself, and teaching with them

Begun on 29 December 2026, the class part grown on the 30th, made ready for real teaching on 2 January 2027. What belongs together here: 70 patients in 14 sets whose
diagnosis nobody tells you (116 with the short ones), a room in which a whole class treats the same patient at the same moment, one screen for a small group, homework, and what a
teacher needs around all that: a plan on paper, own notes, own pictures, own patients, results.

Why: teachers asked for it. The game used to print "DKA" before the first question, and a student who saw it said that most of
the information was already interpreted. And cases are taught by specialists and internists as well as by emergency physicians,
so a teacher has to find a patient by department or by complaint and have everybody in it at once.

## What a student meets

1. A patient, one line from whoever brought them in, and vital signs. Eight labels to examine, six tests to send, ten treatments.
   Tests take time, so the clever thing is to send them and go on examining.
2. Nothing says "wrong". You see what happens: the monitor moves, the patient changes, the nurse says what she sees.
3. The diagnosis, the telling signs, the order of treatment, what to remember and the sources come at the end.
4. Alone: the button เคสปริศนา on the 1669 sheet, `/#dxlist` for all of them, `/?dx=s_op` for one, `/#nl` for practising for the licence exam.

**ซ้อมสอบ, `/#nl`** (`js/exam.js`, `data/nl.js`): the emergencies of the Medical Council's list (announcement 4/2567, part 2.2) with the patients that practise each of them.
The big button mixes patients from headings that have not gone well yet. Headings that do not fit a game are named as such, not hidden. The same list is a filter on `/teach`.

## Points

A patient is worth 1,000. `CR.dxScore` in `public/game/js/dx.js` is the only place that counts them, for the phone and for the
teacher's page.

- 600 for the right treatments, shared out evenly. One that comes too early gets 60 percent of its share.
- 250 for having looked at the telling signs **before** treating. That is what makes a careful student beat a lucky guess: somebody
  who guesses right at once gets 750.
- 150 for time, all of it for whoever is done within a quarter of the limit, then less and less. Only for somebody who finished.
- Each treatment that does harm takes 150 off, each useless one 30.
- In a room the vote on the diagnosis comes on top (`CR.dxVote`): sure +100 or -100, probably +80 or -30, a guess +50 or nothing. Those numbers make it pay to
  be honest: "sure" is only worth it for somebody who is right about four times out of five, a guess is better below one in two. `CR.roomMark` in
  `js/room.js` adds the two up, for the phone and for the teacher's page. The vote after talking is worth nothing on purpose.

The short patients (the old 32 medical and 19 first-aid ones) give 850 for steps that were right the first time and 150 for time.

## A room, from the teacher's side

`/teach`, no login. Look patients up by department, complaint, word or heading of the Medical Council, read the whole answer first, tick up to 20 (the number in front of a chosen
patient is a handle: drag it, or press it to move that one up), choose 60 to 180 seconds each, open the room. The big screen shows a QR and four digits. Students scan, type a nickname and stand in front of
the hospital. While they wait they can practise on a resident who fell asleep (`warm_bob`, no points). Then one button, or the space bar, or a clicker:

lobby → play → look → show → rank → the next patient → end.

- **play** clock, patient, who is done. Once four out of five are done the clock is cut to 30 seconds and the rest are told (`cut`, not below five
  people, not when the teacher has given more time). The round ends by itself when everybody has sent or the time is up.
- After treating, each phone asks **what do you think it is** (ten names per set, `dd` in `data/dx.js`: the five of the set and five that look like
  them) **and how sure are you**. That fills the wait. Whoever ran out of time is asked on the next page.
- **look** what the class voted for, gave first and examined. The names of the diagnoses are covered. The teacher can uncover them, or press คุยกับเพื่อน 1 นาที
  แล้วโหวตใหม่: phones ask again, the wall shows pairs talking, then before and after.
- **show** diagnosis, telling signs, votes with the right one first, order of treatment with the share that did it right. Phones have เข้าใจแล้ว, ยังงง and
  ถามอาจารย์.
- **rank** how many beds the room has saved, five names, who climbed most. Everybody sees the own place, places gained and the gap to the next on the phone.
- **end** podium with the whole class in front of it (tap the phone to jump), six titles on the wall and one for everybody on the phones. Then a summary for the
  teacher (saved, voted right, average, where most went wrong, the questions), scores as a CSV, more patients for the same class.

Behind เครื่องมือ, all optional: ถามห้อง (yes/no, ก ข ค ง, or typed answers as a word cloud; words on the screen are optional; nothing is shown before
เปิดผล), สุ่มเรียกชื่อ, questions from the class, the QR for latecomers (also by touching the room number), a link to the room, the teacher's phone as a remote,
end the class now, pretend students, sound, full screen.

**Teams.** แบ่งทีม in the side panel, 2 to 10 of them. Each phone asks which team it sits with, whoever does not know is put into the smallest. A team's points are the average of those
of its people who sent something, patient by patient, so neither a big team nor somebody whose net is gone decides it. The wall ranks the teams with five names beside them, phones
say where the own team stands, the file has a column for it. The server only remembers who is in which team (`g` in the log, `teams.json`), the adding up is in `class.js` (`teams(k)`).

**Try it alone.** ลองคนเดียวก่อน opens a real room with twelve pretend students (`teach/pretend.js`) who play, vote, ask and answer from the teacher's own page. Scan with
a phone to be the thirteenth. Such a class is not counted in the statistics.

**Remote.** On the phone open /teach, ใช้มือถือนี้เป็นรีโมต, and type its six digits on the big screen. The phone then has the same big button, the whole answer
of the patient, what share voted right and whether it is worth letting them talk, and the questions, which go on the wall only from there. The digits are shown on
the phone and typed on the wall, so a class that reads them gains nothing: only the phone with the token gets the key, once.

**Links.** `/teach#set=poison` or `#set=t_para,t_pq` opens the page with those ticked, for another teacher. `/?dx=t_para,t_pq` is the same set to do alone at home.

**Afterwards** รายงานคาบ: who was there (with a student number if the teacher asked for it, and checked against a list of the class that is pasted in and never leaves the browser), what went wrong, what the students thought
of it, the scores as a CSV, and three homeworks that can follow: the two patients that went worst, new patients with the same complaint, the whole set for whoever was not there.
Classes that were taught stay listed in that browser (`past.js`, numbers only), and from two classes and 20 students on a patient says how other classes did (`pop()` in `room.php`).

**Without a net in the middle of a class** a red line says so, and after a few seconds offers สอนต่อแบบจอเดียว: the same patients from where the class was, on this one screen. The room waits, the first page leads back into it.

**A network that blocks coderama.online.** Some hospitals block addresses that are only weeks old. `coderama.prawees.com/teach` is the same page and the same rooms; the code on the wall then names that address, and phones
that can reach the new one are sent on to it (`public/moved.html`). The how-to on the page says so.

The teacher's page may be closed or reloaded in the middle: it builds everything again from the room's log. The key of the room is in that browser only.

### Why it works like this

- The names are covered and the talking comes first because of peer instruction: people who see the graph go with the crowd, and the discussion helps most when
  roughly 30 to 80 percent are right. The wall never says how many are right, the remote does.
- Points for speed are small, the clock is only cut for the last few, answers can be changed until the page turns, big type on the wall: what students complain
  about in reviews of Kahoot is time pressure, fixed answers, unreadable text and bad Wi-Fi.
- The wall shows the best and the ones who climbed, never the last. Phones tell everybody their own place.
- A question carries no name: `room.php` writes it down without the player, and only counts how many somebody has asked (six at most).

## One screen, no phones

จอเดียว in the side panel (`teach/desk.js`), or จอเดียว on any patient. Students say what they want to examine, send or give, the teacher touches it, everybody sees what comes back.
What they think of is struck out one by one. At the end the same answer as in a class, with questions to go on with, and after patients with the same complaint the table that puts them side by
side. It works on a tablet and on a phone held sideways, and it never asks the server anything.

## Homework

การบ้าน in the side panel (`teach/home.js`, students `js/hw.js`, server `hnew hget hsend hlog hset`). A link `/?hw=k3m9x2`, open for 3 to 30 days. Students play when they like and as often as they
like; the teacher sees who has done it, the first try and the best, and where most went wrong. With student numbers the page says who of the class has not done it yet.
  A press on somebody's score shows their way through that patient, try after try: what was looked at, sent and given, after how many seconds (`path()` in `home.js`).

- Whoever has never worked out a patient on that phone is offered the practice patient first (`fresh()` in `hw.js`). He is not counted. Otherwise the first try would measure who knows the buttons, and a
  class would look better afterwards than it was.
- **Before and after** (`half`, `cut`, `CR.hwPart`): the set is cut in two halves of equal length, by the last digit of the student number one gets this half before the class and the other half after it.
  So nobody meets the same patient twice, and the page compares everybody with themselves: mean difference with its 95 percent interval (paired t), and a file without names or numbers.
- **Each patient as a question** (`items` in `home.js`): share that saved it, and how well it separates those who did well on the rest from those who did not. Only with three patients or more and from 15 students who did all of them on.
- What could not be sent for want of a net waits on the phone and goes when it can.
- The text for a chat ends in `openExternalBrowser=1`, which makes LINE open the link in the phone's own browser. What is done inside LINE's browser would not be there the next day in Safari.

## What a teacher can add

- **Sets that are kept**: เก็บชุดนี้ in the side panel, with a name, in this browser (`teach.sets`). They stand first among the ready-made ones.
- **A note** under an answer, for the own hospital ("here we start atropine at 2.4 mg"). It is shown on the wall and on the phones of that room or homework.
- **Own pictures** (`teach/pics.js`): a real EKG or film, shown on the wall once the answer is out and in the one-screen mode. They are kept in the browser (IndexedDB), drawn anew so that nothing a camera wrote
  into the file is left, and never sent anywhere. That is on purpose: most of them are of real patients.
- **An own patient** (`teach/make.js`, `js/own.js`, server `keep`, `own`): start from a patient that is close, change it, try it, keep it. It gets an id `u_` and eight hex digits and can be used like any other, by
  everybody who has the link. แก้จากเครื่องอื่น gives a second link `teach#mine=…` that carries the key: whoever has it can change the patient. Nothing in such a patient is ever run or put into a page as markup.
  Ids that begin with `u_` are not all teachers' own: the set about dark urine has `u_g6pd`, `u_tran` and so on. Always ask `CR.isOwn` (PHP `theirs`), never the first two letters.
- **On paper** (`teach/paper.js`): a plan (aims, times, every patient with answer and questions), a sheet for students, the table side by side. Printed by the browser, or copied as text.

## Reading and signing

`/teach#check=poison`, or ช่วยตรวจเนื้อหา at the top of the page (`teach/check.js`): a clinician goes through the patients one after the other and says it is right or writes what is wrong. Everything goes to `notes.jsonl`. The author opens
`/teach#inbox=` and the key, sees what came in, and lets a name appear under a patient only after the reader agreed to that. What was agreed to is remembered with a fingerprint of the text, so a
patient that was changed afterwards says so. The poison centre's number (1367) stands under every poisoned patient, `CR.toxLine`.

## Where things live

- `public/game/data/dx.js`, `dx2.js`, `dx3.js`, `dx4.js` the 70 patients, 14 sets of five. The comment at the top of each explains every field. A set shares one complaint and
  the same ten treatments, so the buttons give nothing away.
- `public/game/js/look.js`, `look2.js`, `look3.js` what a finding looks like up close (`CR.lens`) and what a test looks like (`CR.doc`).
- `public/game/js/dx.js` playing one, the points, the page at the end, the list. `js/exam.js` with `data/nl.js` the exam, `js/hw.js` homework, `js/own.js` teachers' own patients.
- `public/game/js/room.js` the phone in a room. `public/room.php` the server.
- `public/teach.html` with `public/game/teach/` the teacher's page: `teach.js` choosing patients, `class.js` the class, `desk.js` one screen, `home.js` homework, `paper.js` what is printed, `make.js` own
  patients, `pics.js` own pictures, `check.js` reading and signing, `past.js` classes that were taught, `pretend.js` pretend students. `qr.js` draws the QR, no library. Its folder is not called `teach`, because
  that would hide the address `/teach`.
- `public/game/data/teach.js` departments and complaints of all 116 patients, `data/guide.js` aims and questions for the plan (only the teacher's page loads it).
- `public/sw.js` lets the game and `/teach` open without a net once they have been opened with one. `scripts/stamp-game.mjs` writes its list of files. Its last comment says how to get rid of it.
- `public/privacy.html` what is kept, where and how long. `sweep()` in `room.php` keeps those promises. Change both together.

## The server

One PHP file, no database, no accounts. Everything is in `~/coderama-rooms` on the host, outside the web space and outside the
folder that a deploy replaces. The comment at the top of `room.php` lists the files.

- A room takes up to 300 people and is deleted a day after it was made, names included. Nobody is asked for a real name. A student number is asked for only if the teacher ticked that.
- Homework is deleted 60 days after it was due, or when the teacher deletes it. A teacher's own patient goes when nobody has used it for 400 days.
- What stays is `stats.jsonl`: per class and patient how many played, the average, the share that voted right and what they gave first. No names, no addresses.
- `pub.json` is what the phones know. Its `x` belongs to the two pages, the server does not look into it: `re` (vote again until), `ask` (a question to the room),
  `call` (whose name is up), `q` (a question on the wall), `qd` (which questions are answered). The teacher's page changes it with `put`, and `go` clears what belonged to
  the page before. Two screens may run one room: `was` keeps the slower one from turning a page back.
- **Not too many questions.** A class on hospital Wi-Fi is one address to the world, and the host's network shuts an address out for some
  minutes (403 for the whole site) when it asks too much. On 29 December 120 people behind one address were fine at about 70 questions a
  second, 296 at once were shut out. So `pace()` in `room.php` keeps a whole room under about 45 a second: every 1.2 seconds up to 55 people,
  2.6 at 120, 6.6 at 300, half as often while a phone is busy with the patient. The countdown before a patient grows with it, so that everybody
  has heard before it ends. Everything small (a hop, a vote, got it or lost, an answer to the room, a question) travels with the next question, `tell()` in
  `js/room.js` and `hear()` in `room.php`, so a class that votes knocks no more often than one that waits.
  It is base64, so that no filter in front of the server stumbles over a word in a question, and a message that is refused all the same is left out of every other
  question and dropped after eight tries: one odd word must not cut a phone off from its class.
- For the same reason the packed site has one script and one stylesheet per page (`scripts/stamp-game.mjs`): a phone asks for 6 things, not 31. Both lie there a second time as `.br`, packed when the site is built, and
  `.htaccess` hands those out: 270 KB for a phone that joins, where the host's own compression made 550.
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
- `dxcheck.js` (needs `serve.js`) every text of the 70 and of the practice patient fits on a 360 pixel phone and everything they point at exists. Run it after any text change.
- `dxsoak.js` (needs `serve.js`) plays all of them carefully, by guessing, harmfully and not at all, and prints the points.
- `api.js` (needs the PHP host) the server by itself: rooms, teams, homework, halves, own patients, notes, the inbox, what is deleted when. `NOTES_KEY=` the key in `notes.key` of the rooms folder for the
  inbox, `ROOMS=` that folder for the part about deleting. Without `ROOMS` it may meet the limit of 40 new homeworks an hour when it is run twice.
- `tools.js`, `extras.js` (need the PHP host) the teacher's page beyond the class: one screen, plan, handout, own patients, reading and signing, homework from both sides; pictures, order, teams, before and after,
  the second computer, the privacy page, and on the packed site everything without a net.
- `class.js` (needs the PHP host) a teacher, a remote, three phones and twenty bots play a whole class: points equal on both sides, votes before and after, questions
  without names, the word cloud, a phone closed in the middle, net gone, a double click, more patients, a name taken off the board, ending early, a teacher alone with
  pretend students. `B=` for another address.
- On the teacher's page never write a button anew while the class is answering: a click whose button (in Safari: whose text) is replaced under the finger is
  lost. `parts.draw` redraws graphs only, `word()` writes a text only when it changed.
- `walk.js name 1024 768 1 24` (needs the PHP host) pictures of every page at that size, for looking at them.
- `crowd.js 100 20` a hundred people for twenty seconds: how long the server takes to answer. Only against your own machine: on the real address a
  big crowd gets the sender shut out.
- `bots.js` students without a browser (their thinking is `teach/pretend.js`), `load.js` the data without a browser.

## Open

- Nobody has run it with a real class yet: not on a real iPhone, not on hospital Wi-Fi, not on a projector. Phone and teacher's page were played through
  in WebKitGTK, the engine of Safari, and in Chrome. On coderama.online itself a class of ten pretend students went from the lobby to
  the podium.
- Not tried with real people either: LINE's own browser on a phone, a teacher's pictures on a hospital computer that forbids storage, printing from Safari.
- After the 296 people of the test the host's network also asked browsers it did not know to prove that they are not robots, for some time that day.
  If a hospital ever meets that page, solving it once lets the phone in.
- The seizing set has the five diagnoses that a neurology teacher at Ramathibodi teaches. The patients and the wording are ours, and she has not seen
  them.
- Doses are for adults and follow the source named under each patient. Hospitals differ (which benzodiazepine, which antiseizure drug,
  which antivenom): the teacher should say so when it matters.
