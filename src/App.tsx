import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Bike,
  RefreshCw,
  AlertTriangle,
  Search,
  RotateCcw,
  Sparkles,
  MapPin,
  Compass,
  ArrowRight,
  Info,
} from 'lucide-react';
import { YouBikeRawStation, FilterOptions, UserLocation } from './types';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { FilterControls } from './components/FilterControls';
import { StationCard } from './components/StationCard';
import { StationTable } from './components/StationTable';
import { StationDetailModal } from './components/StationDetailModal';
import { Footer } from './components/Footer';
import {
  getStationStatus,
  calculateDistanceKm,
  TAIPEI_DISTRICTS,
} from './utils/youbike';

const AUTO_REFRESH_INTERVAL = 30; // seconds

const DEFAULT_FILTERS: FilterOptions = {
  district: '',
  keyword: '',
  minBikes: 0,
  limit: 50,
  statusFilter: 'all',
  sortBy: 'default',
  onlyFavorites: false,
};

export default function App() {
  const [stations, setStations] = useState<YouBikeRawStation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | undefined>(undefined);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [cached, setCached] = useState<boolean>(false);
  const [stale, setStale] = useState<boolean>(false);

  // Auto-refresh countdown
  const [countdown, setCountdown] = useState<number>(AUTO_REFRESH_INTERVAL);

  // Filters State
  const [filters, setFilters] = useState<FilterOptions>(DEFAULT_FILTERS);

  // View Mode: 'grid' or 'table'
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Favorites stored in LocalStorage
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('youbike_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // User Geolocation State
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Modal State
  const [selectedStation, setSelectedStation] = useState<YouBikeRawStation | null>(null);

  // Save favorites to localStorage
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const toggleFavorite = useCallback((sno: string) => {
    setFavoriteIds((prev) => {
      let next: string[];
      if (prev.includes(sno)) {
        next = prev.filter((id) => id !== sno);
      } else {
        next = [...prev, sno];
      }
      try {
        localStorage.setItem('youbike_favorites', JSON.stringify(next));
      } catch (e) {
        console.error('Failed to save favorites to localStorage', e);
      }
      return next;
    });
  }, []);

  // Fetch YouBike Data
  const fetchData = useCallback(async (force = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/youbike${force ? '?force=true' : ''}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setStations(json.data);
        setLastUpdated(json.updatedTime ? new Date(json.updatedTime).toLocaleString('zh-TW') : new Date().toLocaleString('zh-TW'));
        setCached(!!json.cached);
        setStale(!!json.stale);
        setWarning(json.warning);
        setCountdown(AUTO_REFRESH_INTERVAL);
      } else {
        throw new Error(json.error || json.details || '無法取得 YouBike 資料');
      }
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(err.message || '連線伺服器失敗，請確認網路或稍後重試。');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial Load
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchData(false);
          return AUTO_REFRESH_INTERVAL;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [fetchData]);

  // Distinct districts list from data or fallback
  const districtsList = useMemo(() => {
    if (stations.length === 0) return TAIPEI_DISTRICTS;
    const set = new Set<string>();
    stations.forEach((s) => {
      if (s.sarea) set.add(s.sarea.trim());
    });
    const fromData = Array.from(set);
    // Combine with known Taipei districts to preserve order
    const ordered = TAIPEI_DISTRICTS.filter((d) => fromData.includes(d));
    const extras = fromData.filter((d) => !TAIPEI_DISTRICTS.includes(d));
    return [...ordered, ...extras];
  }, [stations]);

  // Handle Geolocation
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      alert('您的瀏覽器不支援地理位置定位功能。');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        setFilters((prev) => ({ ...prev, sortBy: 'distance' }));
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation error:', err.message);
        alert(`無法取得您的定位位置：${err.message || '請確認是否已允許定位權限'}`);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Filter and Sort Processing
  const filteredStations = useMemo(() => {
    const kw = filters.keyword.trim().toLowerCase();
    const targetDistrict = filters.district.trim();

    return stations.filter((station) => {
      // 1. 行政區篩選
      if (targetDistrict && station.sarea !== targetDistrict) {
        return false;
      }

      // 2. 關鍵字篩選 (站名或地址)
      if (kw) {
        const sna = (station.sna || '').toLowerCase();
        const snaen = (station.snaen || '').toLowerCase();
        const ar = (station.ar || '').toLowerCase();
        const aren = (station.aren || '').toLowerCase();
        const sno = (station.sno || '').toLowerCase();

        const match =
          sna.includes(kw) ||
          snaen.includes(kw) ||
          ar.includes(kw) ||
          aren.includes(kw) ||
          sno.includes(kw);

        if (!match) return false;
      }

      // 3. 最低可借車輛數篩選
      const rentBikes = Number(station.available_rent_bikes ?? station.sbi ?? 0);
      if (filters.minBikes > 0 && rentBikes < filters.minBikes) {
        return false;
      }

      // 4. 我的最愛篩選
      if (filters.onlyFavorites && !favoriteSet.has(station.sno)) {
        return false;
      }

      // 5. 狀態篩選
      if (filters.statusFilter && filters.statusFilter !== 'all') {
        const info = getStationStatus(station);
        if (filters.statusFilter === 'sufficient' && info.status !== 'active_sufficient') return false;
        if (filters.statusFilter === 'low' && info.status !== 'active_low') return false;
        if (filters.statusFilter === 'empty' && info.status !== 'active_empty') return false;
        if (filters.statusFilter === 'suspended' && info.status !== 'suspended') return false;
      }

      return true;
    });
  }, [stations, filters, favoriteSet]);

  // Sorted Stations
  const sortedStations = useMemo(() => {
    const list = [...filteredStations];

    switch (filters.sortBy) {
      case 'rent_desc':
        return list.sort((a, b) => {
          const bRent = Number(b.available_rent_bikes ?? b.sbi ?? 0);
          const aRent = Number(a.available_rent_bikes ?? a.sbi ?? 0);
          return bRent - aRent;
        });

      case 'return_desc':
        return list.sort((a, b) => {
          const bReturn = Number(b.available_return_bikes ?? b.bemp ?? 0);
          const aReturn = Number(a.available_return_bikes ?? a.bemp ?? 0);
          return bReturn - aReturn;
        });

      case 'name_asc':
        return list.sort((a, b) => (a.sna || '').localeCompare(b.sna || '', 'zh-Hant'));

      case 'district':
        return list.sort((a, b) => {
          const distComp = (a.sarea || '').localeCompare(b.sarea || '', 'zh-Hant');
          if (distComp !== 0) return distComp;
          return (a.sna || '').localeCompare(b.sna || '', 'zh-Hant');
        });

      case 'distance':
        if (!userLocation) return list;
        return list.sort((a, b) => {
          const latA = a.latitude || a.lat || 0;
          const lngA = a.longitude || a.lng || 0;
          const latB = b.latitude || b.lat || 0;
          const lngB = b.longitude || b.lng || 0;
          const distA = calculateDistanceKm(userLocation.lat, userLocation.lng, latA, lngA);
          const distB = calculateDistanceKm(userLocation.lat, userLocation.lng, latB, lngB);
          return distA - distB;
        });

      case 'default':
      default:
        return list;
    }
  }, [filteredStations, filters.sortBy, userLocation]);

  // Limited Stations for Display
  const displayedStations = useMemo(() => {
    if (filters.limit && filters.limit > 0) {
      return sortedStations.slice(0, filters.limit);
    }
    return sortedStations;
  }, [sortedStations, filters.limit]);

  // Filter Change Handler
  const handleFilterChange = <K extends keyof FilterOptions>(key: K, value: FilterOptions[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      {/* App Header */}
      <Header
        lastUpdated={lastUpdated}
        isLoading={isLoading}
        onRefresh={() => fetchData(true)}
        cached={cached}
        stale={stale}
        warning={warning}
        autoRefreshCountdown={countdown}
        totalStationsCount={stations.length}
      />

      {/* Main Content Area */}
      <main className="container py-4 flex-grow-1">
        {/* Error Alert */}
        {error && (
          <div className="alert alert-danger shadow-sm d-flex align-items-center justify-content-between p-3 rounded-3 mb-4">
            <div className="d-flex align-items-center gap-2">
              <AlertTriangle size={20} className="text-danger flex-shrink-0" />
              <div>
                <strong>資料載入異常：</strong> {error}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
              onClick={() => fetchData(true)}
            >
              <RefreshCw size={14} />
              <span>重新載入</span>
            </button>
          </div>
        )}

        {/* Stats Summary Bar */}
        <StatsBar
          totalStations={stations.length}
          filteredStations={filteredStations}
          statusFilter={filters.statusFilter}
          onStatusFilterChange={(status) => handleFilterChange('statusFilter', status)}
        />

        {/* Filter & Search Controls */}
        <FilterControls
          filters={filters}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          districtsList={districtsList}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onLocateUser={handleLocateUser}
          isLocating={isLocating}
          hasUserLocation={!!userLocation}
          favoritesCount={favoriteIds.length}
        />

        {/* Results Header Info */}
        <div className="d-flex align-items-center justify-content-between mb-3 px-1">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <h2 className="h6 font-extrabold mb-0 text-gray-900">
              查詢結果：共 {filteredStations.length.toLocaleString()} 個站點
            </h2>
            {filters.limit > 0 && filteredStations.length > filters.limit && (
              <span className="badge bg-gray-100 text-gray-600 border rounded-pill" style={{ fontSize: '0.75rem' }}>
                目前顯示前 {displayedStations.length} 站
              </span>
            )}
            {filters.district && (
              <span className="badge bg-[#222222] text-[#FBD023] font-bold rounded-pill" style={{ fontSize: '0.75rem' }}>
                {filters.district}
              </span>
            )}
            {filters.keyword && (
              <span className="badge bg-[#FBD023] text-gray-900 font-bold border border-[#e2ba16] rounded-pill" style={{ fontSize: '0.75rem' }}>
                「{filters.keyword}」
              </span>
            )}
            {filters.minBikes > 0 && (
              <span className="badge bg-amber-100 text-amber-900 font-semibold border border-amber-200 rounded-pill" style={{ fontSize: '0.75rem' }}>
                可借 ≥ {filters.minBikes}
              </span>
            )}
          </div>

          {/* Quick Show All Button if limited */}
          {filters.limit > 0 && filteredStations.length > filters.limit && (
            <button
              type="button"
              onClick={() => handleFilterChange('limit', 0)}
              className="btn btn-sm btn-link text-decoration-none p-0 text-gray-900 hover:text-amber-600 fw-bold d-flex align-items-center gap-1"
              style={{ fontSize: '0.85rem' }}
            >
              <span>展開全部 ({filteredStations.length} 站)</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>

        {/* Loading Spinner Skeleton */}
        {isLoading && stations.length === 0 ? (
          <div className="text-center py-5">
            <div className="spinner-border text-warning" role="status" style={{ width: '3rem', height: '3rem', color: '#FBD023' }}>
              <span className="visually-hidden">載入中...</span>
            </div>
            <div className="mt-3 text-gray-600 fw-bold">正在取得臺北市 YouBike 即時開放資料...</div>
          </div>
        ) : displayedStations.length === 0 ? (
          /* Empty Search Results State */
          <div className="card border p-5 text-center bg-white my-4 shadow-sm">
            <div className="mx-auto text-muted mb-3 bg-[#FBD023] rounded-circle p-3 d-inline-flex text-gray-900">
              <Search size={36} strokeWidth={2.5} />
            </div>
            <h3 className="h5 font-extrabold text-gray-900 mb-2">找不到符合條件的 YouBike 站點</h3>
            <p className="text-muted small mb-4 mx-auto" style={{ maxWidth: '420px' }}>
              請嘗試調整或放寬搜尋關鍵字、行政區、最低可借車輛數等篩選條件。
            </p>
            <div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-dark-bento d-inline-flex align-items-center gap-2"
              >
                <RotateCcw size={16} />
                <span>重設所有查詢條件</span>
              </button>
            </div>
          </div>
        ) : (
          /* Results View: Grid or Table */
          <div>
            {viewMode === 'grid' ? (
              <div className="row g-3">
                {displayedStations.map((station) => (
                  <div key={station.sno} className="col-12 col-md-6 col-lg-4 col-xl-3">
                    <StationCard
                      station={station}
                      isFavorite={favoriteSet.has(station.sno)}
                      onToggleFavorite={toggleFavorite}
                      userLocation={userLocation}
                      onSelectStation={setSelectedStation}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <StationTable
                stations={displayedStations}
                favoriteSet={favoriteSet}
                onToggleFavorite={toggleFavorite}
                userLocation={userLocation}
                onSelectStation={setSelectedStation}
              />
            )}

            {/* Bottom Pagination / Load More Bar */}
            {filters.limit > 0 && filteredStations.length > filters.limit && (
              <div className="text-center mt-4 d-flex justify-content-center gap-2">
                <button
                  type="button"
                  onClick={() => handleFilterChange('limit', filters.limit + 50)}
                  className="btn btn-outline-secondary rounded-pill px-4 py-2"
                >
                  載入更多 50 站 ({displayedStations.length} / {filteredStations.length})
                </button>
                <button
                  type="button"
                  onClick={() => handleFilterChange('limit', 0)}
                  className="btn btn-primary-theme rounded-pill px-4 py-2"
                >
                  顯示全部 {filteredStations.length} 站
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Detail Modal */}
      {selectedStation && (
        <StationDetailModal
          station={selectedStation}
          onClose={() => setSelectedStation(null)}
          isFavorite={favoriteSet.has(selectedStation.sno)}
          onToggleFavorite={toggleFavorite}
          userLocation={userLocation}
        />
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}
