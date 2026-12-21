"""Prepara los sonidos de la app a partir de grabaciones reales con licencia CC0.

Fuentes (todas CC0, dominio público):
  - Kenney "Interface Sounds"  -> clics, campanas, confirmaciones (kenney.nl)
  - Kenney "Sci-Fi Sounds"     -> cohetes, explosiones, campos de fuerza (kenney.nl)
  - Kenney "Impact Sounds"     -> golpes de madera, campanas, vidrio (kenney.nl)
  - Tsorthan Grove "Alien World" -> música de fondo (opengameart.org/content/alien-world)

Uso:
  python3 scripts/preparar_sonidos.py RUTA_A_LOS_ORIGINALES
donde RUTA contiene las carpetas  interface/  scifi/  impact/  y  musica/Alien World - Slow (Loop).ogg
Requiere numpy y ffmpeg. Convierte todo a WAV/MP3 porque iPhone no reproduce .ogg.
"""
import glob, os, subprocess, sys, wave
import numpy as np

SR = 44100
SRC = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sonidos')
os.makedirs(OUT, exist_ok=True)


def buscar(carpeta, nombre):
    r = glob.glob(os.path.join(SRC, carpeta, '**', nombre + '.*'), recursive=True)
    r = [x for x in r if x.endswith(('.ogg', '.wav'))]
    if not r:
        raise FileNotFoundError(nombre)
    return r[0]


def cargar(carpeta, nombre):
    """Lee un sonido original y lo deja en mono, 44.1 kHz, float."""
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', buscar(carpeta, nombre), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                       capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).copy()


def tono(y, semitonos):
    """Cambia la altura (y la duración) remuestreando, como acelerar o frenar una cinta."""
    f = 2 ** (semitonos / 12)
    n = int(len(y) / f)
    return np.interp(np.arange(n) * f, np.arange(len(y)), y).astype(np.float32)


def recorte(y, seg, fade=0.03):
    y = y[: int(SR * seg)].copy()
    n = min(len(y), int(SR * fade))
    if n:
        y[-n:] *= np.linspace(1, 0, n)
    return y


def entrada(y, seg):
    n = min(len(y), int(SR * seg))
    y = y.copy()
    y[:n] *= np.linspace(0, 1, n) ** 1.5
    return y


def salida(y, seg):
    n = min(len(y), int(SR * seg))
    y = y.copy()
    y[-n:] *= np.linspace(1, 0, n) ** 1.5
    return y


def mezcla(*partes):
    """partes: (inicio_seg, audio, ganancia)"""
    largo = max(int(SR * i) + len(y) for i, y, g in partes)
    out = np.zeros(largo, dtype=np.float32)
    for i, y, g in partes:
        a = int(SR * i)
        out[a:a + len(y)] += y * g
    return out


def guardar(nombre, y, pico=0.89):
    y = y - np.mean(y)
    y = y / (np.max(np.abs(y)) + 1e-9) * pico
    d = (y * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, nombre + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(d.tobytes())
    print('  %-10s %.2fs' % (nombre, len(y) / SR))


I = lambda n: cargar('interface', n)
S = lambda n: cargar('scifi', n)
M = lambda n: cargar('impact', n)

print('Efectos:')
guardar('toque', mezcla((0, I('click_001'), 1.0), (0, I('tick_004'), 0.6)))
guardar('boton', recorte(I('switch_002'), 0.5))
guardar('planeta', mezcla((0, recorte(M('impact_bell_heavy_003'), 0.9), 1.0), (0, recorte(I('pluck_002'), 0.9), 0.5)))
guardar('correcto', mezcla((0, I('confirmation_002'), 1.0), (0.12, recorte(tono(I('glass_004'), 5), 0.7), 0.5)))
guardar('incorrecto', mezcla((0, I('error_006'), 1.0), (0.0, recorte(M('impact_soft_heavy_001'), 0.4), 0.6)))

# Fanfarria de victoria: campanas reales a distintas alturas (do - mi - sol - do alto)
campana = recorte(M('impact_bell_heavy_002'), 1.0)
notas = [0, 4, 7, 12]
fan = [(i * 0.13, tono(campana, n), 0.9) for i, n in enumerate(notas)]
fan += [(0.6, recorte(tono(campana, n), 1.0), 0.55) for n in (0, 7, 12)]
fan += [(0.55, recorte(I('confirmation_004'), 1.2), 0.8)]
guardar('victoria', mezcla(*fan))

# Despegue: encendido grave + chorro del propulsor que va creciendo
motor = salida(entrada(recorte(S('thruster_fire_002'), 4.0), 1.6), 1.0)
grave = recorte(tono(S('space_engine_low_001'), -2), 4.0)
guardar('despegue', mezcla((0, S('low_frequency_explosion_001'), 0.7), (0.05, motor, 1.0), (0.2, salida(entrada(grave, 1.8), 1.0), 0.6)))

guardar('choque', mezcla((0, S('explosion_crunch_003'), 1.0), (0.02, S('low_frequency_explosion_000'), 0.9), (0.05, recorte(M('impact_metal_heavy_001'), 0.4), 0.5)))
guardar('parada', mezcla((0, recorte(M('impact_bell_heavy_000'), 1.5), 1.0), (0.1, recorte(tono(I('pluck_001'), 7), 1.0), 0.45)))

# Regalo sacudido: tres golpes de caja de madera
caja = M('impact_plank_medium_001')[: int(SR * 0.2)]
guardar('sacudir', mezcla((0, caja, 0.9), (0.11, tono(caja, 1), 0.8), (0.22, tono(caja, -1), 0.7)))

# Regalo abierto: tapa que se abre + lluvia de campanitas de vidrio que sube
vidrio = M('impact_glass_light_002')
lluvia = [(0.25 + i * 0.07, tono(vidrio, n), 0.6) for i, n in enumerate([0, 4, 7, 12, 16, 19, 24])]
guardar('regalo', mezcla((0, recorte(I('open_002'), 0.7), 0.9), *lluvia, (0.6, recorte(M('impact_bell_heavy_001'), 1.5), 0.8)))

# Para la sección 3D
guardar('zoom', recorte(I('maximize_004'), 0.7))
guardar('viaje', salida(entrada(recorte(S('thruster_fire_003'), 1.4), 0.35), 0.7))

print('Música:')
musica = glob.glob(os.path.join(SRC, 'musica', '*Slow*Loop*.ogg'))[0]
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', musica, '-af', 'loudnorm=I=-24:TP=-3:LRA=7', '-ac', '2', '-ar', '44100',
                '-codec:a', 'libmp3lame', '-b:a', '96k', os.path.join(OUT, 'musica.mp3')], check=True)
print('  musica.mp3')
