"""Genera todos los sonidos de la app (100% sintetizados, sin derechos de autor).

Uso:  python3 scripts/generar_sonidos.py
Requiere numpy y ffmpeg (para la música en mp3).
"""
import os, subprocess, wave
import numpy as np

SR = 22050
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sonidos')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(42)


def t(seg):
    return np.arange(int(SR * seg)) / SR


def env(n, a=0.005, r=0.1, total=None):
    """Envolvente ataque / caída exponencial."""
    x = np.arange(n) / SR
    total = total or n / SR
    e = np.minimum(1, x / max(a, 1e-4))
    e *= np.exp(-x / max(r, 1e-4))
    fade = np.clip((total - x) / 0.01, 0, 1)
    return e * fade


def tono(f, seg, forma='sine', a=0.005, r=0.2, vol=1.0):
    x = t(seg)
    fase = 2 * np.pi * np.cumsum(np.broadcast_to(f, x.shape)) / SR if np.ndim(f) else 2 * np.pi * f * x
    if forma == 'sine':
        y = np.sin(fase)
    elif forma == 'tri':
        y = 2 / np.pi * np.arcsin(np.sin(fase))
    elif forma == 'square':
        y = np.tanh(4 * np.sin(fase)) * 0.6
    return y * env(len(x), a, r, seg) * vol


def campana(f, seg=1.0, vol=1.0):
    return (tono(f, seg, r=seg / 3, vol=vol) + tono(f * 2.01, seg, r=seg / 6, vol=0.35 * vol)
            + tono(f * 3.02, seg, r=seg / 10, vol=0.15 * vol))


def mezclar(partes, seg):
    out = np.zeros(int(SR * seg))
    for inicio, y in partes:
        i = int(inicio * SR)
        y = y[: len(out) - i]
        out[i:i + len(y)] += y
    return out


def ruido(seg):
    return rng.uniform(-1, 1, int(SR * seg))


def pasa_bajos(y, alfa):
    out = np.empty_like(y)
    acc = 0.0
    a = np.broadcast_to(alfa, y.shape)
    for i in range(len(y)):
        acc += a[i] * (y[i] - acc)
        out[i] = acc
    return out


def guardar(nombre, y, vol=0.8):
    y = y / (np.max(np.abs(y)) + 1e-9) * vol
    datos = (y * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, nombre + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(datos.tobytes())


NOTA = lambda n: 440 * 2 ** ((n - 69) / 12)  # número MIDI a Hz

# --- Efectos ---
guardar('toque', tono(np.linspace(900, 1300, int(SR * 0.07)), 0.07, r=0.03), 0.5)

guardar('planeta', mezclar([(0, campana(NOTA(84), 0.6)), (0.07, campana(NOTA(91), 0.6, 0.7))], 0.7), 0.55)

guardar('correcto', mezclar([(i * 0.08, tono(NOTA(n), 0.35, 'tri', r=0.15)) for i, n in enumerate([72, 76, 79, 84])], 0.6), 0.65)

f = np.linspace(330, 150, int(SR * 0.45))
guardar('incorrecto', tono(f, 0.45, 'square', r=0.25) + tono(f * 1.01, 0.45, 'square', r=0.25), 0.5)

notas = [67, 72, 76, 79, 84]
fanfarria = [(i * 0.11, tono(NOTA(n), 0.5, 'tri', r=0.25)) for i, n in enumerate(notas)]
fanfarria += [(0.6, tono(NOTA(n), 1.0, 'tri', a=0.02, r=0.5, vol=0.6)) for n in [72, 76, 79, 84]]
fanfarria += [(0.6 + k * 0.06, campana(NOTA(96 + (k % 3) * 3), 0.3, 0.25)) for k in range(8)]
guardar('victoria', mezclar(fanfarria, 1.7), 0.7)

# despegue: rugido que crece + tono que sube
seg = 1.6
x = t(seg)
rugido = pasa_bajos(ruido(seg), 0.02 + 0.1 * x / seg) * np.minimum(1, x / 0.8) * np.clip((seg - x) / 0.5, 0, 1)
silbido = tono(np.linspace(200, 900, len(x)), seg, a=0.6, r=10, vol=0.25) * np.clip((seg - x) / 0.5, 0, 1)
guardar('despegue', rugido * 3 + silbido, 0.7)

# choque: explosión
seg = 1.1
x = t(seg)
boom = pasa_bajos(ruido(seg), 0.25 * np.exp(-x * 4) + 0.01) * np.exp(-x * 3.5)
golpe = tono(np.linspace(120, 40, len(x)), seg, r=0.25, vol=0.8)
guardar('choque', boom * 3 + golpe, 0.85)

guardar('parada', mezclar([(0, campana(NOTA(79), 1.0)), (0.12, campana(NOTA(84), 1.0)), (0.24, campana(NOTA(88), 1.2))], 1.5), 0.6)

sacudir = mezclar([(k * 0.07, pasa_bajos(ruido(0.05), 0.5) * env(int(SR * 0.05), 0.002, 0.015)) for k in range(4)], 0.35)
guardar('sacudir', sacudir, 0.45)

magia = [(k * 0.045, campana(NOTA(72 + [0, 4, 7, 12, 16, 19, 24, 28][k % 8] + 12 * (k // 8)), 0.5, 0.5)) for k in range(14)]
magia += [(0.7, tono(NOTA(n), 1.4, 'tri', a=0.05, r=0.7, vol=0.5)) for n in [60, 64, 67, 72]]
guardar('regalo', mezclar(magia, 2.2), 0.7)

guardar('boton', tono(NOTA(76), 0.12, 'tri', r=0.05) + tono(NOTA(83), 0.12, 'sine', r=0.04, vol=0.4), 0.45)

# --- Música de fondo: ambiente espacial en loop (32 s) ---
DUR = 32.0
largo = int(SR * (DUR + 4))
musica = np.zeros(largo)
acordes = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]  # Am F C G
for i, ac in enumerate(acordes * 2):
    inicio = i * 4.0
    n = int(SR * 6.0)
    x = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(x / 6.0, 0, 1)) ** 2
    for nota in ac:
        fr = NOTA(nota)
        y = (np.sin(2 * np.pi * fr * x) + 0.5 * np.sin(2 * np.pi * fr * 1.003 * x + 1)
             + 0.25 * np.sin(2 * np.pi * fr * 2 * x)) * e * 0.12
        a = int(inicio * SR)
        musica[a:a + n] += y[: largo - a]
penta = [69, 72, 74, 76, 79, 81, 84]
for k in range(26):
    inicio = rng.uniform(0, DUR - 1)
    y = campana(NOTA(int(rng.choice(penta))), 2.0, 0.12)
    a = int(inicio * SR)
    musica[a:a + len(y)] += y[: largo - a]
# eco simple
eco = int(SR * 0.42)
for _ in range(3):
    musica[eco:] += 0.35 * musica[:-eco]
# loop sin cortes: lo que sobra después de 32 s se suma al comienzo
cola = musica[int(SR * DUR):]
loop = musica[: int(SR * DUR)].copy()
loop[: len(cola)] += cola
guardar('_musica_tmp', loop, 0.5)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(OUT, '_musica_tmp.wav'),
                '-codec:a', 'libmp3lame', '-b:a', '64k', os.path.join(OUT, 'musica.mp3')], check=True)
os.remove(os.path.join(OUT, '_musica_tmp.wav'))
print('Sonidos listos en', os.path.abspath(OUT))
