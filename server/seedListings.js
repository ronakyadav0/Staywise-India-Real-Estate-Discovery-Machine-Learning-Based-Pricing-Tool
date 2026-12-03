/**
 * Seeds listings from bundled CSV (legacy global sample). For production India data, replace the file or set
 * DATA_CSV to your own export (prices in ₹ recommended).
 */
require('dotenv').config();
const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Listing = require('./models/Listing');

const CSV_PATH = path.join(
  __dirname,
  '..',
  'AirBnB-_New-York_EDA_Data_Vis',
  'AirBnB New York dataset.csv'
);

async function seed() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    const listings = [];

    await new Promise((resolve, reject) => {
      if (!fs.existsSync(CSV_PATH)) {
        reject(new Error(`CSV not found at ${CSV_PATH}`));
        return;
      }
      fs.createReadStream(CSV_PATH)
        .pipe(csv())
        .on('data', (row) => {
          try {
            const title = row.name;
            const neighbourhoodGroup = row.neighbourhood_group || '';
            const location = row.neighbourhood || neighbourhoodGroup;
            const price = Number(row.price);
            const roomType = row.room_type;
            const numberOfReviews = Number(row.number_of_reviews || 0);
            const availability = Number(row.availability_365 || 0);
            const lat = row.latitude != null && row.latitude !== '' ? Number(row.latitude) : null;
            const lng = row.longitude != null && row.longitude !== '' ? Number(row.longitude) : null;
            let averageRating = 0;
            if (row.rating != null && row.rating !== '') {
              const r = Number(row.rating);
              if (!Number.isNaN(r)) averageRating = Math.min(5, Math.max(0, r));
            }

            if (!title || !location || !roomType || Number.isNaN(price)) return;

            const doc = {
              title,
              description: '',
              location,
              neighbourhoodGroup,
              price,
              roomType,
              numberOfReviews,
              averageRating,
              availability,
              images: [],
              isActive: true
            };
            if (lat != null && lng != null && !Number.isNaN(lat) && !Number.isNaN(lng)) {
              doc.coordinates = { lat, lng };
            }
            listings.push(doc);
          } catch {
            /* skip malformed */
          }
        })
        .on('end', () => {
          console.log(`Finished reading CSV. Parsed ${listings.length} listings.`);
          resolve();
        })
        .on('error', (err) => {
          reject(err);
        });
    });

    console.log('Clearing existing listings collection...');
    await Listing.deleteMany({});

    console.log(`Inserting ${listings.length} listings into MongoDB...`);
    await Listing.insertMany(listings);

    console.log('Done seeding.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    try {
      await mongoose.connection.close();
    } catch (e) {
      /* ignore */
    }
    process.exit(1);
  }
}
seed();
