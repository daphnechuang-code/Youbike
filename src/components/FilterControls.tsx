import React from 'react';
import {
  Search,
  MapPin,
  Bike,
  ListFilter,
  ArrowUpDown,
  Star,
  Compass,
  X,
  RotateCcw,
  LayoutGrid,
  Table as TableIcon,
} from 'lucide-react';
import { FilterOptions } from '../types';

interface FilterControlsProps {
  filters: FilterOptions;
  onFilterChange: <K extends keyof FilterOptions>(key: K, value: FilterOptions[K]) => void;
  onResetFilters: () => void;
  districtsList: string[];
  viewMode: 'grid' | 'table';
  onViewModeChange: (mode: 'grid' | 'table') => void;
  onLocateUser: () => void;
  isLocating: boolean;
  hasUserLocation: boolean;
  favoritesCount: number;
}

export const FilterControls: React.FC<FilterControlsProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  districtsList,
  viewMode,
  onViewModeChange,
  onLocateUser,
  isLocating,
  hasUserLocation,
  favoritesCount,
}) => {
  return (
    <div className="card border p-3 p-md-4 mb-4 bg-white shadow-sm">
      <div className="d-flex flex-column gap-3">
        {/* Row 1: Primary Search and District */}
        <div className="row g-2 g-md-3">
          {/* District Select */}
          <div className="col-12 col-md-4 col-lg-3">
            <label htmlFor="select-district" className="form-label small fw-bold text-gray-800 mb-1 d-flex align-items-center gap-1.5">
              <MapPin size={15} className="text-[#FBD023]" />
              <span>臺北市行政區</span>
            </label>
            <select
              id="select-district"
              className="form-select border-gray-200"
              value={filters.district}
              onChange={(e) => onFilterChange('district', e.target.value)}
            >
              <option value="">全部行政區 (全臺北市)</option>
              {districtsList.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>

          {/* Keyword Search (Station Name or Address) */}
          <div className="col-12 col-md-8 col-lg-5">
            <label htmlFor="input-keyword" className="form-label small fw-bold text-gray-800 mb-1 d-flex align-items-center justify-content-between">
              <span className="d-flex align-items-center gap-1.5">
                <Search size={15} className="text-[#FBD023]" />
                <span>站點名稱 / 地址關鍵字</span>
              </span>
              {filters.keyword && (
                <button
                  type="button"
                  onClick={() => onFilterChange('keyword', '')}
                  className="btn btn-link p-0 text-muted small text-decoration-none fw-medium"
                  style={{ fontSize: '0.75rem' }}
                >
                  清除文字
                </button>
              )}
            </label>
            <div className="input-group">
              <span className="input-group-text bg-gray-50 border-gray-200 text-gray-400">
                <Search size={16} />
              </span>
              <input
                type="text"
                id="input-keyword"
                className="form-control border-gray-200 border-start-0 ps-0"
                placeholder="例如：捷運台北車站、大安森林公園、信義路..."
                value={filters.keyword}
                onChange={(e) => onFilterChange('keyword', e.target.value)}
              />
              {filters.keyword && (
                <button
                  type="button"
                  className="btn btn-outline-secondary border-gray-200 border-start-0"
                  onClick={() => onFilterChange('keyword', '')}
                  title="清除關鍵字"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {/* Min Available Bikes */}
          <div className="col-6 col-md-6 col-lg-2">
            <label htmlFor="select-min-bikes" className="form-label small fw-bold text-gray-800 mb-1 d-flex align-items-center gap-1.5">
              <Bike size={15} className="text-[#FBD023]" />
              <span>最低可借車輛數</span>
            </label>
            <select
              id="select-min-bikes"
              className="form-select border-gray-200"
              value={filters.minBikes}
              onChange={(e) => onFilterChange('minBikes', Number(e.target.value))}
            >
              <option value={0}>不限 (全部)</option>
              <option value={1}>至少 1 輛以上</option>
              <option value={3}>至少 3 輛以上</option>
              <option value={5}>至少 5 輛 (車輛充足)</option>
              <option value={10}>至少 10 輛以上</option>
              <option value={20}>至少 20 輛以上</option>
            </select>
          </div>

          {/* Limit Max Displayed Stations */}
          <div className="col-6 col-md-6 col-lg-2">
            <label htmlFor="select-limit" className="form-label small fw-bold text-gray-800 mb-1 d-flex align-items-center gap-1.5">
              <ListFilter size={15} className="text-[#FBD023]" />
              <span>最多顯示站點數</span>
            </label>
            <select
              id="select-limit"
              className="form-select border-gray-200"
              value={filters.limit}
              onChange={(e) => onFilterChange('limit', Number(e.target.value))}
            >
              <option value={20}>顯示 20 站</option>
              <option value={50}>顯示 50 站</option>
              <option value={100}>顯示 100 站</option>
              <option value={200}>顯示 200 站</option>
              <option value={0}>全部顯示 (無限制)</option>
            </select>
          </div>
        </div>

        {/* Row 2: Secondary Filters & Actions */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 pt-3 border-top border-gray-100">
          {/* Left Quick Filters & Sort */}
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {/* Sort Selection */}
            <div className="d-flex align-items-center gap-1">
              <span className="small text-muted d-none d-sm-inline font-medium">排序：</span>
              <div className="input-group input-group-sm" style={{ width: 'auto' }}>
                <span className="input-group-text bg-gray-50 text-gray-500 border-gray-200">
                  <ArrowUpDown size={14} />
                </span>
                <select
                  id="select-sort-by"
                  className="form-select form-select-sm border-gray-200"
                  value={filters.sortBy}
                  onChange={(e) => onFilterChange('sortBy', e.target.value as any)}
                  style={{ width: '150px' }}
                >
                  <option value="default">預設排序</option>
                  <option value="rent_desc">可借車輛 (多→少)</option>
                  <option value="return_desc">可還空位 (多→少)</option>
                  <option value="name_asc">站點名稱 (A→Z)</option>
                  <option value="district">行政區分組</option>
                  {hasUserLocation && <option value="distance">依距離最近</option>}
                </select>
              </div>
            </div>

            {/* GPS Nearby Button */}
            <button
              type="button"
              id="btn-gps-nearby"
              onClick={onLocateUser}
              disabled={isLocating}
              className={`btn btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3 ${
                hasUserLocation ? 'bg-[#059669] text-white fw-bold' : 'btn-outline-secondary'
              }`}
              title="使用 GPS 定位找最近的 YouBike 站點"
            >
              <Compass size={14} className={isLocating ? 'animate-spin' : ''} />
              <span>{isLocating ? '定位中...' : hasUserLocation ? '已定位(依距離)' : '定位找附近'}</span>
            </button>

            {/* Favorites Toggle */}
            <button
              type="button"
              id="btn-toggle-favorites"
              onClick={() => onFilterChange('onlyFavorites', !filters.onlyFavorites)}
              className={`btn btn-sm d-flex align-items-center gap-1.5 rounded-pill px-3 ${
                filters.onlyFavorites ? 'bg-[#FBD023] text-gray-900 fw-bold border border-[#e2ba16]' : 'btn-outline-secondary'
              }`}
            >
              <Star size={14} className={filters.onlyFavorites ? 'fill-current' : ''} />
              <span>我的最愛 ({favoritesCount})</span>
            </button>

            {/* Reset Filters */}
            {(filters.district ||
              filters.keyword ||
              filters.minBikes > 0 ||
              filters.onlyFavorites ||
              filters.statusFilter !== 'all' ||
              filters.sortBy !== 'default') && (
              <button
                type="button"
                id="btn-reset-filters"
                onClick={onResetFilters}
                className="btn btn-sm btn-link text-danger p-0 d-flex align-items-center gap-1 text-decoration-none ms-1 fw-semibold"
                title="重設所有篩選條件"
              >
                <RotateCcw size={13} />
                <span>重設條件</span>
              </button>
            )}
          </div>

          {/* Right View Mode Toggle */}
          <div className="d-flex align-items-center gap-2 justify-content-end">
            <span className="small text-muted d-none d-md-inline font-medium">檢視模式：</span>
            <div className="btn-group btn-group-sm" role="group" aria-label="檢視切換">
              <button
                type="button"
                id="btn-view-grid"
                onClick={() => onViewModeChange('grid')}
                className={`btn ${viewMode === 'grid' ? 'btn-dark-bento' : 'btn-outline-secondary'}`}
                title="卡片網格檢視"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                id="btn-view-table"
                onClick={() => onViewModeChange('table')}
                className={`btn ${viewMode === 'table' ? 'btn-dark-bento' : 'btn-outline-secondary'}`}
                title="清單表格檢視"
              >
                <TableIcon size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

