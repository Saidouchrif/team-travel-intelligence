export const tourismVideos = [
  { id: 'nzD3e3Qr7g8', fr: 'Maroc, terre de lumière', en: 'Morocco, Kingdom of Light' },
  { id: 'JQvzrOvuJfw', fr: 'Maroc, royaume du football', en: 'Morocco, Kingdom of Football' },
]

const credits = [
  ['Stade de marrakech.jpg', 'Nilgro', 'by/3.0'],
  ['Hassan Tower - rabat 1 (28206332129).jpg', 'Grace Tankard', 'by/2.0'],
  [
    'The Open Area of Hassan II Mosque - Casablanca Morocco.jpg',
    'Ayman.mesa25',
    'by-sa/4.0',
  ],
  ['A01 - Marrakech, Koutoubia.jpg', 'Misa.stefanovic.07', 'by-sa/4.0'],
  ['Panorama Tanger Bay Tangier Marokko.jpg', 'Herbert wie', 'by-sa/4.0'],
  ['Agadir bay.jpg', 'AJSPARK4444', 'by-sa/4.0'],
  ['Bab Boujloud 2023.jpg', 'Photo2023', 'by/4.0'],
  ['Sofitel Rabat.jpg', 'Zainabade', 'by-sa/4.0'],
  [
    'View from inside Four Seasons Hotel - Rabat - October 2025.jpg',
    'Anass Sedrati',
    'by-sa/4.0',
  ],
  [
    'Gioia Bus Irizar i6 (384).jpg',
    'Wikimedia Commons',
    'by-sa/4.0',
  ],
  [
    'Mercedes-Benz Sprinter Tourer VS30 Black (3).jpg',
    'Wikimedia Commons',
    'by-sa/4.0',
  ],
  [
    '2018 Mercedes-Benz Sprinter 314 CDi 2.1 Front.jpg',
    'Vauxford',
    'by-sa/4.0',
  ],
  [
    'ASML shuttle van in Southern Taiwan Science Park May 2025.jpg',
    '4300streetcar',
    'by/4.0',
  ],
  ['Sidi Youssef Ben Ali Stadium 2007-08-01.jpg', 'Patrice, Teofilo', 'by/2.0'],
  ['Ibn Batouta Stadium of Tangier.jpg', 'Wikimedia Commons', 'by-sa/4.0'],
  ['Asian buffet at restaurant Kung Food Panda.jpg', 'JIP', 'by-sa/4.0'],
  ['Agárdi Spa- és Thermal Bath, 2017 Gárdony.jpg', 'Globetrotter19', 'by-sa/3.0'],
  ['10-lane, 50M Pool.jpg', 'Hendryc ong', 'by-sa/4.0'],
  ['A woman exercising on a treadmill.jpg', 'Wikimedia Commons', 'by-sa/4.0'],
  ['All-weather running track.jpg', 'Mk2010', 'by-sa/4.0'],
]
export const mediaCredits = credits.map(([file, author, licence]) => ({
  file,
  author,
  url:
    'https://commons.wikimedia.org/wiki/File:' +
    encodeURIComponent(file.replaceAll(' ', '_')),
  license: 'CC ' + licence.replace('/', ' ').toUpperCase(),
  licenseUrl: 'https://creativecommons.org/licenses/' + licence + '/',
}))
