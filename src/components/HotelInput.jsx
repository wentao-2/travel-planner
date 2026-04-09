import { useState, useRef, useEffect } from 'react';

const HotelInput = ({ city, onHotelSet, hotel }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isAMapReady, setIsAMapReady] = useState(false);
  const searchBoxRef = useRef(null);
  const autoCompleteRef = useRef(null);
  const placeSearchRef = useRef(null);

  // 等待AMap加载完成
  useEffect(() => {
    const checkAMap = () => {
      if (window.AMap) {
        setIsAMapReady(true);
        return true;
      }
      return false;
    };

    if (checkAMap()) return;

    const interval = setInterval(() => {
      if (checkAMap()) {
        clearInterval(interval);
      }
    }, 500);

    const timeout = setTimeout(() => {
      clearInterval(interval);
    }, 10000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  // 初始化搜索服务
  useEffect(() => {
    if (!isAMapReady || !city || !window.AMap) return;

    const initSearch = async () => {
      try {
        // 尝试加载AutoComplete插件
        await new Promise((resolve, reject) => {
          window.AMap.plugin(['AMap.AutoComplete', 'AMap.PlaceSearch'], () => {
            resolve();
          });
        });

        // 初始化AutoComplete
        autoCompleteRef.current = new window.AMap.AutoComplete({
          city: city.name,
          citylimit: true,
          datatype: 'poi'
        });

        // 初始化PlaceSearch
        placeSearchRef.current = new window.AMap.PlaceSearch({
          city: city.name,
          citylimit: true,
          pageSize: 10,
          extensions: 'all'
        });

        console.log('搜索服务初始化成功，城市:', city.name);
      } catch (error) {
        console.error('搜索服务初始化失败:', error);
      }
    };

    initSearch();
  }, [isAMapReady, city]);

  // 点击外部关闭搜索结果
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 搜索酒店 - 使用AutoComplete
  const handleSearch = () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setShowResults(true);

    // 如果AutoComplete已初始化，使用它
    if (autoCompleteRef.current) {
      autoCompleteRef.current.search(searchQuery, (status, result) => {
        setIsSearching(false);
        
        if (status === 'complete' && result.info === 'OK') {
          const tips = result.tips || [];
          // 过滤有效的POI结果
          const validTips = tips.filter(tip => 
            tip.location && 
            tip.location.lng && 
            tip.location.lat
          );
          
          setSearchResults(validTips.map((tip, index) => ({
            id: tip.id || `tip-${index}`,
            name: tip.name,
            address: tip.address || tip.district || '暂无地址信息',
            position: [tip.location.lng, tip.location.lat],
            tel: ''
          })));
        } else {
          // AutoComplete失败，尝试PlaceSearch
          searchWithPlaceSearch();
        }
      });
    } else if (placeSearchRef.current) {
      // 使用PlaceSearch
      searchWithPlaceSearch();
    } else {
      // 都没有初始化，显示提示
      setIsSearching(false);
      setSearchResults([]);
    }
  };

  // 使用PlaceSearch搜索
  const searchWithPlaceSearch = () => {
    if (!placeSearchRef.current) {
      setIsSearching(false);
      return;
    }

    placeSearchRef.current.search(searchQuery, (status, result) => {
      setIsSearching(false);
      
      if (status === 'complete' && result.info === 'OK') {
        const pois = result.poiList?.pois || [];
        setSearchResults(pois.map(poi => ({
          id: poi.id,
          name: poi.name,
          address: poi.address || '暂无地址信息',
          position: [poi.location?.lng || 0, poi.location?.lat || 0],
          tel: poi.tel || ''
        })));
      } else {
        setSearchResults([]);
      }
    });
  };

  // 选择酒店
  const handleSelectHotel = (hotelData) => {
    onHotelSet(hotelData);
    setSearchQuery(hotelData.name);
    setShowResults(false);
  };

  // 清除酒店
  const handleClearHotel = () => {
    onHotelSet(null);
    setSearchQuery('');
    setSearchResults([]);
  };

  // 使用地图选点
  const handleMapSelect = () => {
    if (!window.AMap || !window.mapInstance) {
      alert('地图尚未加载完成，请稍候');
      return;
    }
    
    alert('请在地图上点击选择酒店位置');
    
    const mapClickHandler = (e) => {
      const position = [e.lnglat.getLng(), e.lnglat.getLat()];
      
      // 使用逆地理编码获取地址
      const geocoder = new window.AMap.Geocoder({
        city: city?.name || '全国'
      });
      
      geocoder.getAddress(position, (status, result) => {
        if (status === 'complete' && result.info === 'OK') {
          const address = result.regeocode.formattedAddress;
          const building = result.regeocode.addressComponent?.building || '';
          const neighborhood = result.regeocode.addressComponent?.neighborhood || '';
          
          const hotelData = {
            id: `custom-${Date.now()}`,
            name: building || neighborhood || '自定义位置',
            address: address,
            position: position,
            tel: ''
          };
          
          handleSelectHotel(hotelData);
        }
      });
      
      window.mapInstance.off('click', mapClickHandler);
    };
    
    window.mapInstance.on('click', mapClickHandler);
  };

  // 快速选择热门酒店品牌
  const quickSelectBrands = ['汉庭', '如家', '7天', '全季', '亚朵', '桔子', '锦江之星'];
  
  const handleQuickSearch = (brand) => {
    setSearchQuery(brand);
    // 触发搜索
    setTimeout(() => {
      handleSearch();
    }, 100);
  };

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
        🏨 设置酒店位置
      </h3>

      {hotel ? (
        <div style={{
          padding: '16px',
          backgroundColor: '#f5f3ff',
          borderRadius: '8px',
          border: '2px solid #8b5cf6'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start'
          }}>
            <div>
              <p style={{
                fontWeight: 'bold',
                fontSize: '16px',
                color: '#1f2937',
                marginBottom: '4px'
              }}>
                {hotel.name}
              </p>
              <p style={{
                fontSize: '14px',
                color: '#6b7280'
              }}>
                {hotel.address}
              </p>
              {hotel.tel && (
                <p style={{
                  fontSize: '12px',
                  color: '#8b5cf6',
                  marginTop: '4px'
                }}>
                  📞 {hotel.tel}
                </p>
              )}
            </div>
            <button
              onClick={handleClearHotel}
              style={{
                padding: '8px 16px',
                backgroundColor: '#fef2f2',
                color: '#dc2626',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              修改
            </button>
          </div>
        </div>
      ) : (
        <div ref={searchBoxRef}>
          {!isAMapReady && (
            <div style={{
              padding: '12px',
              backgroundColor: '#fef3c7',
              borderRadius: '8px',
              marginBottom: '12px',
              fontSize: '13px',
              color: '#92400e'
            }}>
              ⏳ 地图服务正在加载中，请稍候...
            </div>
          )}
          
          {/* 快捷选择 */}
          {isAMapReady && (
            <div style={{ marginBottom: '12px' }}>
              <p style={{
                fontSize: '12px',
                color: '#6b7280',
                marginBottom: '8px'
              }}>
                快捷搜索：
              </p>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px'
              }}>
                {quickSelectBrands.map(brand => (
                  <button
                    key={brand}
                    onClick={() => handleQuickSearch(brand)}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#f3f4f6',
                      color: '#4b5563',
                      border: 'none',
                      borderRadius: '16px',
                      fontSize: '13px',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#e5e7eb';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#f3f4f6';
                    }}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          <div style={{
            display: 'flex',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={`搜索${city?.name || ''}的酒店（如：汉庭、如家）...`}
              disabled={!isAMapReady}
              style={{
                flex: 1,
                padding: '12px 16px',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 0.2s',
                opacity: isAMapReady ? 1 : 0.6
              }}
              onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
            <button
              onClick={handleSearch}
              disabled={isSearching || !searchQuery.trim() || !isAMapReady}
              style={{
                padding: '12px 24px',
                backgroundColor: (isSearching || !isAMapReady) ? '#d1d5db' : '#8b5cf6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: (isSearching || !isAMapReady) ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                whiteSpace: 'nowrap'
              }}
            >
              {isSearching ? '搜索中...' : '搜索'}
            </button>
          </div>

          {/* 搜索结果 */}
          {showResults && (
            <div style={{
              maxHeight: '300px',
              overflowY: 'auto',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              backgroundColor: 'white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              marginBottom: '12px'
            }}>
              {searchResults.length > 0 ? (
                searchResults.map((result, index) => (
                  <div
                    key={result.id || index}
                    onClick={() => handleSelectHotel(result)}
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid #f3f4f6',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f9fafb';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'white';
                    }}
                  >
                    <p style={{
                      fontWeight: '500',
                      color: '#1f2937',
                      marginBottom: '4px'
                    }}>
                      {result.name}
                    </p>
                    <p style={{
                      fontSize: '13px',
                      color: '#6b7280'
                    }}>
                      {result.address}
                    </p>
                  </div>
                ))
              ) : (
                <div style={{
                  padding: '24px',
                  textAlign: 'center',
                  color: '#6b7280'
                }}>
                  {isSearching ? (
                    <div>
                      <div style={{
                        width: 30,
                        height: 30,
                        border: '3px solid #e5e7eb',
                        borderTop: '3px solid #8b5cf6',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 12px'
                      }} />
                      正在搜索...
                    </div>
                  ) : (
                    <div>
                      <p style={{ fontSize: 24, marginBottom: 8 }}>🔍</p>
                      <p>未找到相关酒店</p>
                      <p style={{ fontSize: '12px', marginTop: 4 }}>
                        试试其他关键词或在地图上选点
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 地图选点按钮 */}
          <button
            onClick={handleMapSelect}
            disabled={!isAMapReady}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: 'white',
              color: isAMapReady ? '#3b82f6' : '#9ca3af',
              border: `2px dashed ${isAMapReady ? '#3b82f6' : '#d1d5db'}`,
              borderRadius: '8px',
              cursor: isAMapReady ? 'pointer' : 'not-allowed',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            🗺️ 在地图上选择位置
          </button>

          <p style={{
            fontSize: '12px',
            color: '#9ca3af',
            marginTop: '12px'
          }}>
            💡 提示：输入酒店名称（如汉庭、如家、希尔顿）或地址进行搜索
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

export default HotelInput;
