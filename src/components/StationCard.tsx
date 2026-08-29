import React from 'react';
import {
  Bike,
  ParkingSquare,
  MapPin,
  Clock,
  Navigation,
  Star,
  Lock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ExternalLink,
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

interface StationCardProps {
  station: YouBikeRawStation;
  isFavorite: boolean;
  onToggleFavorite: (sno: string) => void;
  userLocation: UserLocation | null;
  onSelectStation: (station: YouBikeRawStation) => void;
}

export const StationCard: React.FC<StationCardProps> = ({
  station,
  isFavorite,
  onToggleFavorite,
  userLocation,
  onSelectStation,
}) => {
  const { cleanName, version } = cleanStationName(station.sna);
  const statusInfo = getStationStatus(station);
  const rentBikes = Number(station.available_rent_bikes ?? station.sbi ?? 0);
  const returnDocks = Number(station.available_return_bikes ?? station.bemp ?? 0);
  const totalDocks = Number(station.total ?? station.tot ?? (rentBikes + returnDocks));
  const updateTimeFormatted = formatUpdateTime(station.updateTime || station.mday || station.srcUpdateTime);

  // Distance calculation if user location exists
  const lat = station.latitude || station.lat;
  const lng = station.longitude || station.lng;
  let distanceStr = '';
  if (userLocation && lat && lng) {
    const dist = calculateDistanceKm(userLocation.lat, userLocation.lng, lat, lng);
    distanceStr = formatDistance(dist);
  }

  // Calculate percentage of bikes for progress bar
  const totalForBar = Math.max(totalDocks, rentBikes + returnDocks, 1);
  const bikePercent = Math.min(100, Math.round((rentBikes / totalForBar) * 100));

  // Determine card border status class
  let statusClass = 'status-sufficient';
  let StatusIcon = CheckCircle2;
  if (statusInfo.status === 'suspended') {
    statusClass = 'status-suspended';
    StatusIcon = Lock;
  } else if (statusInfo.status === 'active_empty') {
    statusClass = 'status-empty';
    StatusIcon = XCircle;
  } else if (statusInfo.status === 'active_low') {
    statusClass = 'status-low';
    StatusIcon = AlertTriangle;
  }

  return (
    <div className={`card h-100 bg-white station-card ${statusClass} position-relative overflow-hidden`}>
      <div className="card-body p-3.5 d-flex flex-column justify-content-between">
        {/* Top Header: District, Version & Favorite */}
        <div>
          <div className="d-flex align-items-center justify-content-between mb-2">
            <div className="d-flex align-items-center gap-1.5 flex-wrap">
              <span className="badge bg-[#222222] text-[#FBD023] font-bold px-2.5 py-1 rounded-pill" style={{ fontSize: '0.75rem' }}>
                {station.sarea || '臺北市'}
              </span>
              <span className="badge bg-gray-100 text-gray-700 font-semibold border px-2 py-1 rounded-pill" style={{ fontSize: '0.75rem' }}>
                YouBike {version}
              </span>
              {distanceStr && (
                <span className="badge bg-amber-50 text-amber-900 border border-amber-200 px-2 py-1 rounded-pill d-inline-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
                  <Navigation size={10} />
                  <span>{distanceStr}</span>
                </span>
              )}
            </div>

            {/* Favorite Star Button */}
            <button
              type="button"
              id={`fav-btn-${station.sno}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(station.sno);
              }}
              className="btn btn-sm p-1 border-0"
              title={isFavorite ? '從我的最愛移除' : '加入我的最愛'}
              style={{ lineHeight: 1 }}
            >
              <Star size={18} className={isFavorite ? 'fill-[#f59e0b] text-[#f59e0b]' : 'text-gray-300 hover:text-gray-400'} />
            </button>
          </div>

          {/* Station Name */}
          <h2
            className="h5 font-extrabold text-gray-900 mb-1 d-flex align-items-start gap-1 cursor-pointer hover:text-blue-600 transition-colors"
            onClick={() => onSelectStation(station)}
            title="點擊查看站點詳細資訊"
            style={{ wordBreak: 'break-word', lineHeight: 1.35 }}
          >
            {cleanName}
          </h2>

          {/* Address */}
          <div className="text-muted small d-flex align-items-start gap-1 mb-3" style={{ minHeight: '36px' }}>
            <MapPin size={14} className="text-[#FBD023] flex-shrink-0 mt-1" />
            <span className="text-truncate-2" title={station.ar}>
              {station.ar || '地址無資料'}
            </span>
          </div>
        </div>

        {/* Middle: Available Bikes vs Return Docks Numbers in Bento Pill Format */}
        <div className="my-2">
          <div className="row g-2">
            {/* 可借車輛數 */}
            <div className="col-6">
              <div
                className="bike-stat-pill rent h-100 d-flex flex-column align-items-center justify-content-center p-2.5 rounded-3"
                style={{
                  backgroundColor: statusInfo.status === 'suspended' ? '#f8f9fa' : statusInfo.bgHex,
                  borderColor: statusInfo.status === 'suspended' ? '#dee2e6' : statusInfo.borderHex,
                }}
              >
                <div className="d-flex align-items-center gap-1 text-gray-600 small fw-bold">
                  <Bike size={14} className="text-gray-800" />
                  <span>可借車輛</span>
                </div>
                <div
                  className="metric-number fs-3 mt-1 font-black"
                  style={{ color: statusInfo.colorHex }}
                >
                  {statusInfo.status === 'suspended' ? '-' : rentBikes}
                </div>
              </div>
            </div>

            {/* 可還空位數 */}
            <div className="col-6">
              <div
                className="bike-stat-pill return h-100 d-flex flex-column align-items-center justify-content-center p-2.5 rounded-3"
                style={{
                  backgroundColor: '#f0f9ff',
                  borderColor: '#bae6fd',
                }}
              >
                <div className="d-flex align-items-center gap-1 text-gray-600 small fw-bold">
                  <ParkingSquare size={14} className="text-[#2563eb]" />
                  <span>可還空位</span>
                </div>
                <div className="metric-number fs-3 text-[#2563eb] mt-1 font-black">
                  {statusInfo.status === 'suspended' ? '-' : returnDocks}
                </div>
              </div>
            </div>
          </div>

          {/* Visual Ratio Progress Bar */}
          <div className="mt-2.5">
            <div className="d-flex justify-content-between text-muted" style={{ fontSize: '0.7rem' }}>
              <span className="fw-medium">車輛佔比 ({bikePercent}%)</span>
              <span className="fw-medium">總車格: {totalDocks}</span>
            </div>
            <div className="progress" style={{ height: '6px', backgroundColor: '#e5e7eb', borderRadius: '9999px' }}>
              <div
                className="progress-bar"
                role="progressbar"
                style={{
                  width: `${bikePercent}%`,
                  backgroundColor: statusInfo.colorHex,
                  borderRadius: '9999px',
                }}
                aria-valuenow={bikePercent}
                aria-valuemin={0}
                aria-valuemax={100}
              ></div>
            </div>
          </div>
        </div>

        {/* Bottom: Status Badge, Update Time & Map Link */}
        <div className="pt-2.5 border-top border-gray-100 mt-2">
          <div className="d-flex align-items-center justify-content-between gap-1 mb-2">
            {/* Status Badge */}
            <span className={`badge-status ${
              statusInfo.status === 'active_sufficient' ? 'badge-status-sufficient' :
              statusInfo.status === 'active_low' ? 'badge-status-low' :
              statusInfo.status === 'active_empty' ? 'badge-status-empty' : 'badge-status-suspended'
            }`}>
              <StatusIcon size={12} />
              <span>{statusInfo.label}</span>
            </span>

            {/* Map Direction Link */}
            <a
              href={getGoogleMapUrl(station)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-outline-secondary p-1 px-2.5 rounded-pill d-flex align-items-center gap-1"
              title="在 Google 地圖中開啟導航"
              style={{ fontSize: '0.75rem' }}
            >
              <ExternalLink size={12} />
              <span>地圖導航</span>
            </a>
          </div>

          {/* Update Time */}
          <div className="text-muted d-flex align-items-center justify-content-between" style={{ fontSize: '0.7rem' }}>
            <span className="d-flex align-items-center gap-1">
              <Clock size={11} />
              <span>更新：{updateTimeFormatted}</span>
            </span>
            <span className="text-gray-400 font-mono">#{station.sno.slice(-4)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

