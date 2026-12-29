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
    'MARRAKECH VIYATS TOUR BUS MARRAKECH MOROCCO APRIL 2013 (8697086804).jpg',
    'calflier001',
    'by-sa/2.0',
  ],
  ['Sidi Youssef Ben Ali Stadium 2007-08-01.jpg', 'Patrice, Teofilo', 'by/2.0'],
  ['Prince Moulay Abdellah Stadium, 2025.jpg', 'Reda Benkhadra', 'by-sa/4.0'],
  ['Asian buffet at restaurant Kung Food Panda.jpg', 'JIP', 'by-sa/4.0'],
  ['Agárdi Spa- és Thermal Bath, 2017 Gárdony.jpg', 'Globetrotter19', 'by-sa/3.0'],
  ['Girl with swimming board.jpg', 'Tommy Wong', 'by/2.0'],
  ['2018 Mercedes-Benz Sprinter 314 CDi 2.1 Front.jpg', 'Vauxford', 'by-sa/4.0'],
  [
    'Children on the Bedok Stadium running track, Singapore - 20110501-01.jpg',
    'Wikimedia Commons',
    'by-sa/2.0',
  ],
  [
    'Aeroport Marrakech Menara 86DSC 0590 (43693014872).jpg',
    'János Korom Dr.',
    'by-sa/2.0',
  ],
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
