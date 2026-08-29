import React from 'react';
import { Bike, ParkingSquare, Layers, AlertCircle, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { YouBikeRawStation } from '../types';
import { getStationStatus } from '../utils/youbike';

interface StatsBarProps {
  totalStations: number;
  filteredStations: YouBikeRawStation[];
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  totalStations,
  filteredStations,
  statusFilter,
  onStatusFilterChange,
}) => {
  // Aggregate metrics from current filtered stations
  const totalBikes = filteredStations.reduce(
    (sum, s) => sum + (Number(s.available_rent_bikes ?? s.sbi ?? 0) || 0),
    0
  );
  const totalReturns = filteredStations.reduce(
    (sum, s) => sum + (Number(s.available_return_bikes ?? s.bemp ?? 0) || 0),
    0
  );

  // Status breakdown
  let countSufficient = 0;
  let countLow = 0;
  let countEmpty = 0;
  let countSuspended = 0;

  filteredStations.forEach((s) => {
    const info = getStationStatus(s);
    if (info.status === 'active_sufficient') countSufficient++;
    else if (info.status === 'active_low') countLow++;
    else if (info.status === 'active_empty') countEmpty++;
    else if (info.status === 'suspended') countSuspended++;
  });

  return (
    <div className="stats-container mb-4">
      {/* 4 Main Bento Summary Cards */}
      <div className="row g-3">
        {/* Filtered Stations */}
        <div className="col-6 col-lg-3">
          <div className="card h-100 p-3 bg-white border d-flex flex-row align-items-center gap-3">
            <div
              className="rounded-3 p-2 d-flex align-items-center justify-content-center text-white bg-[#222222]"
              style={{ width: '46px', height: '46px', minWidth: '46px' }}
            >
              <Layers size={22} className="text-[#FBD023]" />
            </div>
            <div>
              <div className="text-muted small fw-semibold">篩選站點數</div>
              <div className="metric-number fs-4 text-gray-900 lh-1 mt-1 font-black">
                {filteredStations.length.toLocaleString()}{' '}
                <span className="fs-6 fw-normal text-muted">/ {totalStations.toLocaleString()} 站</span>
              </div>
            </div>
          </div>
        </div>

        {/* Total Rentable Bikes */}
        <div className="col-6 col-lg-3">
          <div className="card h-100 p-3 bg-white border d-flex flex-row align-items-center gap-3">
            <div
              className="rounded-3 p-2 d-flex align-items-center justify-content-center text-gray-900 bg-[#FBD023]"
              style={{ width: '46px', height: '46px', minWidth: '46px' }}
            >
              <Bike size={24} strokeWidth={2.4} />
            </div>
            <div>
              <div className="text-muted small fw-semibold">可借車輛總計</div>
              <div className="metric-number fs-4 text-gray-900 lh-1 mt-1 font-black">
                {totalBikes.toLocaleString()}{' '}
                <span className="fs-6 fw-normal text-muted">輛</span>
              </div>
            </div>
          </div>
        </div>

        {/* Total Return Docks */}
        <div className="col-6 col-lg-3">
          <div className="card h-100 p-3 bg-white border d-flex flex-row align-items-center gap-3">
            <div
              className="rounded-3 p-2 d-flex align-items-center justify-content-center text-white bg-[#2563eb]"
              style={{ width: '46px', height: '46px', minWidth: '46px' }}
            >
              <ParkingSquare size={22} />
            </div>
            <div>
              <div className="text-muted small fw-semibold">可還空位總計</div>
              <div className="metric-number fs-4 text-gray-900 lh-1 mt-1 font-black">
                {totalReturns.toLocaleString()}{' '}
                <span className="fs-6 fw-normal text-muted">位</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status Quick Pills */}
        <div className="col-12 col-lg-3">
          <div className="card h-100 p-3 bg-white border d-flex flex-column justify-content-center">
            <div className="text-muted small fw-semibold mb-2 d-flex justify-content-between align-items-center">
              <span>站點狀態分佈</span>
              {statusFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => onStatusFilterChange('all')}
                  className="btn btn-link p-0 text-decoration-none small text-danger fw-bold"
                  style={{ fontSize: '0.75rem' }}
                >
                  清除狀態篩選
                </button>
              )}
            </div>
            <div className="d-flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onStatusFilterChange(statusFilter === 'sufficient' ? 'all' : 'sufficient')}
                className={`badge-status badge-status-sufficient border-0 cursor-pointer ${
                  statusFilter === 'sufficient' ? 'ring-2 ring-[#059669]' : ''
                }`}
                title="點擊篩選車輛充足站點"
              >
                <CheckCircle2 size={13} />
                <span>充足 {countSufficient}</span>
              </button>

              <button
                type="button"
                onClick={() => onStatusFilterChange(statusFilter === 'low' ? 'all' : 'low')}
                className={`badge-status badge-status-low border-0 cursor-pointer ${
                  statusFilter === 'low' ? 'ring-2 ring-[#d97706]' : ''
                }`}
                title="點擊篩選車輛偏少站點"
              >
                <AlertTriangle size={13} />
                <span>偏少 {countLow}</span>
              </button>

              <button
                type="button"
                onClick={() => onStatusFilterChange(statusFilter === 'empty' ? 'all' : 'empty')}
                className={`badge-status badge-status-empty border-0 cursor-pointer ${
                  statusFilter === 'empty' ? 'ring-2 ring-[#dc2626]' : ''
                }`}
                title="點擊篩選無車站點"
              >
                <XCircle size={13} />
                <span>無車 {countEmpty}</span>
              </button>

              {countSuspended > 0 && (
                <button
                  type="button"
                  onClick={() => onStatusFilterChange(statusFilter === 'suspended' ? 'all' : 'suspended')}
                  className={`badge-status badge-status-suspended border-0 cursor-pointer ${
                    statusFilter === 'suspended' ? 'ring-2 ring-[#4b5563]' : ''
                  }`}
                  title="點擊篩選暫停營運站點"
                >
                  <AlertCircle size={13} />
                  <span>停用 {countSuspended}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

