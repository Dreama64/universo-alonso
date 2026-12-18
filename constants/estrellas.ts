// Datos aproximados y redondeados, pensados para niños.

export type EstrellaTam = { id: string; nombre: string; tipo: string; radioSoles: number; color: string; dato: string };

// Para el comparador de tamaños (radio comparado con el Sol)
export const TAMANOS: EstrellaTam[] = [
  { id: 'proxima', nombre: 'Próxima Centauri', tipo: 'Enana roja', radioSoles: 0.15, color: '#FF6B4A', dato: 'Es la estrella más cercana al Sol y es tan chica que no se ve sin telescopio.' },
  { id: 'sol', nombre: 'El Sol', tipo: 'Enana amarilla', radioSoles: 1, color: '#FFD34D', dato: 'Nuestra estrella. En él cabrían más de un millón de Tierras.' },
  { id: 'sirio', nombre: 'Sirio', tipo: 'Estrella blanca', radioSoles: 1.7, color: '#DCE8FF', dato: 'La estrella más brillante del cielo de noche.' },
  { id: 'rigel', nombre: 'Rigel', tipo: 'Supergigante azul', radioSoles: 79, color: '#9CC2FF', dato: 'Brilla unas 100.000 veces más que el Sol.' },
  { id: 'antares', nombre: 'Antares', tipo: 'Supergigante roja', radioSoles: 680, color: '#FF7A45', dato: 'Si estuviera en lugar del Sol, se tragaría hasta la órbita de Marte.' },
  { id: 'betelgeuse', nombre: 'Betelgeuse', tipo: 'Supergigante roja', radioSoles: 760, color: '#FF8A55', dato: 'Está al final de su vida: algún día explotará como supernova.' },
];

export type EstrellaCielo = { nombre: string; constelacion: string; aniosLuz: number; color: string; dato: string };

// Estrellas brillantes que se ven bien desde Chile
export const CIELO_CHILE: EstrellaCielo[] = [
  { nombre: 'Alfa Centauri', constelacion: 'Centauro', aniosLuz: 4.4, color: '#FFE9A8', dato: 'Es el sistema de estrellas más cercano. Desde Europa casi no se ve, ¡pero desde Chile sí!' },
  { nombre: 'Sirio', constelacion: 'Can Mayor', aniosLuz: 8.6, color: '#DCE8FF', dato: 'La más brillante de la noche. En verano aparece cerca de las Tres Marías.' },
  { nombre: 'Achernar', constelacion: 'Erídano', aniosLuz: 140, color: '#B9D2FF', dato: 'Gira tan rápido que está achatada, como una pelota aplastada.' },
  { nombre: 'Canopus', constelacion: 'Quilla', aniosLuz: 310, color: '#FFF6E0', dato: 'La segunda más brillante del cielo. Las naves espaciales la usan para orientarse.' },
  { nombre: 'Acrux', constelacion: 'Cruz del Sur', aniosLuz: 320, color: '#C9DBFF', dato: 'La estrella del pie de la Cruz del Sur, que apunta hacia el polo sur.' },
  { nombre: 'Antares', constelacion: 'Escorpión', aniosLuz: 550, color: '#FF7A45', dato: 'Es el "corazón rojo" del Escorpión. Se ve alta en las noches de invierno.' },
  { nombre: 'Betelgeuse', constelacion: 'Orión', aniosLuz: 550, color: '#FF8A55', dato: 'El "hombro" rojo de Orión. Si explota, se vería incluso de día.' },
  { nombre: 'Rigel', constelacion: 'Orión', aniosLuz: 860, color: '#9CC2FF', dato: 'El "pie" azul de Orión. Desde Chile, Orión se ve de cabeza.' },
];

// Colores y temperaturas (Kelvin aproximados)
export const COLORES_TEMP = [
  { color: '#FF6B4A', nombre: 'Roja', temp: '3.000 °C', ejemplo: 'Antares, Betelgeuse' },
  { color: '#FFA54D', nombre: 'Naranja', temp: '4.500 °C', ejemplo: 'Arturo' },
  { color: '#FFD34D', nombre: 'Amarilla', temp: '5.500 °C', ejemplo: 'El Sol' },
  { color: '#F4F7FF', nombre: 'Blanca', temp: '9.000 °C', ejemplo: 'Sirio' },
  { color: '#9CC2FF', nombre: 'Azul', temp: '25.000 °C', ejemplo: 'Rigel' },
];

export type Etapa = { nombre: string; texto: string; color: string; tam: number; brillo?: boolean; especial?: 'nube' | 'explosion' | 'agujero' | 'anillo' };

export const VIDA_SOL: Etapa[] = [
  { nombre: 'Nube de gas', texto: 'Todo empieza en una nube gigante de gas y polvo llamada nebulosa.', color: '#7C5CFF', tam: 60, especial: 'nube' },
  { nombre: 'Protoestrella', texto: 'La gravedad aprieta la nube hasta que se calienta en el centro.', color: '#FF9B6B', tam: 26 },
  { nombre: 'Estrella', texto: 'Se enciende y brilla durante miles de millones de años. Aquí está el Sol ahora.', color: '#FFD34D', tam: 30, brillo: true },
  { nombre: 'Gigante roja', texto: 'Cuando se le acaba el combustible, se hincha enormemente. Al Sol le pasará en unos 5.000 millones de años.', color: '#FF6B4A', tam: 62, brillo: true },
  { nombre: 'Nebulosa planetaria', texto: 'Suelta sus capas de afuera y forma un anillo de gas de colores.', color: '#4DE3FF', tam: 56, especial: 'anillo' },
  { nombre: 'Enana blanca', texto: 'Queda un núcleo chiquito, del tamaño de la Tierra, que se va enfriando.', color: '#F4F7FF', tam: 10, brillo: true },
];

export const VIDA_GIGANTE: Etapa[] = [
  { nombre: 'Nube de gas', texto: 'Una nube muy grande puede formar una estrella gigante.', color: '#7C5CFF', tam: 60, especial: 'nube' },
  { nombre: 'Estrella gigante', texto: 'Es enorme, azul y muy caliente. Vive poco: solo unos millones de años.', color: '#9CC2FF', tam: 40, brillo: true },
  { nombre: 'Supergigante roja', texto: 'Se hincha hasta ser cientos de veces más grande que el Sol.', color: '#FF6B4A', tam: 72, brillo: true },
  { nombre: '¡Supernova!', texto: 'Explota con tanta fuerza que por unas semanas brilla más que una galaxia entera.', color: '#FFF3B0', tam: 78, especial: 'explosion' },
  { nombre: 'Estrella de neutrones', texto: 'Si no era tan grande, queda una bolita de unos 20 km que pesa más que el Sol.', color: '#B9D2FF', tam: 8, brillo: true },
  { nombre: 'Agujero negro', texto: 'Si era gigantesca, se aplasta tanto que ni la luz puede escapar.', color: '#000000', tam: 34, especial: 'agujero' },
];

export const DATOS_ESTRELLAS = [
  'Hay más estrellas en el universo que granos de arena en todas las playas de la Tierra.',
  'Cuando miras una estrella, la ves como era en el pasado: su luz tardó años en llegar.',
  'Las estrellas no titilan de verdad: es el aire de la Tierra el que mueve su luz.',
  'El Sol es una estrella común y corriente; hay estrellas mucho más grandes y mucho más chicas.',
  'En el desierto de Atacama se ven tantas estrellas que la Vía Láctea hace sombra.',
];
