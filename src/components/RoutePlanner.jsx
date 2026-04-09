import { useState, useEffect, useCallback } from 'react';

const RoutePlanner = ({ 
  hotel, 
  selectedAttractions, 
  routes,
  onRoutesChange,
  transportPriority = { walkDistance: 1000, priority: 'transit' }
}) => {
  const [days, setDays] = useState(2);
  const [plannedDays, setPlannedDays] = useState([]);
  const [isPlanning, setIsPlanning] = useState(false);
  const [planningStatus, setPlanningStatus] = useState('');
  const [editingRoute, setEditingRoute] = useState(null);

  // 自动选择最佳交通方式
  const selectTransportType = (distance) => {
    if (distance <= transportPriority.walkDistance) {
      return 'walking';
    }
    return transportPriority.priority === 'walk' ? 'walking' : 'transit';
  };

  // 获取单条路线 - 带超时保护
  const getRealRoute = useCallback((origin, destination, type) => {
    return new Promise((resolve) => {
      // 8秒超时保护
      const timeoutId = setTimeout(() => {
        console.warn('路径规划超时，使用直线距离');
        const distance = calculateDistance(origin, destination);
        resolve({
          type,
          distance: Math.round(distance),
          duration: Math.round(distance / (type === 'walking' ? 1.2 : 15) * 60),
          path: [origin, destination],
          steps: [],
          transportInfo: type === 'walking' ? '步行路线' : '推荐路线'
        });
      }, 8000);

      // 检查高德地图是否可用
      if (!window.AMap) {
        clearTimeout(timeoutId);
        const distance = calculateDistance(origin, destination);
        resolve({
          type,
          distance: Math.round(distance),
          duration: Math.round(distance / (type === 'walking' ? 1.2 : 15) * 60),
          path: [origin, destination],
          steps: [],
          transportInfo: '推荐路线'
        });
        return;
      }

      const handleResult = (status, result) => {
        clearTimeout(timeoutId);
        
        if (status === 'complete' && result.info === 'OK' && result.routes && result.routes.length > 0) {
          const route = result.routes[0];
          
          // 提取路径点
          let path = [];
          if (route.steps) {
            route.steps.forEach(step => {
              if (step.path) {
                path = path.concat(step.path);
              }
            });
          }
          
          if (path.length === 0) {
            path = [origin, destination];
          }

          // 构建交通信息描述
          let transportInfo = '';
          if (route.steps && type === 'transit') {
            const transitTypes = [];
            route.steps.forEach(step => {
              if (step.transit_mode) {
                transitTypes.push(step.transit_mode);
              }
            });
            transportInfo = transitTypes.length > 0 
              ? `途经: ${[...new Set(transitTypes)].join(' → ')}`
              : '公共交通';
          } else if (type === 'walking') {
            transportInfo = '步行路线';
          }

          resolve({
            type,
            distance: route.distance,
            duration: route.time,
            path: path,
            steps: route.steps?.map(step => ({
              instruction: step.instruction,
              distance: step.distance,
              duration: step.time,
              action: step.action,
              transit_mode: step.transit_mode
            })) || [],
            transportInfo
          });
        } else {
          // 路径规划失败，返回直线
          const distance = calculateDistance(origin, destination);
          resolve({
            type,
            distance: Math.round(distance),
            duration: Math.round(distance / (type === 'walking' ? 1.2 : 15) * 60),
            path: [origin, destination],
            steps: [],
            transportInfo: type === 'walking' ? '步行路线' : '推荐路线'
          });
        }
      };

      try {
        if (type === 'walking') {
          // 检查Walking插件是否可用
          if (!window.AMap.Walking) {
            // 动态加载插件
            window.AMap.plugin(['AMap.Walking'], () => {
              const walking = new window.AMap.Walking({
                hideMarkers: true
              });
              walking.search(origin, destination, handleResult);
            });
          } else {
            const walking = new window.AMap.Walking({
              hideMarkers: true
            });
            walking.search(origin, destination, handleResult);
          }
        } else if (type === 'transit') {
          // 公交路线规划
          if (!window.AMap.Transit) {
            window.AMap.plugin(['AMap.Transit'], () => {
              const transit = new window.AMap.Transit({
                city: selectedAttractions[0]?.city || '北京',
                policy: window.AMap.TransitPolicy?.LEAST_TIME || 0,
                hideMarkers: true
              });
              transit.search(origin, destination, handleResult);
            });
          } else {
            const transit = new window.AMap.Transit({
              city: selectedAttractions[0]?.city || '北京',
              policy: window.AMap.TransitPolicy?.LEAST_TIME || 0,
              hideMarkers: true
            });
            transit.search(origin, destination, handleResult);
          }
        } else {
          // 骑行
          if (!window.AMap.Riding) {
            window.AMap.plugin(['AMap.Riding'], () => {
              const riding = new window.AMap.Riding({
                hideMarkers: true
              });
              riding.search(origin, destination, handleResult);
            });
          } else {
            const riding = new window.AMap.Riding({
              hideMarkers: true
            });
            riding.search(origin, destination, handleResult);
          }
        }
      } catch (error) {
        clearTimeout(timeoutId);
        console.error('路径规划出错:', error);
        const distance = calculateDistance(origin, destination);
        resolve({
          type,
          distance: Math.round(distance),
          duration: Math.round(distance / (type === 'walking' ? 1.2 : 15) * 60),
          path: [origin, destination],
          steps: [],
          transportInfo: '推荐路线'
        });
      }
    });
  }, [selectedAttractions]);

  // 计算两点间距离
  const calculateDistance = (p1, p2) => {
    const R = 6371000;
    const lat1 = p1[1] * Math.PI / 180;
    const lat2 = p2[1] * Math.PI / 180;
    const deltaLat = (p2[1] - p1[1]) * Math.PI / 180;
    const deltaLng = (p2[0] - p1[0]) * Math.PI / 180;

    const a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  // 重新计算单条路线
  const recalculateRoute = async (routeIndex, newType) => {
    const route = routes[routeIndex];
    if (!route) return;

    let origin, destination;
    
    if (route.from === '酒店' && hotel) {
      origin = hotel.position;
    } else {
      const fromAttr = selectedAttractions.find(a => a.name === route.from);
      if (fromAttr) origin = fromAttr.position;
    }

    const toAttr = selectedAttractions.find(a => a.name === route.to);
    if (toAttr) destination = toAttr.position;

    if (!origin || !destination) return;

    const newRoute = await getRealRoute(origin, destination, newType);
    
    if (newRoute) {
      const updatedRoutes = [...routes];
      updatedRoutes[routeIndex] = {
        ...route,
        type: newType,
        ...newRoute
      };
      onRoutesChange(updatedRoutes);
    }
    
    setEditingRoute(null);
  };

  // 自动规划路线
  const autoPlan = async () => {
    if (!hotel || selectedAttractions.length === 0) return;

    setIsPlanning(true);
    setPlanningStatus('正在分配景点到各天...');

    // 按天数分配景点
    const uncheckedAttractions = selectedAttractions.filter(a => !a.checked);
    const attractionsPerDay = Math.ceil(uncheckedAttractions.length / days);
    const newPlannedDays = [];

    for (let i = 0; i < days; i++) {
      const dayAttractions = uncheckedAttractions.slice(
        i * attractionsPerDay,
        (i + 1) * attractionsPerDay
      );
      
      newPlannedDays.push({
        day: i + 1,
        attractions: dayAttractions,
        totalDuration: dayAttractions.reduce((sum, a) => sum + (a.duration || 120), 0)
      });
    }

    setPlannedDays(newPlannedDays);

    // 计算真实路线
    setPlanningStatus('正在规划路线...');
    await calculateRealRoutes(newPlannedDays);
    
    setIsPlanning(false);
    setPlanningStatus('');
  };

  // 计算真实路线
  const calculateRealRoutes = async (daysPlan) => {
    const allRoutes = [];

    for (const day of daysPlan) {
      const dayAttractions = day.attractions;
      if (dayAttractions.length === 0) continue;

      // 从酒店到第一个景点
      setPlanningStatus(`正在规划第${day.day}天: 酒店 → ${dayAttractions[0].name}...`);
      const distance1 = calculateDistance(hotel.position, dayAttractions[0].position);
      const type1 = selectTransportType(distance1);
      
      const firstRoute = await getRealRoute(
        hotel.position,
        dayAttractions[0].position,
        type1
      );
      
      if (firstRoute) {
        allRoutes.push({
          day: day.day,
          from: '酒店',
          to: dayAttractions[0].name,
          ...firstRoute
        });
      }

      // 景点之间的路线
      for (let i = 0; i < dayAttractions.length - 1; i++) {
        setPlanningStatus(`正在规划第${day.day}天: ${dayAttractions[i].name} → ${dayAttractions[i + 1].name}...`);
        const distance = calculateDistance(
          dayAttractions[i].position,
          dayAttractions[i + 1].position
        );
        const type = selectTransportType(distance);
        
        const route = await getRealRoute(
          dayAttractions[i].position,
          dayAttractions[i + 1].position,
          type
        );
        
        if (route) {
          allRoutes.push({
            day: day.day,
            from: dayAttractions[i].name,
            to: dayAttractions[i + 1].name,
            ...route
          });
        }
      }
    }

    onRoutesChange(allRoutes);
  };

  // 格式化距离
  const formatDistance = (meters) => {
    if (meters < 1000) return `${meters}米`;
    return `${(meters / 1000).toFixed(1)}公里`;
  };

  // 格式化时间
  const formatDuration = (seconds) => {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes}分钟`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}小时${mins > 0 ? mins + '分钟' : ''}`;
  };

  // 获取交通方式图标和名称
  const getTransportInfo = (type) => {
    const info = {
      walking: { icon: '🚶', name: '步行', color: '#10b981' },
      transit: { icon: '🚌', name: '公交/地铁', color: '#3b82f6' },
      subway: { icon: '🚇', name: '地铁', color: '#8b5cf6' },
      bus: { icon: '🚌', name: '公交', color: '#f59e0b' },
      riding: { icon: '🚴', name: '骑行', color: '#06b6d4' },
      driving: { icon: '🚗', name: '驾车', color: '#ef4444' }
    };
    return info[type] || info.walking;
  };

  // 将景点分配到各天
  useEffect(() => {
    if (selectedAttractions.length > 0 && !isPlanning) {
      const unchecked = selectedAttractions.filter(a => !a.checked);
      const perDay = Math.ceil(unchecked.length / days);
      
      const newDays = [];
      for (let i = 0; i < days; i++) {
        const dayAttractions = unchecked.slice(i * perDay, (i + 1) * perDay);
        dayAttractions.forEach(a => a.day = i + 1);
        newDays.push({
          day: i + 1,
          attractions: dayAttractions,
          totalDuration: dayAttractions.reduce((sum, a) => sum + (a.duration || 120), 0)
        });
      }
      setPlannedDays(newDays);
    }
  }, [selectedAttractions, days, isPlanning]);

  return (
    <div style={{
      padding: '20px',
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{
        fontSize: '18px',
        fontWeight: 'bold',
        marginBottom: '16px',
        color: '#1f2937'
      }}>
        🗓️ 行程规划
      </h3>

      {/* 规划设置 */}
      <div style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '20px',
        padding: '16px',
        backgroundColor: '#f9fafb',
        borderRadius: '8px'
      }}>
        <div>
          <label style={{
            display: 'block',
            fontSize: '14px',
            color: '#6b7280',
            marginBottom: '4px'
          }}>
            旅行天数
          </label>
          <input
            type="number"
            min="1"
            max="7"
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value) || 1)}
            disabled={isPlanning}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '14px',
              width: '80px'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', flex: 1 }}>
          <button
            onClick={autoPlan}
            disabled={!hotel || selectedAttractions.length === 0 || isPlanning}
            style={{
              padding: '10px 24px',
              backgroundColor: (!hotel || selectedAttractions.length === 0) 
                ? '#d1d5db' 
                : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: (!hotel || selectedAttractions.length === 0) 
                ? 'not-allowed' 
                : 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              width: '100%'
            }}
          >
            {isPlanning ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span style={{
                  width: 16,
                  height: 16,
                  border: '2px solid white',
                  borderTop: '2px solid transparent',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  display: 'inline-block'
                }} />
                {planningStatus || '规划中...'}
              </span>
            ) : (
              '一键规划'
            )}
          </button>
        </div>
      </div>

      {/* 提示信息 */}
      {!hotel && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: '#fef3c7',
          borderRadius: '8px',
          marginBottom: '16px',
          color: '#92400e'
        }}>
          ⚠️ 请先设置酒店位置
        </div>
      )}

      {hotel && selectedAttractions.length === 0 && (
        <div style={{
          padding: '12px 16px',
          backgroundColor: '#fef3c7',
          borderRadius: '8px',
          marginBottom: '16px',
          color: '#92400e'
        }}>
          ⚠️ 请先选择要游玩的景点
        </div>
      )}

      {/* 规划结果 */}
      {plannedDays.length > 0 && routes.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {plannedDays.map((day) => (
            <div
              key={day.day}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                overflow: 'hidden'
              }}
            >
              {/* 日期标题 */}
              <div style={{
                padding: '12px 16px',
                backgroundColor: '#eff6ff',
                borderBottom: '1px solid #e5e7eb'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <h4 style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#1e40af'
                  }}>
                    第{day.day}天
                  </h4>
                  <span style={{
                    fontSize: '13px',
                    color: '#6b7280'
                  }}>
                    预计 {Math.round(day.totalDuration / 60 * 10) / 10} 小时
                  </span>
                </div>
              </div>

              {/* 景点列表 */}
              <div style={{ padding: '16px' }}>
                {/* 从酒店出发 */}
                {day.attractions.length > 0 && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '8px 0'
                  }}>
                    <span style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: '#8b5cf6',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px',
                      flexShrink: 0
                    }}>
                      🏨
                    </span>
                    <div>
                      <p style={{ fontWeight: '500', color: '#1f2937' }}>酒店出发</p>
                    </div>
                  </div>
                )}

                {day.attractions.map((attraction, index) => {
                  const routeToHere = routes.find(r => 
                    r.day === day.day && r.to === attraction.name
                  );
                  
                  const routeFromHere = routes.find(r => 
                    r.day === day.day && r.from === attraction.name
                  );

                  return (
                    <div key={attraction.id}>
                      {/* 到该景点的路线 */}
                      {routeToHere && (
                        <div style={{
                          marginLeft: '14px',
                          padding: '8px 0 8px 24px',
                          borderLeft: '2px dashed #d1d5db'
                        }}>
                          <div
                            onClick={() => setEditingRoute(routes.indexOf(routeToHere))}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              fontSize: '13px',
                              color: '#6b7280',
                              cursor: 'pointer',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              backgroundColor: editingRoute === routes.indexOf(routeToHere) ? '#f3f4f6' : 'transparent'
                            }}
                          >
                            <span>{getTransportInfo(routeToHere.type).icon}</span>
                            <span>{formatDistance(routeToHere.distance)}</span>
                            <span>·</span>
                            <span style={{ color: getTransportInfo(routeToHere.type).color, fontWeight: '500' }}>
                              {formatDuration(routeToHere.duration)}
                            </span>
                            <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#9ca3af' }}>
                              点击修改
                            </span>
                          </div>

                          {editingRoute === routes.indexOf(routeToHere) && (
                            <div style={{
                              marginTop: '8px',
                              padding: '10px',
                              backgroundColor: '#f9fafb',
                              borderRadius: '6px'
                            }}>
                              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '6px' }}>
                                选择交通方式：
                              </div>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                {['walking', 'transit', 'riding'].map(type => (
                                  <button
                                    key={type}
                                    onClick={() => recalculateRoute(routes.indexOf(routeToHere), type)}
                                    style={{
                                      padding: '6px 10px',
                                      backgroundColor: routeToHere.type === type ? '#3b82f6' : 'white',
                                      color: routeToHere.type === type ? 'white' : '#374151',
                                      border: '1px solid #d1d5db',
                                      borderRadius: '4px',
                                      fontSize: '12px',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    {getTransportInfo(type).icon} {getTransportInfo(type).name}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* 景点信息 */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '8px 0'
                      }}>
                        <span style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          backgroundColor: '#3b82f6',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '13px',
                          fontWeight: 'bold',
                          flexShrink: 0
                        }}>
                          {index + 1}
                        </span>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontWeight: '500', color: '#1f2937' }}>
                            {attraction.name}
                          </p>
                          <p style={{ fontSize: '12px', color: '#6b7280' }}>
                            ⏱️ {attraction.duration}分钟 · 💰 ¥{attraction.price}
                          </p>
                        </div>
                      </div>

                      {/* 从该景点到下一个的路线 */}
                      {routeFromHere && (
                        <div style={{
                          marginLeft: '14px',
                          padding: '8px 0 8px 24px',
                          borderLeft: '2px dashed #d1d5db'
                        }}>
                          <div
                            onClick={() => setEditingRoute(routes.indexOf(routeFromHere))}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              fontSize: '13px',
                              color: '#6b7280',
                              cursor: 'pointer',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              backgroundColor: editingRoute === routes.indexOf(routeFromHere) ? '#f3f4f6' : 'transparent'
                            }}
                          >
                            <span>{getTransportInfo(routeFromHere.type).icon}</span>
                            <span>{formatDistance(routeFromHere.distance)}</span>
                            <span>·</span>
                            <span style={{ color: getTransportInfo(routeFromHere.type).color, fontWeight: '500' }}>
                              {formatDuration(routeFromHere.duration)}
                            </span>
                            <span style={{ marginLeft: 'auto', fontSize: '11px', color: '#9ca3af' }}>
                              点击修改
                            </span>
                          </div>

                          {editingRoute === routes.indexOf(routeFromHere) && (
                            <div style={{
                              marginTop: '8px',
                              padding: '10px',
                              backgroundColor: '#f9fafb',
                              borderRadius: '6px'
                            }}>
                              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '6px' }}>
                                选择交通方式：
                              </div>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                {['walking', 'transit', 'riding'].map(type => (
                                  <button
                                    key={type}
                                    onClick={() => recalculateRoute(routes.indexOf(routeFromHere), type)}
                                    style={{
                                      padding: '6px 10px',
                                      backgroundColor: routeFromHere.type === type ? '#3b82f6' : 'white',
                                      color: routeFromHere.type === type ? 'white' : '#374151',
                                      border: '1px solid #d1d5db',
                                      borderRadius: '4px',
                                      fontSize: '12px',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    {getTransportInfo(type).icon} {getTransportInfo(type).name}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {day.attractions.length === 0 && (
                  <p style={{
                    textAlign: 'center',
                    color: '#9ca3af',
                    padding: '20px'
                  }}>
                    本日暂无安排
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {plannedDays.length === 0 && hotel && selectedAttractions.length > 0 && !isPlanning && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#6b7280'
        }}>
          <p style={{ marginBottom: '8px' }}>
            点击"一键规划"生成行程
          </p>
          <p style={{ fontSize: '13px' }}>
            系统将自动规划最优路线
          </p>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default RoutePlanner;
