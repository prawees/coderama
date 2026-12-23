# How the pharmacist cat learned to read

This is the cat in เขียนเองบ้าง (`#khian`), where the player writes and the cat reads. `public/arcade/js/reader.js` runs a small network in the browser. This folder holds everything used to train it. You only need this if you want a better reader. Adding a drug to the game needs no training.

## What it does

1. The finger strokes are drawn into a 160 by 32 image with a constant pen width.
2. A convolutional network turns the image into 40 columns of letter probabilities (a to z, plus "nothing here").
3. A CTC forward pass scores every drug on the list against those columns. A word may stop halfway and end in a squiggle, for a price per missing letter.
4. If the best drug explains the ink much worse than free spelling does, the cat gives up. The limit is `WM.LEGIBLE`.

The network has 83,923 parameters, stored as int8 in 119 KB.

## Training data

| Source | Used for | Licence |
|---|---|---|
| Letters by real writers, EMNIST split by writer (NIST Special Database 19), from TensorFlow Federated | most of the letter shapes | US government data |
| Handwriting fonts from Google Fonts, see `getfonts.py` for the list | joined and unusual letter shapes | OFL or Apache 2.0 |

`strokes.py` traces scanned letters back into pen strokes, because the game records strokes and not photos. `synth.py` then writes words with them: letters are spaced, slanted, joined, squeezed and shaken, and some strokes go missing. Training used 60 fonts and 897 writers. Another 12 fonts and 160 writers were kept out for testing.

There is no real phone handwriting in the training data. That is the largest gap in the evidence below.

## Accuracy

Measured with `check.py` and `check.html`, using the game's own code. Every letter comes from writers or fonts the network never saw.

| Handwriting (words tested) | Right drug | Wrong drug | Gave up |
|---|---|---|---|
| Calm (180) | 98% | 0% | 2% |
| Rushed (180) | 97% | 1% | 2% |
| Wild (180) | 82% | 11% | 7% |
| Handwriting fonts (180) | 95% | 2% | 3% |
| First three quarters of the word only (180) | 92% | 4% | 4% |
| Half the word, then a squiggle (180) | 86% | 6% | 8% |
| 30 drugs it never trained on, rushed (180) | 95% | 3% | 2% |
| Meaningless scribbles (150) | 0% | 31% | 69% |

Typical mistakes are real look-alike pairs: Quinidine read as Quinine, Celebrex as Cerebyx. The figures come from one run of 1,410 words, so read them as roughly plus or minus 5 points.

"Gave up" is a correct outcome for scribbles and a loss for everything else.

The words are assembled by a program from real letters. Real people writing on glass under time pressure will be messier than "rushed". Someone should collect real samples, with consent, and add them as a test set.

## Doing it again

Needs Python 3 with `numpy opencv-python-headless pillow h5py scikit-image jax optax`. No GPU. It was last run on Python 3.13 with four CPU cores.

```
cd tools/reader
python3 getfonts.py                 # 1. fonts/train and fonts/held
mkdir -p data/emnist                # 2. put the unpacked fed_emnist.tar.bz2 here (link inside prep.py)
python3 prep.py                     #    strokes for every letter
python3 gen.py 40                   # 3. 320,000 synthetic words
python3 train.py 30 none 4e-3 99999 # 4. 30 minutes, the setting that gave the shipped weights
python3 export.py                   # 5. writes public/arcade/data/reader-weights.js
python3 check.py                    # 6. then open check.html in a browser
```

`fonts/` and `data/` are ignored by git.
