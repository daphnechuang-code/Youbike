import { YouBikeRawStation, BikeStatus, StationStatusInfo, UserLocation } from '../types';

/**
 * 依據規則判定站點狀態：
 * 1. act 不等於 1：停止營運
 * 2. available_rent_bikes 等於 0：無車
 * 3. available_rent_bikes 小於 5：車輛偏少
 * 4. 其他：車輛充足
 */
export function getStationStatus(station: YouBikeRawStation): StationStatusInfo {
  const act = String(station.act ?? '1').trim();
  const rentBikes = Number(station.available_rent_bikes ?? station.sbi ?? 0);

  if (act !== '1') {
    return {
      status: 'suspended',
      label: '停止營運',
      badgeClass: 'badge bg-secondary text-white',
      colorHex: '#6c757d',
      bgHex: '#f1f3f5',
      borderHex: '#ced4da',
    };
  }

  if (rentBikes === 0) {
    return {
      status: 'active_empty',
      label: '無車可借',
      badgeClass: 'badge bg-danger text-white',
      colorHex: '#d9480f',
      bgHex: '#ffe8cc',
      borderHex: '#ffa94d',
    };
  }

  if (rentBikes < 5) {
    return {
      status: 'active_low',
      label: '車輛偏少',
      badgeClass: 'badge bg-warning text-dark',
      colorHex: '#f59f00',
      bgHex: '#fff3bf',
      borderHex: '#ffe066',
    };
  }

  return {
    status: 'active_sufficient',
    label: '車輛充足',
    badgeClass: 'badge bg-success text-white',
    colorHex: '#2b8a3e',
    bgHex: '#d3f9d8',
    borderHex: '#8ce99a',
  };
}

/**
 * 清理站點名稱（移除 YouBike2.0_ 前綴，以便更直覺閱讀，同時保留標籤）
 */
export function cleanStationName(name: string): { cleanName: string; rawName: string; version: string } {
  if (!name) return { cleanName: '未知站點', rawName: '', version: '2.0' };
  const rawName = name;
  let cleanName = name.replace(/^YouBike2\.0_/, '');
  cleanName = cleanName.replace(/^YouBike1\.0_/, '');
  const version = name.includes('YouBike2.0') ? '2.0' : (name.includes('YouBike1.0') ? '1.0' : '2.0');
  return { cleanName, rawName, version };
}

/**
 * 格式化時間
 */
export function formatUpdateTime(timeStr?: string): string {
  if (!timeStr) return '--:--:--';
  // If formatted like "2026-08-29 15:45:00"
  if (timeStr.includes(' ') && timeStr.includes(':')) {
    return timeStr;
  }
  // If formatted like "20260829154500"
  if (timeStr.length === 14) {
    const y = timeStr.slice(0, 4);
    const m = timeStr.slice(4, 6);
    const d = timeStr.slice(6, 8);
    const hh = timeStr.slice(8, 10);
    const mm = timeStr.slice(10, 12);
    const ss = timeStr.slice(12, 14);
    return `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
  }
  return timeStr;
}

/**
 * 計算兩經緯度距離（公里）
 */
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // 地球半徑 km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} 公尺`;
  }
  return `${distanceKm.toFixed(1)} 公里`;
}

/**
 * 取得 Google 地圖導航連結
 */
export function getGoogleMapUrl(station: YouBikeRawStation): string {
  const lat = station.latitude || station.lat;
  const lng = station.longitude || station.lng;
  const { cleanName } = cleanStationName(station.sna);
  const query = encodeURIComponent(`YouBike ${cleanName} ${station.ar || ''}`);
  if (lat && lng) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export const TAIPEI_DISTRICTS = [
  '大安區',
  '信義區',
  '中山區',
  '中正區',
  '松山區',
  '萬華區',
  '士林區',
  '北投區',
  '內湖區',
  '南港區',
  '文山區',
  '大同區',
  '臺大專區',
];
