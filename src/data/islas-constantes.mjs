// Constantes de las siete islas usadas en la portada: selector de isla,
// servicio público de guaguas de cada isla y coordenadas de las cabeceras
// municipales para consultar el tiempo en Open-Meteo.

export const ISLAS = [
  { slug: 'Tenerife', nombre: 'Tenerife', icono: 'tenerife.svg' },
  { slug: 'Gran Canaria', nombre: 'Gran Canaria', icono: 'gran-canaria.svg' },
  { slug: 'Lanzarote', nombre: 'Lanzarote', icono: 'lanzarote.svg' },
  { slug: 'Fuerteventura', nombre: 'Fuerteventura', icono: 'fuerteventura.svg' },
  { slug: 'La Palma', nombre: 'La Palma', icono: 'la-palma.svg' },
  { slug: 'La Gomera', nombre: 'La Gomera', icono: 'la-gomera.svg' },
  { slug: 'El Hierro', nombre: 'El Hierro', icono: 'el-hierro.svg' },
];

// TITSA solo opera en Tenerife; las demás islas tienen su propio operador.
// En Gran Canaria, además, Las Palmas de Gran Canaria tiene red urbana propia.
export const BUSES_POR_ISLA = {
  'Tenerife': { nombre: 'TITSA', url: 'https://titsa.com/' },
  'Gran Canaria': {
    nombre: 'Global', url: 'https://guaguasglobal.com/',
    porMunicipio: { 'las palmas de gran canaria': { nombre: 'Guaguas Municipales', url: 'https://guaguas.com/' } },
  },
  'Lanzarote': { nombre: 'IntercityBus', url: 'https://arrecifebus.com/' },
  'Fuerteventura': { nombre: 'Tiadhe', url: 'https://www.tiadhe.com/' },
  'La Palma': { nombre: 'TILP', url: 'https://www.tilp.es/' },
  'La Gomera': { nombre: 'Guaguagomera', url: 'https://www.guaguagomera.com/' },
  'El Hierro': { nombre: 'Transhierro', url: 'https://transhierro.com/' },
};

// Coordenadas de las cabeceras de los 88 municipios de las siete islas, del
// geocoding de Open-Meteo; las de Tenerife vienen de la antigua web (Arico,
// que no estaba en esa lista, se añadió con su centro aproximado).
export const COORDS = {
  'Adeje': [28.1263, -16.7433], 'Arafo': [28.3463, -16.3989], 'Arona': [28.0377, -16.6904],
  'Buenavista del Norte': [28.3424, -16.8722], 'Candelaria': [28.3581, -16.3843],
  'El Rosario': [28.45, -16.3667], 'El Sauzal': [28.4735, -16.4363], 'El Tanque': [28.3333, -16.7833],
  'Fasnia': [28.2319, -16.4421], 'Garachico': [28.3605, -16.7612], 'Granadilla de Abona': [28.1021, -16.5577],
  'La Guancha': [28.3789, -16.6604], 'Guía de Isora': [28.1907, -16.7965], 'Güímar': [28.2737, -16.4083],
  'Icod de los Vinos': [28.367, -16.6999], 'La Matanza de Acentejo': [28.45, -16.45],
  'La Orotava': [28.3833, -16.5167], 'Puerto de la Cruz': [28.4167, -16.55],
  'Los Realejos': [28.3667, -16.6333], 'La Laguna': [28.4667, -16.3667],
  'San Juan de la Rambla': [28.3833, -16.65], 'San Miguel de Abona': [28.0833, -16.6333],
  'Santa Cruz de Tenerife': [28.4682, -16.2546], 'Santa Úrsula': [28.4333, -16.5],
  'Santiago del Teide': [28.2833, -16.8333], 'Tacoronte': [28.4667, -16.4167],
  'Tegueste': [28.5167, -16.3333], 'La Victoria de Acentejo': [28.4328, -16.4674],
  'Vilaflor de Chasna': [28.1, -16.6333], 'Los Silos': [28.3662, -16.8164], 'Arico': [28.1833, -16.4833],
  // Gran Canaria
  'Agaete': [28.1002, -15.7], 'Agüimes': [27.9054, -15.4461], 'Artenara': [28.0206, -15.6469],
  'Arucas': [28.1198, -15.5233], 'Firgas': [28.1071, -15.563], 'Gáldar': [28.147, -15.6502],
  'Ingenio': [27.9185, -15.4343], 'Las Palmas de Gran Canaria': [28.1018, -15.4157], 'Mogán': [27.8838, -15.7254],
  'Moya': [28.1111, -15.5829], 'San Bartolomé de Tirajana': [27.9248, -15.5733], 'Santa Brígida': [28.032, -15.5043],
  'Santa Lucía de Tirajana': [27.9117, -15.5407], 'Santa María de Guía de Gran Canaria': [28.1397, -15.6329], 'Tejeda': [27.9951, -15.6154],
  'Telde': [27.9924, -15.4192], 'Teror': [28.0606, -15.5491], 'Valleseco': [28.0433, -15.5762],
  'Valsequillo de Gran Canaria': [27.9856, -15.4972], 'Vega de San Mateo': [28.0089, -15.5333], 'La Aldea de San Nicolás': [27.9891, -15.7813],
  // Lanzarote
  'Arrecife': [28.963, -13.5477], 'Haría': [29.1455, -13.4999], 'San Bartolomé': [29.0009, -13.613],
  'Teguise': [29.0605, -13.564], 'Tías': [28.9611, -13.645], 'Tinajo': [29.0633, -13.6765],
  'Yaiza': [28.9568, -13.7653],
  // Fuerteventura
  'Antigua': [28.4231, -14.0138], 'Betancuria': [28.4263, -14.0755], 'La Oliva': [28.6105, -13.9291],
  'Pájara': [28.3504, -14.1076], 'Puerto del Rosario': [28.5004, -13.8627], 'Tuineje': [28.3237, -14.0472],
  // La Palma
  'Barlovento': [28.8271, -17.8038], 'Breña Alta': [28.65, -17.7833], 'Breña Baja': [28.6301, -17.7895],
  'Fuencaliente de La Palma': [28.4924, -17.8453], 'Garafía': [28.8167, -17.9333], 'Los Llanos de Aridane': [28.6585, -17.9182],
  'El Paso': [28.6501, -17.8827], 'Puntagorda': [28.7749, -17.9774], 'Puntallana': [28.7333, -17.7333],
  'San Andrés y Sauces': [28.8029, -17.7761], 'Santa Cruz de La Palma': [28.6835, -17.7642], 'Tazacorte': [28.6419, -17.9339],
  'Tijarafe': [28.7, -17.95], 'Villa de Mazo': [28.6091, -17.778],
  // La Gomera
  'Agulo': [28.1878, -17.1968], 'Alajeró': [28.062, -17.2407], 'Hermigua': [28.1677, -17.1905],
  'San Sebastián de La Gomera': [28.0916, -17.1133], 'Valle Gran Rey': [28.085, -17.3339], 'Vallehermoso': [28.1794, -17.2666],
  // El Hierro
  'El Pinar de El Hierro': [27.7201, -17.9692], 'Frontera': [27.754, -18.0037], 'Valverde': [27.8063, -17.9158],
  // Alias cortos frecuentes de los nombres oficiales.
  'Las Palmas': [28.1018, -15.4157], 'Santa María de Guía': [28.1397, -15.6329], 'La Aldea': [27.9891, -15.7813],
  'Mazo': [28.6091, -17.778], 'El Pinar': [27.7201, -17.9692], 'San Sebastián': [28.0916, -17.1133],
};
