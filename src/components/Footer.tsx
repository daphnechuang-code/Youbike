import React from 'react';
import { Bike, ShieldCheck, Heart, Database, Info } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#222222] text-gray-400 py-4 mt-5 border-top border-dark">
      <div className="container">
        <div className="row g-4 align-items-center">
          <div className="col-12 col-md-6 text-start">
            <div className="d-flex align-items-center gap-2 text-white mb-2">
              <div className="bg-[#FBD023] p-1.5 rounded-2 text-gray-900 font-bold">
                <Bike size={18} strokeWidth={2.4} />
              </div>
              <span className="font-extrabold fs-6 text-white">臺北市 YouBike 即時查詢 Web App</span>
            </div>
            <p className="small mb-1 text-gray-400">
              資料來源：臺北市交通局開放資料平臺 (Taipei City Open Data)
            </p>
            <p className="small mb-0 text-gray-400">
              架構特性：Node.js 後端伺服器代理 Open Data 避免跨域 CORS，無須 API Key，不使用資料庫。
            </p>
          </div>

          <div className="col-12 col-md-6 text-md-end">
            <div className="d-inline-flex flex-column align-items-md-end gap-1 small">
              <div className="d-flex align-items-center gap-2 text-gray-300">
                <ShieldCheck size={15} className="text-[#10b981]" />
                <span>狀態標準：正常營運 / 車輛充足 / 車輛偏少(&lt;5) / 無車(0) / 停用</span>
              </div>
              <div className="text-gray-400" style={{ fontSize: '0.75rem' }}>
                支援手機與桌機響應式介面 • 即時快取防抖機制
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

