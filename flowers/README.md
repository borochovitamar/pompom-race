# משחק הפרחים

- `index.html`: the whole game. `firebase-config.js`: the database for online rooms, shared with the pompom game.
- `img/`: flower pictures. `t<colour>-<kind>` is a closed tulip, `o<colour>-<kind>` an open flower.
- `tools/`: how the pictures are made. With Python 3.11, `pip install bpy==4.5.18 pillow`, then:

      python tools/flowers.py png 400 64 t0-0 o0-0 ...
      python tools/to_webp.py png img
