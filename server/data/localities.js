const locations = [
  {
    city: 'Mumbai',
    localities: [
      { name: 'Bandra West', demand: 'High', budget: 'Luxury', tags: ['Posh', 'Near Beach', 'Nightlife'] },
      { name: 'Andheri East', demand: 'High', budget: 'Mid-range', tags: ['Business Hub', 'Near Airport'] },
      { name: 'Powai', demand: 'Medium', budget: 'Mid-range', tags: ['Tech Hub', 'Lake View'] },
      { name: 'Juhu', demand: 'High', budget: 'Luxury', tags: ['Posh', 'Near Beach', 'Bollywood'] },
      { name: 'Colaba', demand: 'Medium', budget: 'Luxury', tags: ['Historic', 'Tourist Spot'] },
      { name: 'Goregaon', demand: 'Medium', budget: 'Affordable', tags: ['Residential', 'Near Film City'] }
    ]
  },
  {
    city: 'Delhi',
    localities: [
      { name: 'Connaught Place', demand: 'High', budget: 'Luxury', tags: ['Commercial Hub', 'Central'] },
      { name: 'Hauz Khas', demand: 'High', budget: 'Mid-range', tags: ['Village Vibe', 'Cafes', 'Parks'] },
      { name: 'Dwarka', demand: 'Medium', budget: 'Affordable', tags: ['Residential', 'Suburban'] },
      { name: 'Rohini', demand: 'Medium', budget: 'Affordable', tags: ['Institutional Hub', 'Parks'] },
      { name: 'Vasant Kunj', demand: 'Medium', budget: 'Luxury', tags: ['Posh', 'Near Mall'] },
      { name: 'Saket', demand: 'High', budget: 'Mid-range', tags: ['Shopping', 'Malls', 'Residential'] }
    ]
  },
  {
    city: 'Bengaluru',
    localities: [
      { name: 'Koramangala', demand: 'High', budget: 'Luxury', tags: ['Startups', 'Cafes', 'Youthful'] },
      { name: 'Indiranagar', demand: 'High', budget: 'Luxury', tags: ['Upscale', 'Shopping', 'Pubs'] },
      { name: 'Whitefield', demand: 'High', budget: 'Mid-range', tags: ['IT Hub', 'Traffic', 'Malls'] },
      { name: 'HSR Layout', demand: 'Medium', budget: 'Mid-range', tags: ['Startup Hub', 'Residential'] },
      { name: 'Electronic City', demand: 'Low', budget: 'Affordable', tags: ['IT Hub', 'Suburban'] },
      { name: 'Jayanagar', demand: 'Medium', budget: 'Mid-range', tags: ['Quiet', 'Traditional', 'Greenery'] }
    ]
  },
  {
    city: 'Hyderabad',
    localities: [
      { name: 'Gachibowli', demand: 'High', budget: 'Mid-range', tags: ['IT Hub', 'Modern', 'Financial District'] },
      { name: 'Banjara Hills', demand: 'High', budget: 'Luxury', tags: ['Posh', 'Elite', 'Shopping'] },
      { name: 'Jubilee Hills', demand: 'High', budget: 'Luxury', tags: ['Celebrity Spot', 'Expensive', 'Nightlife'] },
      { name: 'Hitech City', demand: 'High', budget: 'Mid-range', tags: ['Tech Hub', 'Commercial', 'Busy'] },
      { name: 'Kukatpally', demand: 'Medium', budget: 'Affordable', tags: ['Residential Hub', 'Malls', 'Well Connected'] },
      { name: 'Uppal', demand: 'Low', budget: 'Affordable', tags: ['Suburban', 'Stadium', 'Quiet'] }
    ]
  },
  {
    city: 'Chennai',
    localities: [
      { name: 'Adyar', demand: 'Medium', budget: 'Luxury', tags: ['Posh', 'Residential', 'Beach Proximity'] },
      { name: 'T Nagar', demand: 'High', budget: 'Mid-range', tags: ['Shopping Hub', 'Busy', 'Traditional'] },
      { name: 'Velachery', demand: 'High', budget: 'Mid-range', tags: ['Residential', 'Well Connected', 'Tech Proximity'] },
      { name: 'Mylapore', demand: 'Medium', budget: 'Mid-range', tags: ['Culture', 'Temples', 'Historic'] },
      { name: 'OMR', demand: 'High', budget: 'Affordable', tags: ['IT Corridor', 'Modern Apartments'] }
    ]
  },
  {
    city: 'Kolkata',
    localities: [
      { name: 'Salt Lake', demand: 'High', budget: 'Mid-range', tags: ['Planned City', 'IT Hub', 'Parks'] },
      { name: 'New Town', demand: 'High', budget: 'Mid-range', tags: ['Modern', 'Planned', 'Commercial'] },
      { name: 'Park Street', demand: 'High', budget: 'Luxury', tags: ['Nightlife', 'Food', 'Premium'] },
      { name: 'Ballygunge', demand: 'Medium', budget: 'Luxury', tags: ['Posh', 'Traditional Elite', 'Art'] },
      { name: 'Behala', demand: 'Medium', budget: 'Affordable', tags: ['Residential', 'Quiet', 'Suburban'] }
    ]
  },
  {
    city: 'Pune',
    localities: [
      { name: 'Koregaon Park', demand: 'High', budget: 'Luxury', tags: ['Nightlife', 'Elite', 'Expats'] },
      { name: 'Hinjewadi', demand: 'High', budget: 'Affordable', tags: ['IT Park', 'Student Hub', 'Busy'] },
      { name: 'Viman Nagar', demand: 'High', budget: 'Mid-range', tags: ['Near Airport', 'Malls', 'Modern'] },
      { name: 'Kothrud', demand: 'Medium', budget: 'Mid-range', tags: ['Cultural Hub', 'Residential'] },
      { name: 'Baner', demand: 'High', budget: 'Mid-range', tags: ['Upscale', 'Tech Proximity', 'Nightlife'] }
    ]
  },
  {
    city: 'Lucknow',
    localities: [
      { name: 'Gomti Nagar', demand: 'High', budget: 'Luxury', tags: ['Modern', 'Parks', 'Upscale'] },
      { name: 'Hazratganj', demand: 'High', budget: 'Mid-range', tags: ['Shopping', 'Historic', 'Heart of City'] },
      { name: 'Aliganj', demand: 'Medium', budget: 'Affordable', tags: ['Residential', 'Old Lucknow'] },
      { name: 'Indira Nagar', demand: 'Medium', budget: 'Affordable', tags: ['Large Residential', 'Quiet'] },
      { name: 'Jankipuram', demand: 'Low', budget: 'Affordable', tags: ['Education Hub', 'Student Friendly'] },
      { name: 'Charbagh', demand: 'High', budget: 'Mid-range', tags: ['Near Railway Station', 'Transit Hub'] }
    ]
  },
  {
    city: 'Ahmedabad',
    localities: [
      { name: 'Satellite', demand: 'High', budget: 'Luxury', tags: ['Upscale', 'Business Hub', 'Malls'] },
      { name: 'Prahlad Nagar', demand: 'High', budget: 'Luxury', tags: ['Modern', 'Commercial', 'Corporate'] },
      { name: 'Bopal', demand: 'Medium', budget: 'Affordable', tags: ['Residential', 'Suburban', 'Developing'] },
      { name: 'Navrangpura', demand: 'Medium', budget: 'Mid-range', tags: ['Educational Hub', 'Old Ahmedabad'] }
    ]
  },
  {
    city: 'Jaipur',
    localities: [
      { name: 'Malviya Nagar', demand: 'High', budget: 'Luxury', tags: ['Malls', 'Posh', 'Well Connected'] },
      { name: 'Vaishali Nagar', demand: 'High', budget: 'Luxury', tags: ['Residential', 'Elite', 'Shopping'] },
      { name: 'Mansarovar', demand: 'Medium', budget: 'Affordable', tags: ['Large Residential', 'Student Hub'] },
      { name: 'C-Scheme', demand: 'High', budget: 'Luxury', tags: ['Heart of City', 'Premium', 'Cafes'] }
    ]
  },
  {
    city: 'Ranchi',
    localities: [
      { name: 'Lalpur', demand: 'High', budget: 'Mid-range', tags: ['Commercial Hub', 'Busy', 'Education'] },
      { name: 'Kanke Road', demand: 'Medium', budget: 'Luxury', tags: ['Scenic', 'Upscale', 'Quiet'] },
      { name: 'Ashok Nagar', demand: 'Medium', budget: 'Luxury', tags: ['Posh', 'Residential', 'VIP Area'] },
      { name: 'Doranda', demand: 'Medium', budget: 'Affordable', tags: ['Government Hub', 'Historic'] },
      { name: 'Bariatu', demand: 'Medium', budget: 'Affordable', tags: ['Medical Hub', 'Residential'] }
    ]
  }
];

module.exports = locations;
