#!/usr/bin/env python3
"""Records every line in lines.txt with the Kokoro voice (runs in CI, see .github/workflows/pages.yml).

  python3 voice/make.py --models DIR --cache DIR --out DIR

Writes voice-<hash>.bin (all clips, MP3, back to back) and voice.json (text -> [offset, length]).
Finished clips are kept in the cache folder, so only new or changed lines are recorded again.
To change the voice, set VOICE: af_heart, af_bella, af_nicole (American), bf_emma, bf_isabella (British), ...
"""
import argparse, hashlib, itertools, json, multiprocessing as mp, os, re, sys, urllib.request
from pathlib import Path

VOICE, SPEED, LANG, BITRATE = 'af_heart', 0.92, 'en-us', 48
RECIPE = 3   # raise when the sound processing below changes, to record everything again
URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
MODELS = {'kokoro-v1.0.onnx': '7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5',
          'voices-v1.0.bin': 'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d'}
# Words Kokoro gets wrong: what its dictionary makes of them -> how they should sound (IPA).
FIX = [('tʃəlˈæ', 'tˈuːlə'), ('kˈɪki', 'kˈiːki'), ('ˌɛmˌɛmˈɛm', 'mˈːː'), ('ˌɛsˌeɪtʃˈeɪtʃ', 'ʃˈːː'), ('həm', 'hˈʌm'),
       ('pˈɜːɹɚ', 'pˈɜːɹː'), ('lˈɛɾɚɹ ɐ ', 'lˈɛɾɚɹ ˈeɪ ')]
# Kokoro mumbles single words ("two" comes out as "sue"). Short lines are therefore spoken after a
# little sentence, which is cut off again at the pause between them.
LEAD, SHORT = 'Listen to this one. ', 16


def norm(t):
    """The same clean-up as norm() in voice.js."""
    t = re.sub('[“”"]', '', re.sub('[’‘]', "'", t.lower()))
    return re.sub(r'\s+', ' ', t).strip()


def expand(line):
    parts = []
    for p in re.split(r'(\{[^}]*\})', line):
        m = re.fullmatch(r'\{(\d+)\.\.(\d+)\}', p)
        parts.append([str(n) for n in range(int(m[1]), int(m[2]) + 1)] if m else p[1:-1].split('|') if p.startswith('{') else [p])
    return [''.join(c) for c in itertools.product(*parts)]


def read_lines(path):
    out = {}
    for raw in path.read_text(encoding='utf-8').splitlines():
        if raw.strip() and not raw.startswith('#'):
            for t in expand(raw.strip()):
                out.setdefault(norm(t), t)
    return out


def clip_name(text):
    recipe = [RECIPE, VOICE, SPEED, LANG, BITRATE, FIX, text] + ([LEAD] if len(text) <= SHORT else [])
    return hashlib.sha1(json.dumps(recipe).encode()).hexdigest() + '.mp3'


