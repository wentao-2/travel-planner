import { useEffect, useRef, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';

// 不同天的路线颜色
const DAY_COLORS = [
  { stroke: '#3b82f6', fill: '#dbeafe' }, // Day 1: 蓝色
  { stroke: '#22c55e', fill: '#dcfce7' }, // Day 2: 绿色
  { stroke: '#f59e0b', fill: '#fef3c7' }, // Day 3: 橙色
  { stroke: '#ec4899', fill: '#fce7f3' }, // Day 4: 粉色
  { stroke: '#8b5cf6', fill: '#ede9fe' }, // Day 5: 紫色
  { stroke: '#06b6d4', fill: '#cffafe' }, // Day 6: 青色
  { stroke: '#ef4444', fill: '#fee2e2' }, // Day 7: 红色
];

const Map = ({ 
  city, 
  attractions = [], 
  hotel = null, 
  selectedAttractions = [],
  routes = [],
  filteredDay = null, // 新增：筛选特定天数
  onAttractionClick,
  onMapClick,
  height = '600px'
}) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);
  const polylinesRef = useRef([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 初始化地图
  useEffect(() => {
    const initMap = async () => {
      try {
        window._AMapSecurityConfig = {
          securityJsCode: import.meta.env.VITE_AMAP_SECURITY_CONFIG || '',
        };

        const AMap = await AMapLoader.load({
          key: import.meta.env.VITE_AMAP_KEY || '',
          version: '2.0',
          plugins: [
            'AMap.ToolBar',
            'AMap.Scale',
            'AMap.Geolocation',
            'AMap.PlaceSearch',
            'AMap.Geocoder',
            'AMap.Riding',
            'AMap.Walking',
            'AMap.Transfer'
          ]
        });

        mapInstance.current = new AMap.Map(mapRef.current, {
          zoom: city?.zoom || 11,
          center: city?.center || [116.407526, 39.90403],
          viewMode: '2D',
          resizeEnable: true
        });

        window.mapInstance = mapInstance.current;

        // 添加控件
        mapInstance.current.addControl(new AMap.ToolBar());
        mapInstance.current.addControl(new AMap.Scale());

        // 地图点击事件
        if (onMapClick) {
          mapInstance.current.on('click', (e) => {
            onMapClick(e.lnglat);
          });
        }

        setLoading(false);
      } catch (err) {
        console.error('地图加载失败:', err);
        setError('地图加载失败，请检查API Key和安全密钥是否正确');
        setLoading(false);
      }
    };

    initMap();

    return () => {
      if (mapInstance.current) {
        mapInstance.current.destroy();
      }
    };
  }, []);

  // 切换城市
  useEffect(() => {
    if (mapInstance.current && city) {
      mapInstance.current.setZoomAndCenter(city.zoom, city.center);
    }
  }, [city]);

  // 清除地图
  const clearMap = () => {
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
    polylinesRef.current.forEach(line => line.setMap(null));
    polylinesRef.current = [];
  };

  // 更新景点标记
  useEffect(() => {
    if (!mapInstance.current) return;

    clearMap();

    // 根据筛选条件过滤景点
    const filteredAttractions = filteredDay !== null
      ? selectedAttractions.filter(a => a.day === filteredDay)
      : attractions;

    // 添加景点标记
    filteredAttractions.forEach((attraction, index) => {
      const isSelected = selectedAttractions.some(a => a.id === attraction.id);
      const isChecked = attraction.checked;
      const isCustom = attraction.isCustom;

      const content = document.createElement('div');
      content.style.cssText = `
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
      `;

      const markerDiv = document.createElement('div');
      const markerColor = isCustom ? (attraction.categoryColor || '#8b5cf6') :
                          isChecked ? '#10b981' : 
                          isSelected ? '#3b82f6' : '#ef4444';
      
      markerDiv.style.cssText = `
        width: ${isCustom ? '36px' : '32px'};
        height: ${isCustom ? '36px' : '32px'};
        border-radius: 50%;
        background: ${markerColor};
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: ${isCustom ? '16px' : '14px'};
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        transition: transform 0.2s;
      `;
      
      if (isCustom) {
        const icons = { food: '🍜', cafe: '☕', shop: '🛍️', view: '🌄', photo: '📸', custom: '📍' };
        markerDiv.textContent = icons[attraction.category] || '📍';
      } else {
        markerDiv.textContent = index + 1;
      }

      markerDiv.onmouseenter = () => { markerDiv.style.transform = 'scale(1.15)'; };
      markerDiv.onmouseleave = () => { markerDiv.style.transform = 'scale(1)'; };

      content.appendChild(markerDiv);

      // 名称标签
      const nameLabel = document.createElement('div');
      nameLabel.textContent = attraction.name;
      nameLabel.style.cssText = `
        margin-top: 4px;
        padding: 2px 8px;
        background: rgba(0,0,0,0.75);
        color: white;
        border-radius: 4px;
        font-size: 12px;
        white-space: nowrap;
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        font-weight: 500;
      `;
      content.appendChild(nameLabel);

      const marker = new window.AMap.Marker({
        position: attraction.position,
        content: content,
        offset: new window.AMap.Pixel(0, -20),
        anchor: 'center',
        zIndex: isSelected ? 100 : 10
      });

      // 使用高德地图的信息窗口
      marker.on('click', () => {
        const infoWindow = new window.AMap.InfoWindow({
          offset: new window.AMap.Pixel(0, -30),
          closeWhenClickMap: true
        });

        const categoryColor = attraction.categoryColor || '#3b82f6';
        
        const infoContent = `
          <div style="
            padding: 16px;
            max-width: 280px;
            font-family: -apple-system, BlinkMacSystemFont, sans-serif;
          ">
            <div style="
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 12px;
            ">
              <span style="
                padding: 4px 10px;
                background: ${categoryColor}20;
                color: ${categoryColor};
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;
              ">${attraction.categoryName || attraction.category}</span>
              ${attraction.isCustom ? '<span style="padding: 2px 8px; background: #f0fdf4; color: #166534; border-radius: 10px; font-size: 11px;">自定义</span>' : ''}
            </div>
            
            <h3 style="
              margin: 0 0 8px 0;
              font-size: 18px;
              font-weight: 600;
              color: #1f2937;
            ">${attraction.name}</h3>
            
            <p style="
              margin: 0 0 12px 0;
              font-size: 13px;
              color: #6b7280;
              line-height: 1.5;
            ">${attraction.description || '暂无描述'}</p>
            
            <div style="
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 8px;
              font-size: 13px;
              color: #4b5563;
            ">
              <div>⏱️ ${attraction.duration || 60}分钟</div>
              <div>💰 ¥${attraction.price || 0}</div>
              ${attraction.rating ? `<div>⭐ ${attraction.rating}分</div>` : ''}
              ${attraction.openingHours ? `<div>🕐 ${attraction.openingHours}</div>` : ''}
            </div>
            
            ${attraction.address ? `
              <div style="
                margin-top: 12px;
                padding-top: 12px;
                border-top: 1px solid #e5e7eb;
                font-size: 12px;
                color: #6b7280;
              ">
                📍 ${attraction.address}
              </div>
            ` : ''}
          </div>
        `;

        infoWindow.setContent(infoContent);
        infoWindow.open(mapInstance.current, attraction.position);

        if (onAttractionClick) {
          onAttractionClick(attraction);
        }
      });

      marker.setMap(mapInstance.current);
      markersRef.current.push(marker);
    });

    // 添加酒店标记（始终显示，不受筛选影响）
    if (hotel) {
      const hotelContent = document.createElement('div');
      hotelContent.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: center;
      `;

      const hotelIcon = document.createElement('div');
      hotelIcon.style.cssText = `
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: linear-gradient(135deg, #8b5cf6, #7c3aed);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(139, 92, 246, 0.5);
        transition: transform 0.2s;
        animation: pulse 2s infinite;
      `;
      hotelIcon.innerHTML = '🏨';
      
      hotelIcon.onmouseenter = () => { hotelIcon.style.transform = 'scale(1.15)'; };
      hotelIcon.onmouseleave = () => { hotelIcon.style.transform = 'scale(1)'; };

      const hotelLabel = document.createElement('div');
      hotelLabel.textContent = '酒店';
      hotelLabel.style.cssText = `
        margin-top: 4px;
        padding: 4px 12px;
        background: rgba(139, 92, 246, 0.95);
        color: white;
        border-radius: 12px;
        font-size: 13px;
        font-weight: 600;
        box-shadow: 0 2px 6px rgba(0,0,0,0.2);
      `;

      hotelContent.appendChild(hotelIcon);
      hotelContent.appendChild(hotelLabel);

      const hotelMarker = new window.AMap.Marker({
        position: hotel.position,
        content: hotelContent,
        offset: new window.AMap.Pixel(0, -25),
        anchor: 'center',
        zIndex: 200
      });

      // 酒店点击事件
      hotelMarker.on('click', () => {
        const infoWindow = new window.AMap.InfoWindow({
          offset: new window.AMap.Pixel(0, -30),
          closeWhenClickMap: true
        });

        const content = `
          <div style="padding: 16px; max-width: 250px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
              <span style="font-size: 24px;">🏨</span>
              <h3 style="margin: 0; font-size: 16px; color: #1f2937;">${hotel.name}</h3>
            </div>
            <p style="margin: 0 0 8px 0; font-size: 13px; color: #6b7280;">${hotel.address}</p>
            ${hotel.tel ? `<p style="margin: 0; font-size: 12px; color: #8b5cf6;">📞 ${hotel.tel}</p>` : ''}
            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
              <span style="padding: 4px 10px; background: #f5f3ff; color: #7c3aed; border-radius: 10px; font-size: 12px;">行程起点</span>
            </div>
          </div>
        `;

        infoWindow.setContent(content);
        infoWindow.open(mapInstance.current, hotel.position);
      });

      hotelMarker.setMap(mapInstance.current);
      markersRef.current.push(hotelMarker);
    }
  }, [attractions, selectedAttractions, hotel, filteredDay]);

  // 绘制路线
  useEffect(() => {
    if (!mapInstance.current || routes.length === 0) return;

    polylinesRef.current.forEach(line => line.setMap(null));
    polylinesRef.current = [];

    // 根据筛选条件过滤路线
    const filteredRoutes = filteredDay !== null
      ? routes.filter(r => r.day === filteredDay)
      : routes;

    // 按天分组的路线
    const routesByDay = {};
    filteredRoutes.forEach(route => {
      if (!routesByDay[route.day]) routesByDay[route.day] = [];
      routesByDay[route.day].push(route);
    });

    // 绘制每天的路线
    Object.entries(routesByDay).forEach(([day, dayRoutes]) => {
      const dayIndex = parseInt(day) - 1;
      const colorInfo = DAY_COLORS[dayIndex % DAY_COLORS.length];

      dayRoutes.forEach((route) => {
        if (route.path && route.path.length > 0) {
          const polyline = new window.AMap.Polyline({
            path: route.path,
            strokeColor: colorInfo.stroke,
            strokeWeight: 6,
            strokeOpacity: 0.9,
            strokeStyle: route.type === 'walking' ? 'dashed' : 'solid',
            showDir: true,
            lineJoin: 'round',
            lineCap: 'round',
            zIndex: 50
          });

          // 点击路线显示详情
          polyline.on('click', (e) => {
            e.stopPropagation();
            
            const infoWindow = new window.AMap.InfoWindow({
              offset: new window.AMap.Pixel(0, -10),
              closeWhenClickMap: true
            });

            const transportIcon = route.type === 'walking' ? '🚶' : 
                                 route.type === 'subway' ? '🚇' : 
                                 route.type === 'bus' ? '🚌' : '🚗';
            
            const formatDistance = (m) => m < 1000 ? `${m}米` : `${(m/1000).toFixed(1)}公里`;
            const formatTime = (s) => {
              const m = Math.round(s / 60);
              return m < 60 ? `${m}分钟` : `${Math.floor(m/60)}小时${m%60}分钟`;
            };

            const content = `
              <div style="padding: 16px; min-width: 220px;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                  <span style="font-size: 24px;">${transportIcon}</span>
                  <span style="padding: 4px 10px; background: ${colorInfo.stroke}20; color: ${colorInfo.stroke}; border-radius: 12px; font-size: 12px; font-weight: 500;">第${route.day}天</span>
                </div>
                
                <div style="margin-bottom: 10px;">
                  <div style="font-size: 13px; color: #6b7280; margin-bottom: 2px;">从</div>
                  <div style="font-size: 15px; font-weight: 500; color: #1f2937;">${route.from}</div>
                </div>
                
                <div style="margin-left: 8px; padding-left: 12px; border-left: 2px dashed ${colorInfo.stroke}; margin-bottom: 10px;">
                  <div style="display: flex; align-items: center; gap: 12px; font-size: 14px;">
                    <span style="color: #374151;">${formatDistance(route.distance)}</span>
                    <span style="color: ${colorInfo.stroke}; font-weight: 600;">${formatTime(route.duration)}</span>
                  </div>
                </div>
                
                <div>
                  <div style="font-size: 13px; color: #6b7280; margin-bottom: 2px;">到</div>
                  <div style="font-size: 15px; font-weight: 500; color: #1f2937;">${route.to}</div>
                </div>
                
                ${route.transportInfo ? `
                  <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
                    <div style="font-size: 12px; color: #6b7280; margin-bottom: 4px;">交通详情：</div>
                    <div style="font-size: 12px; color: #4b5563;">${route.transportInfo}</div>
                  </div>
                ` : ''}
              </div>
            `;

            const midIndex = Math.floor(route.path.length / 2);
            const position = route.path[midIndex];

            infoWindow.setContent(content);
            infoWindow.open(mapInstance.current, position);
          });

          polyline.on('mouseover', () => {
            polyline.setOptions({ strokeWeight: 8, strokeOpacity: 1 });
          });

          polyline.on('mouseout', () => {
            polyline.setOptions({ strokeWeight: 6, strokeOpacity: 0.9 });
          });

          polyline.setMap(mapInstance.current);
          polylinesRef.current.push(polyline);

          // 添加距离标签
          if (route.distance) {
            const midIndex = Math.floor(route.path.length / 2);
            const midPoint = route.path[midIndex];
            
            const labelContent = document.createElement('div');
            labelContent.style.cssText = `
              padding: 4px 10px;
              background: ${colorInfo.stroke};
              color: white;
              border-radius: 12px;
              font-size: 11px;
              font-weight: 600;
              white-space: nowrap;
              box-shadow: 0 2px 6px rgba(0,0,0,0.2);
              cursor: pointer;
            `;
            labelContent.textContent = `${(route.distance / 1000).toFixed(1)}km`;

            const labelMarker = new window.AMap.Marker({
              position: midPoint,
              content: labelContent,
              offset: new window.AMap.Pixel(0, -10),
              zIndex: 60
            });

            labelMarker.on('click', (e) => {
              e.stopPropagation();
              polyline.emit('click', e);
            });

            labelMarker.setMap(mapInstance.current);
            markersRef.current.push(labelMarker);
          }
        }
      });
    });
  }, [routes, filteredDay]);

  // 获取图例中显示的天数
  const visibleDays = filteredDay !== null 
    ? [filteredDay]
    : [...new Set(routes.map(r => r.day))];

  return (
    <div style={{ position: 'relative', width: '100%', height }}>
      {loading && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
          zIndex: 10
        }}>
          <div style={{
            width: 50, height: 50,
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            marginBottom: '20px'
          }} />
          <p style={{ color: '#6b7280', fontSize: '15px' }}>正在加载地图...</p>
        </div>
      )}
      
      {error && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: '#fef2f2', zIndex: 10, padding: 30
        }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 40, marginBottom: 10 }}>⚠️</p>
            <p style={{ fontSize: 18, fontWeight: 'bold', color: '#dc2626', marginBottom: 10 }}>
              {error}
            </p>
            <p style={{ color: '#991b1b', fontSize: 14 }}>
              请检查 .env 文件中的配置
            </p>
          </div>
        </div>
      )}

      {/* 图例 */}
      {routes.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          backgroundColor: 'rgba(255,255,255,0.95)',
          padding: '12px',
          borderRadius: '10px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          zIndex: 5,
          maxWidth: '150px'
        }}>
          <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>
            行程图例 (点击筛选)
          </div>
          {[...new Set(routes.map(r => r.day))].map((day, index) => (
            <div 
              key={day} 
              onClick={() => {
                // 通过自定义事件通知父组件
                const event = new CustomEvent('filterDay', { detail: filteredDay === day ? null : day });
                window.dispatchEvent(event);
              }}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                marginBottom: '6px',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                backgroundColor: filteredDay === day ? '#f3f4f6' : 'transparent'
              }}
            >
              <div style={{
                width: '20px', height: '4px',
                backgroundColor: DAY_COLORS[index % DAY_COLORS.length].stroke,
                borderRadius: '2px'
              }} />
              <span style={{ 
                fontSize: '12px', 
                color: filteredDay === day ? '#1f2937' : '#4b5563',
                fontWeight: filteredDay === day ? '600' : '400'
              }}>
                第{day}天 {filteredDay === day ? '✓' : ''}
              </span>
            </div>
          ))}
          {filteredDay !== null && (
            <div 
              onClick={() => {
                const event = new CustomEvent('filterDay', { detail: null });
                window.dispatchEvent(event);
              }}
              style={{
                marginTop: '8px',
                padding: '6px',
                textAlign: 'center',
                fontSize: '11px',
                color: '#6b7280',
                cursor: 'pointer',
                borderTop: '1px solid #e5e7eb'
              }}
            >
              显示全部
            </div>
          )}
        </div>
      )}

      <div ref={mapRef} style={{ width: '100%', height: '100%', borderRadius: 12 }} />

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 4px 12px rgba(139, 92, 246, 0.5); }
          50% { box-shadow: 0 4px 20px rgba(139, 92, 246, 0.8); }
        }
      `}</style>
    </div>
  );
};

export default Map;
