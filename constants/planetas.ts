export type Planeta = {
  id: string;
  nombre: string;
  emoji: string;
  color: string;
  colorAnillo?: string;
  tipo: string;
  // gravedad comparada con la Tierra (Tierra = 1)
  gravedad: number;
  // años terrestres que tarda en dar una vuelta al Sol
  anio: number;
  diametroKm: number;
  distanciaSolMkm: number; // millones de km
  lunas: string;
  dia: string;
  temperatura: string;
  datoCurioso: string;
  // para el dibujo
  radioDibujo: number;
};

export const PLANETAS: Planeta[] = [
  {
    id: 'mercurio', nombre: 'Mercurio', emoji: '🌑', color: '#B5A89A', tipo: 'Rocoso',
    gravedad: 0.38, anio: 0.2408, diametroKm: 4879, distanciaSolMkm: 58, lunas: '0',
    dia: '176 días terrestres', temperatura: 'de -180 °C a 430 °C',
    datoCurioso: 'Es el planeta más rápido: da la vuelta al Sol en solo 88 días.',
    radioDibujo: 4,
  },
  {
    id: 'venus', nombre: 'Venus', emoji: '🟡', color: '#E8C27A', tipo: 'Rocoso',
    gravedad: 0.91, anio: 0.6152, diametroKm: 12104, distanciaSolMkm: 108, lunas: '0',
    dia: '243 días terrestres', temperatura: 'unos 465 °C',
    datoCurioso: 'Es el planeta más caliente, aunque no es el más cercano al Sol. ¡Y gira al revés!',
    radioDibujo: 6,
  },
  {
    id: 'tierra', nombre: 'Tierra', emoji: '🌍', color: '#3D8BFF', tipo: 'Rocoso',
    gravedad: 1, anio: 1, diametroKm: 12742, distanciaSolMkm: 150, lunas: '1',
    dia: '24 horas', temperatura: 'promedio de 15 °C',
    datoCurioso: 'Es el único planeta conocido con océanos de agua líquida en la superficie... y con Alonso.',
    radioDibujo: 6.5,
  },
  {
    id: 'marte', nombre: 'Marte', emoji: '🔴', color: '#E0603A', tipo: 'Rocoso',
    gravedad: 0.38, anio: 1.8808, diametroKm: 6779, distanciaSolMkm: 228, lunas: '2',
    dia: '24 h 37 min', temperatura: 'promedio de -60 °C',
    datoCurioso: 'Tiene el volcán más grande del sistema solar: el Monte Olimpo, casi 3 veces más alto que el Everest.',
    radioDibujo: 5,
  },
  {
    id: 'jupiter', nombre: 'Júpiter', emoji: '🟠', color: '#D9A066', tipo: 'Gigante gaseoso',
    gravedad: 2.53, anio: 11.862, diametroKm: 139820, distanciaSolMkm: 778, lunas: 'más de 90',
    dia: '10 horas', temperatura: 'unos -110 °C',
    datoCurioso: 'Su Gran Mancha Roja es una tormenta más grande que la Tierra que lleva siglos girando.',
    radioDibujo: 12,
  },
  {
    id: 'saturno', nombre: 'Saturno', emoji: '🪐', color: '#E6CF8F', colorAnillo: '#C9B37A', tipo: 'Gigante gaseoso',
    gravedad: 1.07, anio: 29.457, diametroKm: 116460, distanciaSolMkm: 1430, lunas: 'más de 270',
    dia: '10 h 34 min', temperatura: 'unos -140 °C',
    datoCurioso: 'Es tan liviano para su tamaño que flotaría en una piscina gigante de agua.',
    radioDibujo: 10,
  },
  {
    id: 'urano', nombre: 'Urano', emoji: '🔵', color: '#7FDBEA', tipo: 'Gigante de hielo',
    gravedad: 0.9, anio: 84.011, diametroKm: 50724, distanciaSolMkm: 2870, lunas: '28',
    dia: '17 horas', temperatura: 'unos -195 °C',
    datoCurioso: 'Gira acostado, como una pelota rodando por el suelo.',
    radioDibujo: 8,
  },
  {
    id: 'neptuno', nombre: 'Neptuno', emoji: '🔷', color: '#4B6FE8', tipo: 'Gigante de hielo',
    gravedad: 1.14, anio: 164.79, diametroKm: 49244, distanciaSolMkm: 4500, lunas: '16',
    dia: '16 horas', temperatura: 'unos -200 °C',
    datoCurioso: 'Tiene los vientos más rápidos del sistema solar: ¡más de 2.000 km/h!',
    radioDibujo: 8,
  },
];

// Otros mundos para la calculadora de peso
export const EXTRAS_PESO = [
  { id: 'luna', nombre: 'Luna', emoji: '🌕', gravedad: 0.166 },
  { id: 'pluton', nombre: 'Plutón', emoji: '🤍', gravedad: 0.063 },
  { id: 'sol', nombre: 'Sol', emoji: '☀️', gravedad: 27.9 },
];
