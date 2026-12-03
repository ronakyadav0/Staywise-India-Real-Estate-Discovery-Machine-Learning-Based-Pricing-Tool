/**
 * Seeds MongoDB with synthetic India accommodation listings (INR) and writes
 * `data/india_accommodations_ml.csv` for training the Flask price model.
 *
 * Env:
 *   MONGO_URI or MONGO_INDIA_URI — if MONGO_INDIA_URI is set, it is used (e.g. dedicated India DB).
 *   INDIA_SEED_COUNT — default 900
 *   INDIA_REPLACE — if "1", clears the listings collection before insert (default "1")
 *
 * Run: node seedIndiaListings.js
 * Or:  npm run seed:india
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Listing = require('./models/Listing');

const OUT_DIR = path.join(__dirname, 'data');
const OUT_CSV = path.join(OUT_DIR, 'india_accommodations_ml.csv');

const COUNT = Math.min(5000, Math.max(50, Number(process.env.INDIA_SEED_COUNT) || 900));
const REPLACE = process.env.INDIA_REPLACE !== '0';

function mulberry32(seed) {
  return function rand() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ROOM_TYPES = ['Entire home/apt', 'Private room', 'Shared room', 'Hotel room'];
const ROOM_WEIGHTS = [0.4, 0.38, 0.14, 0.08];
const ROOM_MULT = {
  'Entire home/apt': 2.2,
  'Private room': 1.0,
  'Shared room': 0.5,
  'Hotel room': 1.8
};

const NEARBY_PLACES = {
  'Mumbai': ['Marine Drive', 'Gateway of India', 'Juhu Beach', 'Bandra-Worli Sea Link', 'Phoenix Marketcity'],
  'Delhi': ['India Gate', 'Red Fort', 'Qutub Minar', 'Connaught Place', 'Chandni Chowk'],
  'Bengaluru': ['Lalbagh Botanical Garden', 'Cubbon Park', 'Bangalore Palace', 'MG Road', 'Bannerghatta Park'],
  'Hyderabad': ['Charminar', 'Golconda Fort', 'Hussain Sagar Lake', 'Ramoji Film City', 'Birla Mandir'],
  'Chennai': ['Marina Beach', 'Kapaleeshwarar Temple', 'Guindy National Park', 'MGR Memorial', 'Santhome Cathedral'],
  'Kolkata': ['Victoria Memorial', 'Howrah Bridge', 'Dakshineswar Temple', 'Eden Gardens', 'Park Street'],
  'Pune': ['Shaniwar Wada', 'Aga Khan Palace', 'Sinhagad Fort', 'Osho Ashram', 'Dagadusheth Halwai Ganapati'],
  'Lucknow': ['Bara Imambara', 'Rumi Darwaza', 'Ambedkar Park', 'Hazratganj', 'British Residency'],
  'Ahmedabad': ['Sabarmati Ashram', 'Adalajwell', 'Kankaria Lake', 'Jama Masjid', 'Science City'],
  'Jaipur': ['Hawa Mahal', 'Amer Fort', 'City Palace', 'Jantar Mantar', 'Chokhi Dhani'],
  'Ranchi': ['Pahari Mandir', 'Rock Garden', 'Dassam Falls', 'Tagore Hill', 'Birsa Zoological Park']
};

const TRANSIT_OPTIONS = [
  '5 mins walk to the nearest Metro Station',
  'Easy access to Ola/Uber and local autos',
  'Bus stop right outside the building',
  '10 mins drive to the Railway Station',
  'Quiet residential area with ample parking'
];

/** Metro polygons approximated as bounding boxes + price bands (INR / night). */
const METROS = [
  {
    city: 'Mumbai',
    areas: ['Bandra West', 'Andheri East', 'Powai', 'Juhu', 'Colaba', 'Worli', 'Goregaon', 'Malad'],
    latMin: 18.89,
    latMax: 19.28,
    lngMin: 72.77,
    lngMax: 72.98,
    baseMin: 2200,
    baseMax: 16000
  },
  {
    city: 'Delhi',
    areas: ['Connaught Place', 'Hauz Khas', 'Dwarka', 'Rohini', 'Karol Bagh', 'Vasant Kunj', 'Noida Sector 18'],
    latMin: 28.4,
    latMax: 28.72,
    lngMin: 76.95,
    lngMax: 77.35,
    baseMin: 1800,
    baseMax: 12000
  },
  {
    city: 'Bengaluru',
    areas: ['Koramangala', 'Indiranagar', 'Whitefield', 'HSR Layout', 'Electronic City', 'Jayanagar', 'MG Road'],
    latMin: 12.85,
    latMax: 13.12,
    lngMin: 77.48,
    lngMax: 77.72,
    baseMin: 1500,
    baseMax: 11000
  },
  {
    city: 'Hyderabad',
    areas: ['Banjara Hills', 'Gachibowli', 'Hitech City', 'Secunderabad', 'Kondapur', 'Madhapur'],
    latMin: 17.35,
    latMax: 17.52,
    lngMin: 78.35,
    lngMax: 78.55,
    baseMin: 1400,
    baseMax: 9500
  },
  {
    city: 'Chennai',
    areas: ['T Nagar', 'Adyar', 'OMR', 'Velachery', 'Anna Nagar', 'Egmore'],
    latMin: 12.92,
    latMax: 13.12,
    lngMin: 80.18,
    lngMax: 80.28,
    baseMin: 1300,
    baseMax: 8500
  },
  {
    city: 'Kolkata',
    areas: ['Salt Lake', 'Park Street', 'New Town', 'Howrah', 'Ballygunge'],
    latMin: 22.48,
    latMax: 22.62,
    lngMin: 88.28,
    lngMax: 88.45,
    baseMin: 1100,
    baseMax: 7500
  },
  {
    city: 'Pune',
    areas: ['Koregaon Park', 'Hinjewadi', 'Viman Nagar', 'Baner', 'Kothrud'],
    latMin: 18.45,
    latMax: 18.62,
    lngMin: 73.75,
    lngMax: 73.95,
    baseMin: 1200,
    baseMax: 8000
  },
  {
    city: 'Goa',
    areas: ['Panaji', 'Calangute', 'Baga', 'Margao', 'Anjuna'],
    latMin: 15.22,
    latMax: 15.58,
    lngMin: 73.72,
    lngMax: 74.05,
    baseMin: 2000,
    baseMax: 14000
  },
  {
    city: 'Jaipur',
    areas: ['C-Scheme', 'Malviya Nagar', 'Vaishali Nagar', 'Mansarovar'],
    latMin: 26.85,
    latMax: 26.98,
    lngMin: 75.72,
    lngMax: 75.88,
    baseMin: 900,
    baseMax: 6500
  },
  {
    city: 'Ahmedabad',
    areas: ['Satellite', 'Navrangpura', 'Bodakdev', 'SG Highway'],
    latMin: 23.0,
    latMax: 23.12,
    lngMin: 72.48,
    lngMax: 72.62,
    baseMin: 1000,
    baseMax: 7000
  }
];

