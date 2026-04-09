import { useState, useEffect } from 'react';
import CitySelector from './components/CitySelector';
import Map from './components/Map';
import HotelInput from './components/HotelInput';
import PreferenceSelector from './components/PreferenceSelector';
import AttractionList from './components/AttractionList';
import RoutePlanner from './components/RoutePlanner';
import CustomPlaceInput from './components/CustomPlaceInput';
import { cities, getRecommendations } from './data/cities';

function App() {
  const [selectedCity, setSelectedCity] = useState(null);
  const [hotel, setHotel] = useState(null);
  const [preferences, setPreferences] = useState([]);
  const [attractions, setAttractions] = useState([]);
  const [selectedAttractions, setSelectedAttractions] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [weather, setWeather] = useState(null);
  const [showBudget, setShowBudget] = useState(false);
  const [filteredDay, setFilteredDay] = useState(null);
  
  // 交通方式优先级设置
  const [transportPriority, setTransportPriority] = useState({
    walkDistance: 1000, // 小于1km步行
    priority: 'transit' // 优先公共交通
  });

  // 监听图例点击事件
  useEffect(() => {
    const handleFilterDay = (e) => {
      setFilteredDay(e.detail);
    };
    window.addEventListener('filterDay', handleFilterDay);
    return () => window.removeEventListener('filterDay', handleFilterDay);
  }, []);

  // 当城市或偏好改变时，更新推荐景点
  useEffect(() => {
    if (selectedCity) {
      const recommended = getRecommendations(selectedCity.id, preferences);
      setAttractions(recommended);
      const autoSelected = recommended
        .filter(a => a.isRecommended)
        .slice(0, 6);
      setSelectedAttractions(autoSelected.map(a => ({ ...a, checked: false })));
    }
  }, [selectedCity, preferences]);

  // 获取天气信息
  useEffect(() => {
    if (selectedCity) {
      fetchWeather(selectedCity.name);
    }
  }, [selectedCity]);

  // 模拟获取天气
  const fetchWeather = (cityName) => {
    const mockWeather = {
      city: cityName,
      temp: Math.floor(Math.random() * 15) + 15,
      condition: ['晴', '多云', '阴', '小雨'][Math.floor(Math.random() * 4)],
      humidity: Math.floor(Math.random() * 40) + 40,
      wind: Math.floor(Math.random() * 3) + 1,
      forecast: [
        { day: '今天', temp: '18-25°', condition: '晴' },
        { day: '明天', temp: '16-22°', condition: '多云' },
        { day: '后天', temp: '15-20°', condition: '小雨' }
      ]
    };
    setWeather(mockWeather);
  };

  const handleCitySelect = (city) => {
    setSelectedCity(city);
    setHotel(null);
    setSelectedAttractions([]);
    setRoutes([]);
    setFilteredDay(null);
    setCurrentStep(2);
  };

  const handleToggleAttraction = (attraction) => {
    const exists = selectedAttractions.some(a => a.id === attraction.id);
    if (exists) {
      setSelectedAttractions(selectedAttractions.filter(a => a.id !== attraction.id));
    } else {
      setSelectedAttractions([...selectedAttractions, { ...attraction, checked: false }]);
    }
  };

  const handleCheckAttraction = (attractionId) => {
    setSelectedAttractions(selectedAttractions.map(a => 
      a.id === attractionId ? { ...a, checked: !a.checked } : a
    ));
  };

  // 添加自定义地点
  const handleAddCustomPlace = (place) => {
    setAttractions(prev => [place, ...prev]);
    setSelectedAttractions(prev => [...prev, { ...place, checked: false }]);
  };

  // 计算预算
  const calculateBudget = () => {
    const ticketCost = selectedAttractions.reduce((sum, a) => sum + (a.price || 0), 0);
    const transportCost = routes.reduce((sum, r) => {
      if (r.type === 'subway' || r.type === 'bus') return sum + 5;
      if (r.type === 'taxi') return sum + Math.floor(r.distance / 1000) * 3;
      return sum;
    }, 0);
    const foodCost = selectedAttractions.length * 80;
    
    return {
      ticket: ticketCost,
      transport: transportCost,
      food: foodCost,
      total: ticketCost + transportCost + foodCost
    };
  };

  const budget = calculateBudget();
  const checkedCount = selectedAttractions.filter(a => a.checked).length;

  const steps = [
    { id: 1, title: '选择城市', icon: '🏙️' },
    { id: 2, title: '设置偏好', icon: '🎯' },
    { id: 3, title: '规划路线', icon: '🗺️' }
  ];

  // 交通方式选项
  const transportOptions = [
    { id: 'walk', name: '🚶 步行优先', desc: '短距离优先步行' },
    { id: 'transit', name: '🚌 公交优先', desc: '优先地铁公交' },
    { id: 'mix', name: '⚡ 智能推荐', desc: '自动选择最优方式' }
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* 头部 */}
      <header style={{
        backgroundColor: 'white',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        padding: '16px 24px'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#1f2937',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            🧳 智能旅游规划助手
          </h1>
          
          {selectedCity && weather && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{
                padding: '8px 16px',
                backgroundColor: '#eff6ff',
                borderRadius: '20px',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>{weather.condition === '晴' ? '☀️' : weather.condition === '多云' ? '⛅' : weather.condition === '小雨' ? '🌧️' : '☁️'}</span>
                <span>{weather.city} {weather.temp}°C {weather.condition}</span>
              </div>
              
              <span style={{
                padding: '6px 12px',
                backgroundColor: '#f5f3ff',
                color: '#5b21b6',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: '500'
              }}>
                📍 {selectedCity.name}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* 步骤导航 */}
      <div style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '16px 24px'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          gap: '8px'
        }}>
          {steps.map((step) => (
            <button
              key={step.id}
              onClick={() => {
                if (step.id === 1 || (step.id === 2 && selectedCity) || (step.id === 3 && selectedCity)) {
                  setCurrentStep(step.id);
                  if (step.id !== 3) setFilteredDay(null);
                }
              }}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                cursor: (step.id === 1 || selectedCity) ? 'pointer' : 'not-allowed',
                backgroundColor: currentStep === step.id 
                  ? '#3b82f6' 
                  : (step.id < currentStep ? '#dbeafe' : '#f3f4f6'),
                color: currentStep === step.id 
                  ? 'white' 
                  : (step.id < currentStep ? '#1e40af' : '#9ca3af'),
                fontSize: '14px',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <span>{step.icon}</span>
              <span>{step.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 主内容区 */}
      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '24px',
        paddingBottom: '100px'
      }}>
        {currentStep === 1 && (
          <CitySelector
            selectedCity={selectedCity}
            onCitySelect={handleCitySelect}
          />
        )}

        {currentStep === 2 && selectedCity && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <PreferenceSelector
                selectedPreferences={preferences}
                onPreferencesChange={setPreferences}
              />
              
              <HotelInput
                city={selectedCity}
                hotel={hotel}
                onHotelSet={setHotel}
              />

              {/* 交通方式设置 */}
              <div style={{
                padding: '20px',
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px' }}>
                  🚌 交通方式偏好
                </h3>
                
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '14px', color: '#4b5563', marginBottom: '8px', display: 'block' }}>
                    步行阈值：小于 {transportPriority.walkDistance} 米优先步行
                  </label>
                  <input
                    type="range"
                    min="500"
                    max="3000"
                    step="100"
                    value={transportPriority.walkDistance}
                    onChange={(e) => setTransportPriority(prev => ({ ...prev, walkDistance: parseInt(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                    <span>500米</span>
                    <span>3000米</span>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '14px', color: '#4b5563', marginBottom: '8px', display: 'block' }}>
                    远距离优先选择：
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {transportOptions.map(option => (
                      <label
                        key={option.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '12px',
                          borderRadius: '8px',
                          border: transportPriority.priority === option.id ? '2px solid #3b82f6' : '2px solid #e5e7eb',
                          backgroundColor: transportPriority.priority === option.id ? '#eff6ff' : 'white',
                          cursor: 'pointer'
                        }}
                      >
                        <input
                          type="radio"
                          name="transport"
                          value={option.id}
                          checked={transportPriority.priority === option.id}
                          onChange={(e) => setTransportPriority(prev => ({ ...prev, priority: e.target.value }))}
                          style={{ cursor: 'pointer' }}
                        />
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '500', color: '#1f2937' }}>{option.name}</div>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>{option.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <CustomPlaceInput
                city={selectedCity}
                onAddPlace={handleAddCustomPlace}
              />

              {/* 预算概览 */}
              <div style={{
                padding: '20px',
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                  cursor: 'pointer'
                }} onClick={() => setShowBudget(!showBudget)}>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1f2937' }}>
                    💰 预算概览
                  </h3>
                  <span style={{ color: '#6b7280' }}>{showBudget ? '↑' : '↓'}</span>
                </div>
                
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '16px',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '8px',
                  marginBottom: showBudget ? '16px' : 0
                }}>
                  <span style={{ fontSize: '14px', color: '#166534' }}>预计总费用</span>
                  <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#166534' }}>
                    ¥{budget.total}
                  </span>
                </div>

                {showBudget && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f9fafb', borderRadius: '6px' }}>
                      <span style={{ color: '#4b5563' }}>🎫 景点门票</span>
                      <span style={{ fontWeight: '500' }}>¥{budget.ticket}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f9fafb', borderRadius: '6px' }}>
                      <span style={{ color: '#4b5563' }}>🚌 交通费用</span>
                      <span style={{ fontWeight: '500' }}>¥{budget.transport}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: '#f9fafb', borderRadius: '6px' }}>
                      <span style={{ color: '#4b5563' }}>🍜 餐饮费用</span>
                      <span style={{ fontWeight: '500' }}>¥{budget.food}</span>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setCurrentStep(3)}
                style={{
                  padding: '16px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  boxShadow: '0 4px 6px rgba(59, 130, 246, 0.3)'
                }}
              >
                下一步：规划路线 →
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                <Map
                  city={selectedCity}
                  attractions={attractions}
                  hotel={hotel}
                  selectedAttractions={selectedAttractions}
                  height="400px"
                />
              </div>

              <AttractionList
                attractions={attractions}
                selectedAttractions={selectedAttractions}
                onToggleAttraction={handleToggleAttraction}
                onCheckAttraction={handleCheckAttraction}
              />
            </div>
          </div>
        )}

        {currentStep === 3 && selectedCity && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <RoutePlanner
                hotel={hotel}
                selectedAttractions={selectedAttractions}
                routes={routes}
                onRoutesChange={setRoutes}
                transportPriority={transportPriority}
              />

              <button
                onClick={() => {
                  setCurrentStep(2);
                  setFilteredDay(null);
                }}
                style={{
                  padding: '16px',
                  backgroundColor: 'white',
                  color: '#3b82f6',
                  border: '2px solid #3b82f6',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600'
                }}
              >
                ← 返回修改
              </button>
            </div>

            <div style={{
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              position: 'sticky',
              top: '24px'
            }}>
              <Map
                city={selectedCity}
                attractions={attractions}
                hotel={hotel}
                selectedAttractions={selectedAttractions}
                routes={routes}
                filteredDay={filteredDay}
                height="calc(100vh - 200px)"
              />
            </div>
          </div>
        )}
      </main>

      {/* 底部统计 */}
      {selectedCity && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'white',
          borderTop: '1px solid #e5e7eb',
          padding: '12px 24px',
          boxShadow: '0 -2px 8px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            maxWidth: '1400px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-around',
            fontSize: '14px'
          }}>
            <span>
              <strong>{selectedAttractions.length}</strong> 个景点
            </span>
            <span>
              <strong style={{ color: '#10b981' }}>{checkedCount}</strong> 个已打卡
            </span>
            <span>
              门票 <strong>¥{budget.ticket}</strong>
            </span>
            <span>
              预计 <strong>¥{budget.total}</strong> 总费用
            </span>
            <span>
              总时长 <strong>{Math.round(selectedAttractions.reduce((sum, a) => sum + (a.duration || 0), 0) / 60 * 10) / 10}</strong> 小时
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