def after_lead(s, rate):
    """The part after the longest pause that starts 0.7-1.7 s into the recording (the end of LEAD)."""
    import numpy as np
    w = rate // 100
    level = np.sqrt(np.convolve(s ** 2, np.ones(w) / w, 'same'))[::w // 4]
    loud = np.where(level > .006)[0]
    gaps = [(b - a, b) for a, b in zip(loud, loud[1:]) if .7 < a * (w // 4) / rate < 1.7]
    size, end = max(gaps, default=(0, 0))
    return s[max(0, end * (w // 4) - rate // 20):] if size * (w // 4) / rate > .08 else None


def start(models):
    global K
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    o = ort.SessionOptions()
    o.intra_op_num_threads = 1
    K = Kokoro.from_session(ort.InferenceSession(str(models / 'kokoro-v1.0.onnx'), o, providers=['CPUExecutionProvider']), str(models / 'voices-v1.0.bin'))


def record(job):
    import lameenc, numpy as np
    text, path = job

    def say(t):
        ph = K.tokenizer.phonemize(t, LANG)
        for a, b in FIX:
            ph = ph.replace(a, b)
        s, rate = K.create(ph, voice=VOICE, speed=SPEED, lang=LANG, is_phonemes=True)
        return np.asarray(s, dtype=np.float32).flatten(), rate

    words, s = re.sub('^<n> ', '', text), None
    if len(text) <= SHORT:
        s, rate = say(LEAD + words + ('' if words[-1] in '.!?' else '.'))
        s = after_lead(s, rate)
        if s is None:
            print(f'no pause before {text!r}, recorded on its own', flush=True)
    if s is None:
        s, rate = say(words)
    loud = np.where(np.abs(s) > 0.012)[0]
    if not len(loud):
        raise RuntimeError(f'silent recording: {text!r}')
    s = s[max(0, loud[0] - int(.03 * rate)):loud[-1] + int(.09 * rate)]
    # the same loudness for every clip, without clipping the peaks
    voiced = s[np.abs(s) > 0.02]
    s = s * min(0.13 / float(np.sqrt((voiced ** 2).mean())), 0.95 / float(np.abs(s).max()))
    f = int(.012 * rate)
    s[:f] *= np.linspace(0, 1, f)
    s[-f * 3:] *= np.linspace(1, 0, f * 3)
    enc = lameenc.Encoder()
    enc.set_bit_rate(BITRATE); enc.set_in_sample_rate(rate); enc.set_channels(1); enc.set_quality(2); enc.silence()
    data = bytes(enc.encode((s * 32767).astype('<i2').tobytes()) + enc.flush())
    tmp = path.with_suffix('.tmp')
    tmp.write_bytes(data)
    tmp.rename(path)
    return text


def fetch_models(folder):
    folder.mkdir(parents=True, exist_ok=True)
    for name, sha in MODELS.items():
        f = folder / name
        if not f.exists():
            print('downloading', name, flush=True)
            urllib.request.urlretrieve(URL + name, f)
        if hashlib.sha256(f.read_bytes()).hexdigest() != sha:
            f.unlink()
            sys.exit(f'{name} does not have the expected checksum')


def main():
    ap = argparse.ArgumentParser()
    for a in ('--models', '--cache', '--out'):
        ap.add_argument(a, type=Path, required=True)
    ap.add_argument('--list', action='store_true', help='only count the lines')
    a = ap.parse_args()
    lines = read_lines(Path(__file__).with_name('lines.txt'))
    a.cache.mkdir(parents=True, exist_ok=True)
    jobs = [(t, a.cache / clip_name(t)) for t in lines.values()]
    todo = [j for j in jobs if not j[1].exists()]
    print(f'{len(jobs)} lines, {len(todo)} to record', flush=True)
    if a.list:
        return
    if todo:
        fetch_models(a.models)
        with mp.get_context('spawn').Pool(min(os.cpu_count() or 1, 4), start, (a.models,)) as pool:
            for i, _ in enumerate(pool.imap_unordered(record, todo, chunksize=4), 1):
                if i % 100 == 0 or i == len(todo):
                    print(f'recorded {i} of {len(todo)}', flush=True)
    index, blob = {}, bytearray()
    for (key, _), (_, path) in zip(lines.items(), jobs):
        data = path.read_bytes()
        index[key] = [len(blob), len(data)]
        blob += data
    a.out.mkdir(parents=True, exist_ok=True)
    for old in a.out.glob('voice-*.bin'):
        old.unlink()
    name = f'voice-{hashlib.sha256(blob).hexdigest()[:10]}.bin'
    (a.out / name).write_bytes(blob)
    (a.out / 'voice.json').write_text(json.dumps({'bin': name, 'lines': index}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    keep = {p.name for _, p in jobs}
    for f in a.cache.iterdir():
        if f.name not in keep:
            f.unlink()
    print(f'{name}: {len(blob) / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
