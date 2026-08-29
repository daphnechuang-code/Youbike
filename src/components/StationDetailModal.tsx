import React from 'react';
import {
  X,
  MapPin,
  Bike,
  ParkingSquare,
  Clock,
  ExternalLink,
  Navigation,
  Star,
  Hash,
  Compass,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lock,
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

interface StationDetailModalProps {
  station: YouBikeRawStation | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (sno: string) => void;
  userLocation: UserLocation | null;
}

export const StationDetailModal: React.FC<StationDetailModalProps> = ({
  station,
  onClose,
  isFavorite,
  onToggleFavorite,
  userLocation,
}) => {
  if (!station) return null;

  const { cleanName, rawName, version } = cleanStationName(station.sna);
  const statusInfo = getStationStatus(station);
  const rentBikes = Number(station.available_rent_bikes ?? station.sbi ?? 0);
  const returnDocks = Number(station.available_return_bikes ?? station.bemp ?? 0);
  const totalDocks = Number(station.total ?? station.tot ?? (rentBikes + returnDocks));
  const updateTimeFormatted = formatUpdateTime(station.updateTime || station.mday || station.srcUpdateTime);

  const lat = station.latitude || station.lat;
  const lng = station.longitude || station.lng;
  let distanceStr = '';
  if (userLocation && lat && lng) {
    const dist = calculateDistanceKm(userLocation.lat, userLocation.lng, lat, lng);
    distanceStr = formatDistance(dist);
  }

  const totalForBar = Math.max(totalDocks, rentBikes + returnDocks, 1);
  const bikePercent = Math.min(100, Math.round((rentBikes / totalForBar) * 100));
  const returnPercent = Math.min(100, 100 - bikePercent);

  let StatusIcon = CheckCircle2;
  if (statusInfo.status === 'suspended') StatusIcon = Lock;
  else if (statusInfo.status === 'active_empty') StatusIcon = XCircle;
  else if (statusInfo.status === 'active_low') StatusIcon = AlertTriangle;

  return (
    <div
      className="modal show d-block"
      tabIndex={-1}
      style={{ backgroundColor: 'rgba(20, 20, 20, 0.7)', backdropFilter: 'blur(4px)', zIndex: 1060 }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content border-0 shadow-2xl rounded-4 overflow-hidden">
          {/* Modal Header */}
          <div className="modal-header bg-[#222222] text-white px-4 py-3 border-0">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="badge bg-[#FBD023] text-gray-900 font-extrabold px-2.5 py-1 rounded-pill">
                {station.sarea}
              </span>
              <span className="badge bg-gray-700 text-gray-200 font-semibold px-2 py-1 rounded-pill">
                YouBike {version}
              </span>
              <h5 className="modal-title font-extrabold mb-0 text-white ms-1">{cleanName}</h5>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              aria-label="關閉"
              onClick={onClose}
            ></button>
          </div>

          {/* Modal Body */}
          <div className="modal-body p-4 bg-white">
            {/* Status & Favorite Bar */}
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4 p-3 rounded-3 bg-gray-50 border border-gray-100">
              <div className="d-flex align-items-center gap-2">
                <span className={`badge-status ${
                  statusInfo.status === 'active_sufficient' ? 'badge-status-sufficient' :
                  statusInfo.status === 'active_low' ? 'badge-status-low' :
                  statusInfo.status === 'active_empty' ? 'badge-status-empty' : 'badge-status-suspended'
                }`} style={{ fontSize: '0.9rem', padding: '0.4rem 0.85rem' }}>
                  <StatusIcon size={16} />
                  <span>{statusInfo.label}</span>
                </span>
                <span className="text-muted small">
                  {statusInfo.status === 'active_sufficient' && '目前車輛充沛，可放心前往借車'}
                  {statusInfo.status === 'active_low' && '車輛剩餘少於 5 輛，建議儘速前往'}
                  {statusInfo.status === 'active_empty' && '目前無可借車輛，可前往鄰近站點'}
                  {statusInfo.status === 'suspended' && '該站點目前暫停營運中'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onToggleFavorite(station.sno)}
                className={`btn btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3 ${
                  isFavorite ? 'bg-[#FBD023] text-gray-900 fw-bold border border-[#e2ba16]' : 'btn-outline-secondary'
                }`}
              >
                <Star size={15} className={isFavorite ? 'fill-current' : ''} />
                <span>{isFavorite ? '已在我的最愛' : '加入我的最愛'}</span>
              </button>
            </div>

            {/* Big Bike & Dock Counters */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-6">
                <div
                  className="p-3.5 rounded-3 text-center border"
                  style={{
                    backgroundColor: statusInfo.status === 'suspended' ? '#f8f9fa' : statusInfo.bgHex,
                    borderColor: statusInfo.status === 'suspended' ? '#dee2e6' : statusInfo.borderHex,
                  }}
                >
                  <div className="d-flex align-items-center justify-content-center gap-2 text-gray-700 fw-bold mb-1">
                    <Bike size={20} className="text-gray-900" />
                    <span>即時可借車輛</span>
                  </div>
                  <div className="metric-number display-4 font-black" style={{ color: statusInfo.colorHex }}>
                    {statusInfo.status === 'suspended' ? '-' : rentBikes}
                  </div>
                  <div className="text-muted small">輛 YouBike 2.0</div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div
                  className="p-3.5 rounded-3 text-center border"
                  style={{
                    backgroundColor: '#f0f9ff',
                    borderColor: '#bae6fd',
                  }}
                >
                  <div className="d-flex align-items-center justify-content-center gap-2 text-gray-700 fw-bold mb-1">
                    <ParkingSquare size={20} className="text-[#2563eb]" />
                    <span>即時可還空位</span>
                  </div>
                  <div className="metric-number display-4 font-black text-[#2563eb]">
                    {statusInfo.status === 'suspended' ? '-' : returnDocks}
                  </div>
                  <div className="text-muted small">個空位格</div>
                </div>
              </div>
            </div>

            {/* Capacity Progress Bar */}
            <div className="p-3 bg-gray-50 rounded-3 border border-gray-100 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small font-bold text-gray-800">車格容量分佈</span>
                <span className="small text-muted font-medium">總車格數：{totalDocks} 格</span>
              </div>
              <div className="progress" style={{ height: '14px', borderRadius: '9999px', backgroundColor: '#e5e7eb' }}>
                <div
                  className="progress-bar"
                  role="progressbar"
                  style={{ width: `${bikePercent}%`, backgroundColor: statusInfo.colorHex }}
                  aria-valuenow={bikePercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  {bikePercent > 15 ? `可借 ${rentBikes}` : ''}
                </div>
                <div
                  className="progress-bar bg-[#2563eb]"
                  role="progressbar"
                  style={{ width: `${returnPercent}%`, opacity: 0.85 }}
                  aria-valuenow={returnPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  {returnPercent > 15 ? `可還 ${returnDocks}` : ''}
                </div>
              </div>
              <div className="d-flex justify-content-between text-muted mt-1.5" style={{ fontSize: '0.75rem' }}>
                <span className="fw-medium">可借車輛 {bikePercent}%</span>
                <span className="fw-medium">可還空位 {returnPercent}%</span>
              </div>
            </div>

            {/* Station Details List */}
            <div className="row g-3 text-start">
              <div className="col-12 col-md-6">
                <div className="d-flex align-items-start gap-2">
                  <MapPin size={16} className="text-[#FBD023] mt-1 flex-shrink-0" />
                  <div>
                    <div className="text-muted small">中文地址</div>
                    <div className="fw-semibold text-gray-900">{station.ar || '無地址資料'}</div>
                    {station.aren && <div className="text-muted small">{station.aren}</div>}
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="d-flex align-items-start gap-2">
                  <Hash size={16} className="text-gray-700 mt-1 flex-shrink-0" />
                  <div>
                    <div className="text-muted small">站點編號與全名</div>
                    <div className="fw-semibold text-gray-900">{rawName}</div>
                    <div className="text-muted small">代碼：{station.sno}</div>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="d-flex align-items-start gap-2">
                  <Clock size={16} className="text-muted mt-1 flex-shrink-0" />
                  <div>
                    <div className="text-muted small">開放資料更新時間</div>
                    <div className="fw-semibold text-gray-900">{updateTimeFormatted}</div>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="d-flex align-items-start gap-2">
                  <Compass size={16} className="text-muted mt-1 flex-shrink-0" />
                  <div>
                    <div className="text-muted small">經緯度座標 {distanceStr && `(${distanceStr})`}</div>
                    <div className="fw-semibold text-gray-900 font-mono">
                      {lat && lng ? `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}` : '無座標資料'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="modal-footer bg-gray-50 px-4 py-3 border-top d-flex justify-content-between">
            <button type="button" className="btn btn-outline-secondary rounded-pill px-3" onClick={onClose}>
              關閉
            </button>
            <a
              href={getGoogleMapUrl(station)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary-theme d-flex align-items-center gap-2"
            >
              <Navigation size={16} />
              <span>開啟 Google 地圖導航</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

