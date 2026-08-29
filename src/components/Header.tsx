import React from 'react';
import { Bike, RefreshCw, Clock, MapPin, Sparkles } from 'lucide-react';

interface HeaderProps {
  lastUpdated: string | null;
  isLoading: boolean;
  onRefresh: () => void;
  cached: boolean;
  stale?: boolean;
  warning?: string;
  autoRefreshCountdown: number;
  totalStationsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  lastUpdated,
  isLoading,
  onRefresh,
  cached,
  stale,
  warning,
  autoRefreshCountdown,
  totalStationsCount,
}) => {
  return (
    <header className="bg-[#222222] text-white shadow-md border-bottom border-dark">
      <div className="container py-3">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          {/* Logo and Brand Title */}
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center bg-[#FBD023] text-gray-900 rounded-3 shadow-sm font-black"
              style={{ width: '48px', height: '48px', minWidth: '48px' }}
            >
              <Bike size={28} strokeWidth={2.4} />
            </div>
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h1 className="h4 mb-0 fw-bold tracking-tight text-white d-flex align-items-center gap-2">
                  臺北市 YouBike 即時查詢
                </h1>
                <span
                  className="badge bg-[#FBD023] text-gray-900 font-extrabold px-2.5 py-1 rounded-pill"
                  style={{ fontSize: '0.75rem', letterSpacing: '0.02em' }}
                >
                  YouBike 2.0 即時資料
                </span>
              </div>
              <p className="text-gray-400 small mb-0 mt-1 d-flex align-items-center gap-2">
                <MapPin size={14} className="text-[#FBD023]" />
                <span>臺北市開放資料平臺 (Open Data) 即時同步</span>
                <span className="d-none d-sm-inline">•</span>
                <span className="d-none d-sm-inline">全市共 {totalStationsCount > 0 ? totalStationsCount.toLocaleString() : '1,500+'} 站點</span>
              </p>
            </div>
          </div>

          {/* Right Actions & Status */}
          <div className="d-flex align-items-center gap-2 flex-wrap justify-content-md-end">
            <div className="bg-[#2d2d2d] px-3 py-2 rounded-3 text-start small border border-gray-700 d-flex align-items-center gap-2.5">
              <span className="live-dot" title="即時資料同步中"></span>
              <div>
                <div className="d-flex align-items-center gap-1 text-gray-300" style={{ fontSize: '0.75rem' }}>
                  <Clock size={12} className="text-gray-400" />
                  <span>最後更新</span>
                  <span className="text-[#FBD023] fw-bold ms-1">
                    {lastUpdated ? lastUpdated.split(' ')[1] || lastUpdated : '載入中...'}
                  </span>
                </div>
                <div className="text-gray-400" style={{ fontSize: '0.7rem' }}>
                  {autoRefreshCountdown > 0 ? `${autoRefreshCountdown} 秒後自動重整` : '更新中...'}
                </div>
              </div>
            </div>

            <button
              type="button"
              id="btn-refresh-data"
              onClick={onRefresh}
              disabled={isLoading}
              className="btn btn-primary-theme d-flex align-items-center gap-2"
              title="立即從伺服器取得最新資料"
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              <span className="d-none d-sm-inline">{isLoading ? '載入中...' : '重新整理'}</span>
              <span className="d-inline d-sm-none">{isLoading ? '載入' : '重整'}</span>
            </button>
          </div>
        </div>

        {/* Warning Banner if any */}
        {warning && (
          <div className="alert bg-[#332a00] text-[#fde047] border border-[#715f00] py-2 px-3 mt-3 mb-0 d-flex align-items-center gap-2 small rounded-3">
            <Sparkles size={16} />
            <span>{warning}</span>
          </div>
        )}
      </div>
    </header>
  );
};