function pickRoom(rand) {
  let acc = 0;
  const r = rand();
  for (let i = 0; i < ROOM_TYPES.length; i++) {
    acc += ROOM_WEIGHTS[i];
    if (r <= acc) return ROOM_TYPES[i];
  }
  return ROOM_TYPES[0];
}

const AMENITIES_LIST = [
  'WiFi', 'AC', 'Kitchen', 'Parking', 'TV', 'Gym', 'Pool', 'Elevator', 'Security', 'Heater'
];

const ROOM_PHOTOS = {
  'Entire home/apt': [
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
    'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80'
  ],
  'Private room': [
    'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800&q=80',
    'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=80',
    'https://images.unsplash.com/photo-1616489953149-8f2ec674544a?w=800&q=80',
    'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80'
  ],
  'Shared room': [
    'https://images.unsplash.com/photo-1555854817-40e0742ff257?w=800&q=80',
    'https://images.unsplash.com/photo-1505691938895-1758d7eaa511?w=800&q=80',
    'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=800&q=80'
  ],
  'Hotel room': [
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80'
  ]
};

function buildDocs(rand) {
  const docs = [];

  for (let i = 0; i < COUNT; i++) {
    const m = METROS[Math.floor(rand() * METROS.length)];
    const area = m.areas[Math.floor(rand() * m.areas.length)];
    const roomType = pickRoom(rand);

    // New fields logic
    const roomCategory = rand() > 0.5 ? 'separate' : 'combined';
    const isShared = roomCategory === 'separate' ? rand() > 0.4 : false;
    const maxOccupancy = roomCategory === 'combined' ? Math.floor(rand() * 4) + 2 : Math.floor(rand() * 2) + 1;
    const amenities = AMENITIES_LIST.filter(() => rand() > 0.6);

    const lat = m.latMin + rand() * (m.latMax - m.latMin);
    const lng = m.lngMin + rand() * (m.lngMax - m.lngMin);

    // Generate room numbers based on occupancy/type
    const roomNumbers = [];
    const floorCount = Math.floor(rand() * 5) + 1;
    for(let f=1; f<=floorCount; f++) {
      for(let r=1; r<=3; r++) {
        roomNumbers.push(`${f}0${r}`);
      }
    }
    const base = m.baseMin + rand() * (m.baseMax - m.baseMin);
    const price = Math.round(base * (ROOM_MULT[roomType] || 1.0));
    const numberOfReviews = Math.floor(rand() * 300);
    const averageRating = Number((rand() * 2 + 3).toFixed(2));
    const availability = Math.floor(rand() * 365);
    const title = `${roomType} in ${area}`;

    // Pick photos based on room type
    const pool = ROOM_PHOTOS[roomType] || ROOM_PHOTOS['Entire home/apt'];
    const photos = [];
    const pCount = Math.floor(rand() * 2) + 1;
    for (let j = 0; j < pCount; j++) {
      photos.push(pool[Math.floor(rand() * pool.length)]);
    }

    // Realistic Description
    const cityNearby = NEARBY_PLACES[m.city] || ['Local Markets', 'Popular Cafes'];
    const selectedNearby = cityNearby.sort(() => 0.5 - rand()).slice(0, 3);
    const transit = TRANSIT_OPTIONS[Math.floor(rand() * TRANSIT_OPTIONS.length)];
    
    const description = `This ${roomType} in ${area}, ${m.city} offers a perfect blend of comfort and convenience. 
    
Located in a ${rand() > 0.5 ? 'vibrant' : 'peaceful'} neighborhood, you'll be just minutes away from major landmarks like ${selectedNearby.join(', ')}. 

${transit}. The property is well-maintained and comes with ${amenities.length > 0 ? amenities.join(', ') : 'all essential amenities'} to make your stay memorable. Ideal for ${roomCategory === 'combined' ? 'families and large groups' : 'solo travelers and couples'}.`;

    docs.push({
      title,
      description,
      location: area,
      neighbourhoodGroup: m.city,
      price,
      currency: 'INR',
      roomType,
      roomCategory,
      maxOccupancy,
      isShared,
      amenities,
      roomNumbers,
      numberOfReviews,
      averageRating: Math.min(5, averageRating),
      availability,
      images: photos,
      coordinates: { lat, lng },
      isActive: true
    });
  }

  const csvHeader = 'price,neighbourhood_group,room_type,room_category,max_occupancy,is_shared,amenities_count,number_of_reviews,availability_365,latitude,longitude\n';
  const csvRows = docs
    .map(
      (d) =>
        `${d.price},"${d.neighbourhoodGroup}","${d.roomType}","${d.roomCategory}",${d.maxOccupancy},${d.isShared ? 1 : 0},${d.amenities.length},${d.numberOfReviews},${d.availability},${d.coordinates.lat},${d.coordinates.lng}`
    )
    .join('\n');

  return { docs, csv: csvHeader + csvRows };
}

function escapeCsv(s) {
  const t = String(s);
  if (/[",\n]/.test(t)) return `"${t.replace(/"/g, '""')}"`;
  return t;
}

async function run() {
  const uri = process.env.MONGO_INDIA_URI || process.env.MONGO_URI;
  if (!uri) {
    console.error('Set MONGO_URI or MONGO_INDIA_URI in .env');
    process.exit(1);
  }

  process.env.MONGO_URI = uri;
  await connectDB();

  const rand = mulberry32(20260401);
  const { docs, csv } = buildDocs(rand);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_CSV, csv, 'utf8');
  console.log(`Wrote ML training CSV: ${OUT_CSV}`);

  if (REPLACE) {
    const n = await Listing.deleteMany({});
    console.log(`Cleared listings (${n.deletedCount} removed).`);
  }

  await Listing.insertMany(docs);
  console.log(`Inserted ${docs.length} India listings (INR) into MongoDB.`);

  console.log('\nNext: retrain ML on this CSV, e.g.');
  console.log(`  set DATA_CSV=${OUT_CSV}`);
  console.log('  cd ml-service && python train_model.py');

  await mongoose.connection.close();
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
