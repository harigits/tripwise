const mockDestinations = [
  // Paris
  {
    xid: 'paris_eiffel_tower',
    name: 'Eiffel Tower',
    kinds: 'historic,architecture,cultural,monuments',
    rate: 7,
    dist: 1200,
    point: { lat: 48.8584, lon: 2.2945 },
    preview: { source: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'The Eiffel Tower is a wrought-iron lattice tower on the Champ de Mars in Paris, France. Named after the engineer Gustave Eiffel, it is one of the most recognizable structures in the world.' },
    address: { city: 'Paris', country: 'France', road: 'Champ de Mars', postcode: '75007' },
    url: 'https://en.wikipedia.org/wiki/Eiffel_Tower'
  },
  {
    xid: 'paris_louvre_museum',
    name: 'Louvre Museum',
    kinds: 'cultural,museums,historic,architecture',
    rate: 7,
    dist: 2400,
    point: { lat: 48.8606, lon: 2.3376 },
    preview: { source: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'The Louvre is the world\'s most-visited museum, and a historic landmark in Paris, France. It is the home of some of the best-known works of art, including the Mona Lisa.' },
    address: { city: 'Paris', country: 'France', road: 'Rue de Rivoli', postcode: '75001' },
    url: 'https://en.wikipedia.org/wiki/Louvre'
  },
  {
    xid: 'paris_notre_dame',
    name: 'Notre-Dame Cathedral',
    kinds: 'historic,religion,architecture,cultural',
    rate: 6,
    dist: 3100,
    point: { lat: 48.8530, lon: 2.3499 },
    preview: { source: 'https://images.unsplash.com/photo-1478359844494-1092259d93e4?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'Notre-Dame de Paris, referred to simply as Notre-Dame, is a medieval Catholic cathedral on the Île de la Cité in the 4th arrondissement of Paris.' },
    address: { city: 'Paris', country: 'France', road: 'Parvis Notre-Dame', postcode: '75004' },
    url: 'https://en.wikipedia.org/wiki/Notre-Dame_de_Paris'
  },
  {
    xid: 'paris_arc_de_triomphe',
    name: 'Arc de Triomphe',
    kinds: 'historic,architecture,monuments',
    rate: 6,
    dist: 4000,
    point: { lat: 48.8738, lon: 2.2950 },
    preview: { source: 'https://images.unsplash.com/photo-1509299349698-dd22323b5963?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'The Arc de Triomphe de l\'Étoile is one of the most famous monuments in Paris, standing at the western end of the Champs-Élysées.' },
    address: { city: 'Paris', country: 'France', road: 'Place Charles de Gaulle', postcode: '75008' },
    url: 'https://en.wikipedia.org/wiki/Arc_de_Triomphe'
  },
  {
    xid: 'paris_sacre_coeur',
    name: 'Basilique du Sacré-Cœur',
    kinds: 'historic,religion,architecture',
    rate: 6,
    dist: 4500,
    point: { lat: 48.8867, lon: 2.3431 },
    preview: { source: 'https://images.unsplash.com/photo-1543349689-9a4d426bee8e?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'The Basilica of the Sacred Heart of Paris is a Roman Catholic church and minor basilica dedicated to the Sacred Heart of Jesus in Montmartre, Paris.' },
    address: { city: 'Paris', country: 'France', road: 'Rue du Chevalier de la Barre', postcode: '75018' },
    url: 'https://en.wikipedia.org/wiki/Sacr%C3%A9-C%C5%93ur,_Paris'
  },
  {
    xid: 'paris_champs_elysees',
    name: 'Champs-Élysées',
    kinds: 'shops,cultural,amusements',
    rate: 5,
    dist: 2800,
    point: { lat: 48.8698, lon: 2.3075 },
    preview: { source: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'The Avenue des Champs-Élysées is an avenue in the 8th arrondissement of Paris, renowned for its theatres, cafés, and luxury shops.' },
    address: { city: 'Paris', country: 'France', road: 'Avenue des Champs-Élysées', postcode: '75008' },
    url: 'https://en.wikipedia.org/wiki/Champs-%C3%89lys%C3%A9es'
  },
  // Tokyo
  {
    xid: 'tokyo_sensoji',
    name: 'Senso-ji Temple',
    kinds: 'historic,religion,cultural,architecture',
    rate: 7,
    dist: 1500,
    point: { lat: 35.7148, lon: 139.7967 },
    preview: { source: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'Sensō-ji is an ancient Buddhist temple located in Asakusa, Tokyo, Japan. It is Tokyo\'s oldest temple, and one of its most significant.' },
    address: { city: 'Tokyo', country: 'Japan', road: 'Asakusa', postcode: '111-0032' },
    url: 'https://en.wikipedia.org/wiki/Sens%C5%8D-ji'
  },
  {
    xid: 'tokyo_shibuya_crossing',
    name: 'Shibuya Crossing',
    kinds: 'cultural,amusements,shops',
    rate: 7,
    dist: 2000,
    point: { lat: 35.6595, lon: 139.7004 },
    preview: { source: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'Shibuya Crossing is a popular pedestrian scramble crossing in Shibuya, Tokyo. It is often referred to as the busiest pedestrian intersection in the world.' },
    address: { city: 'Tokyo', country: 'Japan', road: 'Dogenzaka', postcode: '150-0043' },
    url: 'https://en.wikipedia.org/wiki/Shibuya_Crossing'
  },
  {
    xid: 'tokyo_tower',
    name: 'Tokyo Tower',
    kinds: 'architecture,amusements,cultural',
    rate: 6,
    dist: 3500,
    point: { lat: 35.6586, lon: 139.7454 },
    preview: { source: 'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'Tokyo Tower is a communications and observation tower in the Shiba-koen district of Minato, Tokyo, Japan.' },
    address: { city: 'Tokyo', country: 'Japan', road: 'Shiba-koen', postcode: '105-0011' },
    url: 'https://en.wikipedia.org/wiki/Tokyo_Tower'
  },
  // New York
  {
    xid: 'ny_central_park',
    name: 'Central Park',
    kinds: 'natural,amusements,cultural,sport',
    rate: 7,
    dist: 1100,
    point: { lat: 40.785091, lon: -73.968285 },
    preview: { source: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'Central Park is an urban park in New York City located between the Upper West and Upper East Sides of Manhattan. It is the most visited urban park in the United States.' },
    address: { city: 'New York', country: 'United States', road: '5th Ave', postcode: '10022' },
    url: 'https://en.wikipedia.org/wiki/Central_Park'
  },
  {
    xid: 'ny_statue_liberty',
    name: 'Statue of Liberty',
    kinds: 'historic,cultural,monuments,architecture',
    rate: 7,
    dist: 5000,
    point: { lat: 40.6892, lon: -74.0445 },
    preview: { source: 'https://images.unsplash.com/photo-1508873696983-2df5293cb32f?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'The Statue of Liberty is a colossal neoclassical sculpture on Liberty Island in New York Harbor, in New York City.' },
    address: { city: 'New York', country: 'United States', road: 'Liberty Island', postcode: '10004' },
    url: 'https://en.wikipedia.org/wiki/Statue_of_Liberty'
  },
  // Rome
  {
    xid: 'rome_colosseum',
    name: 'Colosseum',
    kinds: 'historic,architecture,cultural,monuments',
    rate: 7,
    dist: 800,
    point: { lat: 41.8902, lon: 12.4922 },
    preview: { source: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'The Colosseum is an elliptical amphitheatre in the centre of the city of Rome, Italy. Built of travertine limestone, tuff, and brick-faced concrete.' },
    address: { city: 'Rome', country: 'Italy', road: 'Piazza del Colosseo', postcode: '00184' },
    url: 'https://en.wikipedia.org/wiki/Colosseum'
  },
  {
    xid: 'rome_trevi_fountain',
    name: 'Trevi Fountain',
    kinds: 'historic,architecture,cultural',
    rate: 6,
    dist: 1200,
    point: { lat: 41.9009, lon: 12.4833 },
    preview: { source: 'https://images.unsplash.com/photo-1525874684015-58379d421a52?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'The Trevi Fountain is an 18th-century fountain in the Trevi district in Rome, Italy, designed by Italian architect Nicola Salvi.' },
    address: { city: 'Rome', country: 'Italy', road: 'Piazza di Trevi', postcode: '00187' },
    url: 'https://en.wikipedia.org/wiki/Trevi_Fountain'
  },
  // London
  {
    xid: 'london_big_ben',
    name: 'Big Ben & Elizabeth Tower',
    kinds: 'historic,architecture,cultural,monuments',
    rate: 7,
    dist: 900,
    point: { lat: 51.5007, lon: -0.1246 },
    preview: { source: 'https://images.unsplash.com/photo-1529655683826-aba9b3e77383?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'Big Ben is the nickname for the Great Bell of the Great Clock of Westminster, at the north end of the Houses of Parliament in London.' },
    address: { city: 'London', country: 'United Kingdom', road: 'Westminster', postcode: 'SW1A 0AA' },
    url: 'https://en.wikipedia.org/wiki/Big_Ben'
  },
  // Bali
  {
    xid: 'bali_tanah_lot',
    name: 'Tanah Lot Temple',
    kinds: 'natural,historic,religion,cultural',
    rate: 7,
    dist: 2200,
    point: { lat: -8.6212, lon: 115.0868 },
    preview: { source: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80' },
    wikipedia_extracts: { text: 'Tanah Lot is an ancient Hindu pilgrimage temple perched atop a rock formation off the Indonesian island of Bali, famous for its sunset views.' },
    address: { city: 'Bali', country: 'Indonesia', road: 'Beraban', postcode: '82121' },
    url: 'https://en.wikipedia.org/wiki/Tanah_Lot'
  }
];

module.exports = mockDestinations;
