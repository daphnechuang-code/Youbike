export interface YouBikeRawStation {
  sno: string;                  // 站點代號, e.g. "500101001"
  sna: string;                  // 站點名稱, e.g. "YouBike2.0_捷運科技大樓站"
  sarea: string;                // 行政區, e.g. "大安區"
  mday: string;                 // 資料時間, e.g. "2026-08-29 15:45:00"
  ar: string;                   // 地址, e.g. "復興南路二段235號前"
  sareaen?: string;             // 英文行政區
  snaen?: string;               // 英文站名
  aren?: string;                // 英文地址
  total: number;                // 總車格
  available_rent_bikes: number; // 可借車輛
  available_return_bikes: number; // 可還空位
  latitude: number;             // 緯度
  longitude: number;            // 經度
  act: string | number;         // 營運狀態: 1 為正常營運, 其他為暫停營運
  srcUpdateTime?: string;
  updateTime?: string;
  infoTime?: string;
  infoDate?: string;
  tot?: number;                 // alias for total
  sbi?: number;                 // alias for available_rent_bikes
  bemp?: number;                // alias for available_return_bikes
  lat?: number;
  lng?: number;
}

export type BikeStatus = 'active_sufficient' | 'active_low' | 'active_empty' | 'suspended';

export interface StationStatusInfo {
  status: BikeStatus;
  label: string;
  badgeClass: string;
  colorHex: string;
  bgHex: string;
  borderHex: string;
}

export interface FilterOptions {
  district: string;             // 行政區 ("" or "全部" for all)
  keyword: string;              // 關鍵字 (站名或地址)
  minBikes: number;             // 最低可借車輛數 (0 for no limit)
  limit: number;                // 最多顯示站點數 (0 for all, or 20, 50, 100...)
  statusFilter: string;         // "all" | "available" | "has_return" | "sufficient"
  sortBy: 'default' | 'rent_desc' | 'return_desc' | 'name_asc' | 'district' | 'distance';
  onlyFavorites: boolean;       // 僅顯示我的最愛
}

export interface UserLocation {
  lat: number;
  lng: number;
}
