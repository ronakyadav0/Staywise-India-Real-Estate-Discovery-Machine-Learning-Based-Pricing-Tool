import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import { TrendingUp, Building2, Calendar, Percent, ArrowUpRight } from 'lucide-react';
import { api } from '../api';
import { formatNightPrice } from '../format';

const COLORS = ['#e63946', '#1a1a2e', '#457b9d', '#2d6a4f', '#f4a261'];

const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'white',
        padding: '0.75rem 1rem',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        border: '1px solid #e9ecef'
      }}>
        <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{label}</p>
        <p style={{ color: '#e63946', fontWeight: 700 }}>
          {formatter ? formatter(payload[0].value) : payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const d = await api.dashboard();
        setData(d);
      } catch (e) {
        setErr(e.message);
      }
    })();
  }, []);

  if (err) return (
    <div className="page">
      <div className="alert alert--error">{err}</div>
    </div>
  );
  
  if (!data) return (
    <div className="page">
      <div style={{ textAlign: 'center', padding: '4rem 0' }}>
        <div className="spinner" style={{ margin: '0 auto' }} />
        <p className="muted" style={{ marginTop: '1rem' }}>Loading dashboard...</p>
      </div>
    </div>
  );

  const { summary, bestLocations, charts } = data;
  const occ = Number(summary.occupancyAssumption);
  const occPct = Number.isFinite(occ) ? (occ * 100).toFixed(0) : '72';
  const hasListings = (summary.totalListings || 0) > 0;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Investment Dashboard</h1>
          <p className="muted" style={{ marginTop: '0.5rem' }}>
            Real-time analytics for Indian short-term rentals
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="badge badge--success">Live</span>
          <span className="muted small">Updated just now</span>
        </div>
      </div>

      {!hasListings && (
        <div className="card empty-state" style={{ marginBottom: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
            <Building2 size={48} style={{ color: 'var(--muted)' }} />
          </div>
          <h2 className="empty-state__title">No listing data yet</h2>
          <p className="empty-state__desc">
            Charts need documents in MongoDB. From the <code>server</code> folder run:
          </p>
          <pre className="code-block" style={{ textAlign: 'left', maxWidth: '300px', margin: '1rem auto' }}>
            npm run seed:listings
          </pre>
          <p className="muted small">Then refresh this page (and ensure you are logged in).</p>
        </div>
      )}

      {hasListings && (
        <>
          <div className="dashboard-stats">
            <div className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-card__label">Listings tracked</div>
                  <div className="stat-card__value">{summary.totalListings}</div>
                </div>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '10px', 
                  background: 'var(--accent-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent)'
                }}>
                  <Building2 size={20} />
                </div>
              </div>
              <div className="stat-card__change">
                <ArrowUpRight size={12} style={{ display: 'inline' }} /> Across India
              </div>
            </div>

            <div className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-card__label">Avg nightly rate</div>
                  <div className="stat-card__value">{formatNightPrice(summary.avgPrice)}</div>
                </div>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '10px', 
                  background: '#e7f5ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-secondary)'
                }}>
                  <TrendingUp size={20} />
                </div>
              </div>
              <div className="stat-card__change">
                Per night in ₹
              </div>
            </div>

            <div className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-card__label">Est. monthly net</div>
                  <div className="stat-card__value">{formatNightPrice(summary.monthlyIncomeEstimate)}</div>
                </div>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '10px', 
                  background: 'var(--success-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--success)'
                }}>
                  <Calendar size={20} />
                </div>
              </div>
              <div className="stat-card__change">
                Based on {occPct}% occupancy
              </div>
            </div>

            <div className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-card__label">ROI estimate</div>
                  <div className="stat-card__value">{summary.roiPercentAssumption}%</div>
                </div>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '10px', 
                  background: '#fff3cd',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#856404'
                }}>
                  <Percent size={20} />
                </div>
              </div>
              <div className="stat-card__change">
                Placeholder basis
              </div>
            </div>
          </div>

          {summary.note && (
            <div className="alert alert--info" style={{ marginBottom: '1.5rem' }}>
              {summary.note}
            </div>
          )}

          <div className="charts-grid">
            <div className="chart-card">
              <h3>Best locations by price</h3>
              {bestLocations?.length ? (
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={bestLocations} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-25} height={60} />
                      <YAxis tickFormatter={(v) => `₹${v}`} />
                      <Tooltip formatter={(v) => formatNightPrice(v)} content={<CustomTooltip />} />
                      <Bar dataKey="avgPrice" fill="#e63946" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="muted" style={{ textAlign: 'center', padding: '3rem 0' }}>
                  No location data available
                </p>
              )}
            </div>

            <div className="chart-card">
              <h3>Room type pricing</h3>
              {charts?.roomTypeAvgPrice?.length ? (
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={charts.roomTypeAvgPrice} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tickFormatter={(v) => `₹${v}`} />
                      <Tooltip formatter={(v) => formatNightPrice(v)} content={<CustomTooltip />} />
                      <Bar dataKey="avgPrice" fill="#1a1a2e" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="muted" style={{ textAlign: 'center', padding: '3rem 0' }}>
                  No room type data available
                </p>
              )}
            </div>

            <div className="chart-card">
              <h3>Category pricing</h3>
              {charts?.categoryAvgPrice?.length ? (
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={charts.categoryAvgPrice} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tickFormatter={(v) => `₹${v}`} />
                      <Tooltip formatter={(v) => formatNightPrice(v)} content={<CustomTooltip />} />
                      <Bar dataKey="avgPrice" fill="#457b9d" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="muted" style={{ textAlign: 'center', padding: '3rem 0' }}>
                  No category data available
                </p>
              )}
            </div>

            <div className="chart-card">
              <h3>Price distribution</h3>
              {charts?.priceDistribution?.some((b) => b.count > 0) ? (
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={charts.priceDistribution}
                        dataKey="count"
                        nameKey="name"
                        outerRadius={100}
                        innerRadius={50}
                        paddingAngle={2}
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        labelLine={{ stroke: '#868e96', strokeWidth: 1 }}
                      >
                        {charts.priceDistribution.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="muted" style={{ textAlign: 'center', padding: '3rem 0' }}>
                  No price distribution data
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
