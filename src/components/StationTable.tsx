import React from 'react';
import {
  Bike,
  ParkingSquare,
  Clock,
  Star,
  ExternalLink,
  Info,
  Navigation,
} from 'lucide-react';
import { YouBikeRawStation, UserLocation } from '../types';
import {
  getStationStatus,
  cleanStationName,
  formatUpdateTime,
  calculateDistanceKm,
  formatDistance,
  getGoogleMapUrl,
} from '../utils/youbike';

interface StationTableProps {
  stations: YouBikeRawStation[];
  favoriteSet: Set<string>;
  onToggleFavorite: (sno: string) => void;
  userLocation: UserLocation | null;
  onSelectStation: (station: YouBikeRawStation) => void;
}

export const StationTable: React.FC<StationTableProps> = ({
  stations,
  favoriteSet,
  onToggleFavorite,
  userLocation,
  onSelectStation,
}) => {
  return (
    <div className="card border shadow-sm overflow-hidden bg-white mb-4">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="bg-gray-50 border-bottom text-gray-800">
            <tr style={{ fontSize: '0.85rem' }}>
              <th style={{ width: '44px' }} className="text-center">★</th>
              <th style={{ minWidth: '180px' }}>站點名稱</th>
              <th style={{ width: '95px' }}>行政區</th>
              <th style={{ minWidth: '200px' }}>地址</th>
              <th style={{ width: '110px' }} className="text-center">可借車輛</th>
              <th style={{ width: '110px' }} className="text-center">可還空位</th>
              <th style={{ width: '100px' }} className="text-center">狀態</th>
              <th style={{ width: '150px' }}>更新時間</th>
              <th style={{ width: '100px' }} className="text-end">操作</th>
            </tr>
          </thead>
          <tbody>
            {stations.map((station) => {
              const { cleanName, version } = cleanStationName(station.sna);
              const statusInfo = getStationStatus(station);
              const isFav = favoriteSet.has(station.sno);
              const rentBikes = Number(station.available_rent_bikes ?? station.sbi ?? 0);
              const returnDocks = Number(station.available_return_bikes ?? station.bemp ?? 0);
              const updateTimeFormatted = formatUpdateTime(
                station.updateTime || station.mday || station.srcUpdateTime
              );

              const lat = station.latitude || station.lat;
              const lng = station.longitude || station.lng;
              let distanceStr = '';
              if (userLocation && lat && lng) {
                const dist = calculateDistanceKm(userLocation.lat, userLocation.lng, lat, lng);
                distanceStr = formatDistance(dist);
              }

              return (
                <tr key={station.sno} className="cursor-pointer" onClick={() => onSelectStation(station)}>
                  {/* Star Favorite */}
                  <td className="text-center" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(station.sno)}
                      className="btn btn-sm p-0 border-0"
                      title={isFav ? '從我的最愛移除' : '加入我的最愛'}
                    >
                      <Star size={16} className={isFav ? 'fill-[#f59e0b] text-[#f59e0b]' : 'text-gray-300'} />
                    </button>
                  </td>

                  {/* Station Name & Version */}
                  <td>
                    <div className="fw-bold text-gray-900 d-flex align-items-center gap-1.5 flex-wrap">
                      <span>{cleanName}</span>
                      <span className="badge bg-gray-100 text-gray-700 font-semibold border rounded-pill" style={{ fontSize: '0.65rem' }}>
                        2.0
                      </span>
                      {distanceStr && (
                        <span className="badge bg-amber-50 text-amber-900 border border-amber-200 rounded-pill d-inline-flex align-items-center gap-1" style={{ fontSize: '0.65rem' }}>
                          <Navigation size={9} />
                          {distanceStr}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* District */}
                  <td>
                    <span className="badge bg-[#222222] text-[#FBD023] font-bold rounded-pill" style={{ fontSize: '0.75rem' }}>
                      {station.sarea}
                    </span>
                  </td>

                  {/* Address */}
                  <td>
                    <span className="text-muted small text-truncate d-inline-block" style={{ maxWidth: '240px' }} title={station.ar}>
                      {station.ar || '無地址資料'}
                    </span>
                  </td>

                  {/* Available Bikes */}
                  <td className="text-center">
                    <span
                      className="metric-number fs-5 font-black px-2.5 py-1 rounded-3 d-inline-block"
                      style={{
                        color: statusInfo.colorHex,
                        backgroundColor: statusInfo.status === 'suspended' ? '#f8f9fa' : statusInfo.bgHex,
                      }}
                    >
                      {statusInfo.status === 'suspended' ? '-' : rentBikes}
                    </span>
                  </td>

                  {/* Return Docks */}
                  <td className="text-center">
                    <span className="metric-number fs-5 font-black text-[#2563eb] px-2.5 py-1 rounded-3 d-inline-block" style={{ backgroundColor: '#f0f9ff' }}>
                      {statusInfo.status === 'suspended' ? '-' : returnDocks}
                    </span>
                  </td>

                  {/* Status Badge */}
                  <td className="text-center">
                    <span className={`badge-status ${
                      statusInfo.status === 'active_sufficient' ? 'badge-status-sufficient' :
                      statusInfo.status === 'active_low' ? 'badge-status-low' :
                      statusInfo.status === 'active_empty' ? 'badge-status-empty' : 'badge-status-suspended'
                    }`} style={{ fontSize: '0.725rem', padding: '0.25rem 0.6rem' }}>
                      {statusInfo.label}
                    </span>
                  </td>

                  {/* Update Time */}
                  <td>
                    <div className="text-muted small d-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
                      <Clock size={12} />
                      <span>{updateTimeFormatted}</span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="text-end" onClick={(e) => e.stopPropagation()}>
                    <div className="d-flex align-items-center justify-content-end gap-1">
                      <a
                        href={getGoogleMapUrl(station)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline-secondary p-1 rounded-circle"
                        title="Google 地圖導航"
                      >
                        <ExternalLink size={14} />
                      </a>
                      <button
                        type="button"
                        onClick={() => onSelectStation(station)}
                        className="btn btn-sm btn-outline-dark p-1 rounded-circle"
                        title="查看詳情"
                      >
                        <Info size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

