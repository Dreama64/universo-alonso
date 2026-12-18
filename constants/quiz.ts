export type Pregunta = {
  pregunta: string;
  opciones: string[];
  correcta: number; // índice de la opción correcta
  explicacion: string;
};

export const PREGUNTAS: Pregunta[] = [
  { pregunta: '¿Cuál es el planeta más grande del sistema solar?', opciones: ['Saturno', 'Júpiter', 'Neptuno', 'Tierra'], correcta: 1, explicacion: 'En Júpiter cabrían más de 1.300 Tierras.' },
  { pregunta: '¿Cuál es el planeta más caliente?', opciones: ['Mercurio', 'Marte', 'Venus', 'Júpiter'], correcta: 2, explicacion: 'Venus tiene una atmósfera tan gruesa que atrapa el calor: unos 465 °C.' },
  { pregunta: '¿Qué planeta es conocido como el planeta rojo?', opciones: ['Marte', 'Venus', 'Mercurio', 'Urano'], correcta: 0, explicacion: 'Su suelo tiene óxido de hierro, ¡básicamente está oxidado!' },
  { pregunta: '¿Cuántos planetas tiene el sistema solar?', opciones: ['7', '8', '9', '10'], correcta: 1, explicacion: 'Desde 2006 Plutón se considera un planeta enano.' },
  { pregunta: '¿Qué es el Sol?', opciones: ['Un planeta', 'Un cometa', 'Una estrella', 'Una galaxia'], correcta: 2, explicacion: 'El Sol es una estrella, y es la más cercana a la Tierra.' },
  { pregunta: '¿Cuánto tarda la luz del Sol en llegar a la Tierra?', opciones: ['1 segundo', 'Unos 8 minutos', '1 hora', '1 día'], correcta: 1, explicacion: 'La luz viaja a 300.000 km por segundo y tarda unos 8 minutos y 20 segundos.' },
  { pregunta: '¿Cómo se llama nuestra galaxia?', opciones: ['Andrómeda', 'Vía Láctea', 'Galaxia Sombrero', 'Nube de Magallanes'], correcta: 1, explicacion: 'Tiene entre 100 mil y 400 mil millones de estrellas.' },
  { pregunta: '¿Qué planeta tiene los anillos más famosos?', opciones: ['Júpiter', 'Urano', 'Saturno', 'Neptuno'], correcta: 2, explicacion: 'Todos los gigantes tienen anillos, pero los de Saturno son los más brillantes.' },
  { pregunta: '¿Quién fue la primera persona en pisar la Luna?', opciones: ['Yuri Gagarin', 'Neil Armstrong', 'Buzz Aldrin', 'Elon Musk'], correcta: 1, explicacion: 'Fue en 1969, con la misión Apolo 11.' },
  { pregunta: '¿Qué constelación se ve muy bien desde Chile y sirve para ubicar el sur?', opciones: ['La Osa Mayor', 'Orión', 'La Cruz del Sur', 'Casiopea'], correcta: 2, explicacion: 'La Cruz del Sur solo se ve bien desde el hemisferio sur y sirve para encontrar el polo sur.' },
  { pregunta: '¿Qué país tiene algunos de los mejores cielos del mundo para observar estrellas?', opciones: ['Chile', 'Inglaterra', 'Japón', 'Noruega'], correcta: 0, explicacion: 'El desierto de Atacama tiene cielos muy secos y despejados. Ahí están ALMA y el Paranal.' },
  { pregunta: '¿Qué planeta gira "acostado"?', opciones: ['Marte', 'Urano', 'Saturno', 'Venus'], correcta: 1, explicacion: 'Urano está inclinado casi 98°, probablemente por un choque gigante hace mucho tiempo.' },
  { pregunta: '¿Cuántas lunas tiene Marte?', opciones: ['0', '1', '2', '5'], correcta: 2, explicacion: 'Se llaman Fobos y Deimos, y son muy pequeñas.' },
  { pregunta: '¿Qué es un año luz?', opciones: ['Un tiempo', 'Una distancia', 'Una velocidad', 'Un tipo de estrella'], correcta: 1, explicacion: 'Es la distancia que recorre la luz en un año: unos 9,5 billones de km.' },
  { pregunta: '¿Qué hay en el centro de nuestra galaxia?', opciones: ['Un agujero negro gigante', 'El Sol', 'Un planeta enorme', 'Nada'], correcta: 0, explicacion: 'Se llama Sagitario A* y tiene la masa de 4 millones de soles.' },
  { pregunta: '¿Qué planeta tiene el volcán más alto del sistema solar?', opciones: ['Tierra', 'Venus', 'Marte', 'Mercurio'], correcta: 2, explicacion: 'El Monte Olimpo mide unos 22 km de alto.' },
  { pregunta: '¿Qué es la Estación Espacial Internacional (ISS)?', opciones: ['Un planeta', 'Un laboratorio que orbita la Tierra', 'Un cohete', 'Un telescopio en Chile'], correcta: 1, explicacion: 'Viven astronautas ahí y da una vuelta a la Tierra cada 90 minutos.' },
  { pregunta: '¿Qué planeta está más lejos del Sol?', opciones: ['Urano', 'Plutón', 'Neptuno', 'Saturno'], correcta: 2, explicacion: 'Plutón está más lejos, pero ya no se considera planeta.' },
  { pregunta: 'Si pesas 40 kg en la Tierra, ¿dónde pesarías más?', opciones: ['Luna', 'Marte', 'Júpiter', 'Mercurio'], correcta: 2, explicacion: 'En Júpiter pesarías unos 100 kg por su enorme gravedad.' },
  { pregunta: '¿Cómo se llama el telescopio espacial lanzado en 2021 que ve en infrarrojo?', opciones: ['Hubble', 'James Webb', 'Galileo', 'Kepler'], correcta: 1, explicacion: 'El James Webb puede ver galaxias que se formaron hace más de 13 mil millones de años.' },
  { pregunta: '¿De qué color son las estrellas más calientes?', opciones: ['Rojas', 'Amarillas', 'Azules', 'Naranjas'], correcta: 2, explicacion: 'Las azules pasan los 20.000 °C. Las rojas son las más "frías".' },
  { pregunta: '¿Cuál es la estrella más brillante del cielo de noche?', opciones: ['Sirio', 'Betelgeuse', 'La Estrella Polar', 'Antares'], correcta: 0, explicacion: 'Sirio está a solo 8,6 años luz y brilla muchísimo.' },
  { pregunta: '¿Qué le pasará al Sol cuando se le acabe el combustible?', opciones: ['Explotará como supernova', 'Se convertirá en gigante roja', 'Se volverá agujero negro', 'Nada'], correcta: 1, explicacion: 'Se hinchará como gigante roja y después quedará una enana blanca. Faltan unos 5.000 millones de años.' },
  { pregunta: '¿Cómo se llama la explosión de una estrella gigante?', opciones: ['Big Bang', 'Eclipse', 'Supernova', 'Cometa'], correcta: 2, explicacion: 'Una supernova puede brillar más que una galaxia entera por unas semanas.' },
  { pregunta: '¿Cuál es el sistema de estrellas más cercano al Sol?', opciones: ['Sirio', 'Alfa Centauri', 'Rigel', 'Orión'], correcta: 1, explicacion: 'Alfa Centauri está a unos 4,4 años luz y se ve muy bien desde Chile.' },
];
