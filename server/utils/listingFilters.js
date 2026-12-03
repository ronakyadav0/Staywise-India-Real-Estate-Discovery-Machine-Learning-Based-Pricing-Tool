/** Shared Mongo helpers for listing search (Explore + recommendations). */

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Match user text against title, neighborhood label, and borough/group
 * so queries like "Mumbai" or "Indiranagar" return results across title, locality, and city.
 */
const textSearchCondition = (raw) => {
  if (!raw || !String(raw).trim()) return null;
  const rx = new RegExp(escapeRegex(String(raw).trim()), 'i');
  return {
    $or: [{ location: rx }, { neighbourhoodGroup: rx }, { title: rx }]
  };
};

/**
 * Build { $and: [...] } filter for active listings.
 */
const buildListingQuery = ({ location, search, neighbourhoodGroup, roomType, roomCategory, maxOccupancy, isShared, minPrice, maxPrice }) => {
  const clauses = [{ isActive: true }];

  const text = search || location;
  const textClause = textSearchCondition(text);
  if (textClause) clauses.push(textClause);

  if (neighbourhoodGroup && String(neighbourhoodGroup).trim()) {
    clauses.push({
      neighbourhoodGroup: new RegExp(escapeRegex(String(neighbourhoodGroup).trim()), 'i')
    });
  }

  if (roomType) {
    clauses.push({ roomType });
  }

  if (roomCategory) {
    clauses.push({ roomCategory });
  }

  if (maxOccupancy && !Number.isNaN(Number(maxOccupancy))) {
    clauses.push({ maxOccupancy: { $gte: Number(maxOccupancy) } });
  }

  if (isShared !== undefined && isShared !== '') {
    clauses.push({ isShared: isShared === 'true' });
  }

  if (minPrice || maxPrice) {
    const price = {};
    if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      price.$lte = Number(maxPrice);
    }
    if (Object.keys(price).length) clauses.push({ price });
  }

  if (clauses.length === 1) return clauses[0];
  return { $and: clauses };
};

module.exports = {
  escapeRegex,
  textSearchCondition,
  buildListingQuery
};
