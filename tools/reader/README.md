# How the pharmacist cat learned to read

This is the cat in ลายมือแมว (`#khian`), where the player writes drug names with a finger and the cat reads them. `public/arcade/js/reader.js` runs a small network in the browser. This folder holds everything used to train it. You only need this if you want a better reader. Adding a drug to the game needs no training.

The first version was trained on scans of letters from paper forms and on fonts, and on a real phone it read almost nothing right. A finger writes bigger, runs out of room, goes on underneath and trails off into a wave. This is the second version. Its training words are written the way a thumb on glass writes.

## What it does

1. `ink.py`, and the same code in `reader.js`: a word that went on underneath is put behind the first line, an underline is dropped, the climb of the line is taken out. The bulk of the word then fills a 192 by 32 picture, whatever its size and shape were.
2. A convolutional network turns the picture into 48 columns with probabilities for 28 signs: a to z, "something follows that nobody can read", and "nothing new".
3. A CTC forward pass scores every drug on the list. A word may stop after half its letters, for a price.
4. In doubt the cat favours the drug that the office is waiting for (`DUE`). It cannot turn a scribble or a clearly different word into it.
5. If the best drug explains the ink much worse than free spelling does, the cat gives up. The limit is `WM.LEGIBLE`.

The network has 230,316 numbers, stored as int8 (322 KB, 239 KB zipped). One word takes about 0.08 seconds on a laptop-class core.

## Training data

| Source | Used for | Licence |
|---|---|---|
| Letters by real writers on paper, EMNIST split by writer (NIST Special Database 19), from TensorFlow Federated | 36% of the words | US government data |
| Handwriting fonts from Google Fonts, see `getfonts.py` for the list | 22% | OFL or Apache 2.0 |
| The game's own single-stroke letters, joined up | 22% | this repository |
| 2,226 single letters written on glass, from MathWriting (2024) by Google Research, link inside `mw.py` | 20% | **CC BY-NC-SA 4.0** |

MathWriting may not be used commercially. The game is free. If it ever earns money, train again without that source: set its share in `hand.py` (`p=[.36,.22,.2,.22]`) to 0.

`hand.py` writes words with these letters. They get squeezed at the edge, pile up, or go on underneath. The end may turn into a wave, a line, loops or a mess. 384,000 words were used, 8 passes, about 70 minutes on four CPU cores.

## Accuracy

`check.py` and `check.js`: the game's own code, on letters, writers and fonts that the network never saw. The last column is the first version on the same words.

| Handwriting (words) | Right drug | Wrong drug | Gave up | First version, right |
|---|---|---|---|---|
| Finger letters, tidy (177) | 97% | 2% | 1% | 83% |
| Finger letters, hurried (177) | 98% | 2% | 0% | 72% |
| Paper letters, tidy (177) | 95% | 2% | 3% | 77% |
| Paper letters, hurried (177) | 99% | 1% | 0% | 76% |
| Joined pen, hurried (118) | 97% | 1% | 3% | 69% |
| Fonts (118) | 91% | 8% | 2% | 68% |
| Finger, half the word, then a wave (177) | 98% | 2% | 1% | 72% |
| Paper, half the word, then a mess (177) | 97% | 1% | 3% | 82% |
| Finger, big, on two lines (177) | 94% | 2% | 4% | 14% |
| Finger, stopped halfway (177) | 95% | 2% | 3% | |
| Finger, all capitals (177) | 100% | 0% | 0% | |
| Meaningless scribbles (120) | 0% | 4% | 96% | |

Not told which drug is due (`node check.js 0`), the cat gets 88 to 98% right on the same words.

Typical mistakes are real look-alikes: Prednisolone read as Prednisone, Chlorpheniramine as Chlorpromazine.

**Limits.** The test words are put together by a program from real single letters. No real person wrote whole drug names for this test. The rule in steps 3 to 5 was chosen on these same words, so expect a little less on new ones. Real players will do worse than this table. Samples from real players, with their consent, would be the best next step.

## Doing it again

Needs Python 3 with `numpy opencv-python-headless pillow h5py scikit-image tensorflow`, and Node for two small scripts. No GPU.

```
cd tools/reader
python3 getfonts.py                  # 1. fonts/train and fonts/held
mkdir -p data/emnist                 # 2. put the unpacked fed_emnist.tar.bz2 here (link inside prep.py)
python3 prep.py                      #    strokes for every letter
python3 mw.py                        # 3. put mathwriting-2024.tgz into data/ first (link inside)
node pen.js                          # 4. the game's own letters
for p in $(seq 0 23); do python3 gen.py $p 16000; done   # 5. 384,000 words. Run four at a time
python3 train.py cat 8 24            # 6. 8 passes over 24 parts
python3 export.py data/cat.weights.h5   # 7. writes public/arcade/data/reader-weights.js
python3 check.py && node check.js    # 8. the table above
```

`fonts/` and `data/` are ignored by git.
