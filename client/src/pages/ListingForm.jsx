import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

const empty = {
  title: '',
  description: '',
  location: '',
  neighbourhoodGroup: '',
  price: '',
  roomType: 'Entire home/apt',
  roomCategory: 'separate',
  maxOccupancy: 1,
  isShared: false,
  amenities: '',
  numberOfReviews: 0,
  averageRating: 0,
  availability: 180,
  images: '',
  lat: '',
  lng: ''
};

export default function ListingForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const nav = useNavigate();
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      const l = await api.listing(id);
      setForm({
        title: l.title || '',
        description: l.description || '',
        location: l.location || '',
        neighbourhoodGroup: l.neighbourhoodGroup || '',
        price: l.price ?? '',
        roomType: l.roomType || 'Entire home/apt',
        roomCategory: l.roomCategory || 'separate',
        maxOccupancy: l.maxOccupancy ?? 1,
        isShared: l.isShared ?? false,
        amenities: (l.amenities || []).join(', '),
        numberOfReviews: l.numberOfReviews ?? 0,
        averageRating: l.averageRating ?? 0,
        availability: l.availability ?? 0,
        images: (l.images || []).join('\n'),
        lat: l.coordinates?.lat ?? '',
        lng: l.coordinates?.lng ?? ''
      });
    })().catch((e) => setErr(e.message));
  }, [id, isEdit]);

  async function submit(e) {
    e.preventDefault();
    const images = form.images
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const amenities = form.amenities
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const body = {
      title: form.title,
      description: form.description,
      location: form.location,
      neighbourhoodGroup: form.neighbourhoodGroup || undefined,
      price: Number(form.price),
      roomType: form.roomType,
      roomCategory: form.roomCategory,
      maxOccupancy: Number(form.maxOccupancy),
      isShared: form.isShared,
      amenities,
      numberOfReviews: Number(form.numberOfReviews),
      averageRating: Number(form.averageRating),
      availability: Number(form.availability),
      images,
      coordinates:
        form.lat !== '' && form.lng !== ''
          ? { lat: Number(form.lat), lng: Number(form.lng) }
          : undefined
    };
    try {
      if (isEdit) {
        await api.updateListing(id, body);
        nav(`/listings/${id}`);
      } else {
        const created = await api.createListing(body);
        nav(`/listings/${created._id}`);
      }
    } catch (e) {
      const msg = e.data?.details?.join?.(', ') || e.message;
      setErr(msg);
    }
  }

  return (
    <div className="page narrow">
      <h1>{isEdit ? 'Edit listing' : 'New listing'}</h1>
      {err && <p className="error-banner">{err}</p>}
      <form className="card form" onSubmit={submit}>
        <label>
          Title
          <input
            className="input"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>
        <label>
          Description
          <textarea
            className="input"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <label>
          Locality (shown to guests)
          <input
            className="input"
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="e.g. Koramangala 5th Block"
          />
        </label>
        <label>
          City / metro (optional)
          <input
            className="input"
            value={form.neighbourhoodGroup}
            onChange={(e) => setForm({ ...form, neighbourhoodGroup: e.target.value })}
            placeholder="e.g. Bengaluru"
          />
        </label>
        <label>
          Nightly rate (store in ₹; use raw number, no comma)
          <input
            className="input"
            type="number"
            required
            min={0}
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
        </label>
        <label>
          Room type
          <select
            className="input"
            value={form.roomType}
            onChange={(e) => setForm({ ...form, roomType: e.target.value })}
          >
            <option>Entire home/apt</option>
            <option>Private room</option>
            <option>Shared room</option>
            <option>Hotel room</option>
          </select>
        </label>
        <div className="form-row">
          <label>
            Room Category
            <select
              className="input"
              value={form.roomCategory}
              onChange={(e) => setForm({ ...form, roomCategory: e.target.value })}
            >
              <option value="separate">Separate (Single Room)</option>
              <option value="combined">Combined (Full Property)</option>
            </select>
          </label>
          <label>
            Max Occupancy
            <input
              className="input"
              type="number"
              min={1}
              value={form.maxOccupancy}
              onChange={(e) => setForm({ ...form, maxOccupancy: e.target.value })}
            />
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={form.isShared}
              onChange={(e) => setForm({ ...form, isShared: e.target.checked })}
            />
            Is Shared Property?
          </label>
        </div>
        <label>
          Amenities (comma separated)
          <input
            className="input"
            value={form.amenities}
            onChange={(e) => setForm({ ...form, amenities: e.target.value })}
            placeholder="e.g. WiFi, AC, Kitchen, Parking"
          />
        </label>
        <div className="form-row">
          <label>
            Reviews count
            <input
              className="input"
              type="number"
              min={0}
              value={form.numberOfReviews}
              onChange={(e) => setForm({ ...form, numberOfReviews: e.target.value })}
            />
          </label>
          <label>
            Avg rating (0–5)
            <input
              className="input"
              type="number"
              step="0.01"
              min={0}
              max={5}
              value={form.averageRating}
              onChange={(e) => setForm({ ...form, averageRating: e.target.value })}
            />
          </label>
          <label>
            Availability (days)
            <input
              className="input"
              type="number"
              min={0}
              max={365}
              value={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.value })}
            />
          </label>
        </div>
        <label>
          Image URLs (one per line)
          <textarea
            className="input"
            rows={2}
            value={form.images}
            onChange={(e) => setForm({ ...form, images: e.target.value })}
          />
        </label>
        <div className="form-row">
          <label>
            Latitude (India ~ 8–37°N)
            <input
              className="input"
              type="number"
              step="any"
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
            />
          </label>
          <label>
            Longitude
            <input
              className="input"
              type="number"
              step="any"
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
            />
          </label>
        </div>
        <button type="submit" className="btn btn--primary">
          Save
        </button>
      </form>
    </div>
  );
}
