"""Record Aunty Ada's sentences for Knowledge Village, Market Square, Green Farm, Safari Land, Storyland, Fun Park, the Little Cinema and the daily trip.

Reads every line from the content.ts files in src/school, src/market, src/farm, src/safari, src/story and src/fun and from src/cinema/videos.ts and src/trip/stamps.ts, and writes one mp3 per line to
public/assets/audio/school. Existing clips are kept, so a real recording saved
under the same name is never replaced. Delete a clip to record it again.

  pip install kokoro-onnx soundfile        (needs node 22.18+ and ffmpeg too)
  python tools/school-voice.py kokoro-v1.0.int8.onnx voices-v1.0.bin

The two model files are on the kokoro-onnx GitHub releases page (Apache 2.0).
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/assets/audio/school'
# the voice reads these Nigerian words wrongly unless they are spelled as they sound
SOUNDS = {'Abuja': 'Aboojah', 'Ada': 'Ahdah', 'Hausa': 'Howsa', 'Igbo': 'Eebo', 'Yoruba': 'Yorrooba', 'Kano': 'Kahno', 'jollof': 'jolloff', 'Jollof': 'Jolloff',
          'naira': 'nyrah', 'garri': 'gahree', 'Garri': 'Gahree', 'eba': 'ebbah', 'akara': 'ahkahrah', 'Akara': 'Ahkahrah',
          'agbada': 'ahgbahdah', 'gele': 'ghelleh', 'hijab': 'heejahb',
          'egusi': 'ehgoosee', 'Egusi': 'Ehgoosee', 'amala': 'ahmahlah', 'Amala': 'Ahmahlah', 'moi': 'moy', 'Moi': 'Moy', 'suya': 'sooyah', 'Suya': 'Sooyah', 'Eba': 'Ebbah', 'Yankari': 'Yahnkahree', 'Lekki': 'Lekkee', 'Ife': 'Eefeh', 'Musa': 'Moosah', 'Tobi': 'Tohbee', 'Zuma': 'Zoomah', 'Kano': 'Kahno', 'Zzzz': 'Zizz', 'shekere': 'shehkehreh', 'Shekere': 'Shehkehreh', 'danfo': 'dahnfoh', 'Durbar': 'Durbah',
          'Bauchi': 'Boughchee', 'Benin': 'Bineen', 'Lokoja': 'Lohkohjah', 'Benue': 'Behnweh', 'Osun': 'Ohshoon', 'Abeokuta': 'Ahbayohkootah', 'Olumo': 'Ohloomoh', 'Argungu': 'Ahrgoongoo',
          'Ogbunike': 'Ogbooneekay', 'Anambra': 'Ahnahmbrah', 'Calabar': 'Kalabar', 'Nok': 'Nock', 'Borno': 'Bornoh', 'Kainji': 'Kinejee', 'Obudu': 'Ohboodoo', 'Jos': 'Joss'}

js = """Promise.all([import('./src/school/content.ts'), import('./src/market/content.ts'), import('./src/farm/content.ts'), import('./src/safari/content.ts'), import('./src/story/content.ts'), import('./src/fun/content.ts'), import('./src/cinema/videos.ts'), import('./src/trip/stamps.ts')]).then(([school, ...places]) =>
  console.log(JSON.stringify([...new Set([...school.allLines(), ...places.flatMap(p => p.allLines())])].map(t => [t, school.clipName(t)]))))"""
lines = json.loads(subprocess.run(['node', '--no-warnings', '-e', js], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
assert len({name for _, name in lines}) == len(lines), 'two lines share a clip name'

OUT.mkdir(parents=True, exist_ok=True)
voice = Kokoro(sys.argv[1], sys.argv[2])
part, parts = (int(n) for n in sys.argv[3:5]) if len(sys.argv) > 4 else (0, 1)
for text, name in lines[part::parts]:
    target = OUT / f'{name}.mp3'
    if target.exists():
        continue
    spoken = re.sub(r'\b[A-Za-z]+\b', lambda m: SOUNDS.get(m[0], m[0]), text)
    spoken = re.sub(r'\bZ\b', 'zed', spoken)
    # this voice drops its Rs with British sounds; the built-in trimming cuts off word endings
    samples, rate = voice.create(spoken, voice='af_heart', speed=0.9, lang='en-us', trim=False)
    loud = np.flatnonzero(np.abs(samples) > 0.004)
    samples = samples[max(0, loud[0] - rate // 20):loud[-1] + rate // 6]
    with tempfile.NamedTemporaryFile(suffix='.wav') as wav:
        soundfile.write(wav.name, samples, rate)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav.name, '-ac', '1', '-b:a', '40k', target], check=True)
