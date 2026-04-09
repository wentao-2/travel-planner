import { useState, useRef, useEffect } from 'react';

const CustomPlaceInput = ({ city, onAddPlace }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('custom');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [isAMapReady, setIsAMapReady] = useState(false);
  
  const autoCompleteRef = useRef(null);
  const placeSearchRef = useRef(null);

  const categories = [
    { id: 'custom', name: '📍 自定义', color: '#8b5cf6' },
    { id: 'food', name: '🍜 美食', color: '#f97316' },
    { id: 'cafe', name: '☕ 咖啡', color: '#a16207' },
    { id: 'shop', name: '🛍️ 购物', color: '#ec4899' },
    { id: 'view', name: '🌄 观景点', color: '#06b6d4' },
    { id: 'photo', name: '📸 拍照点', color: '#d946ef' }
  ];

  // 等待AMap加载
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
      if (checkAMap()) clearInterval(interval);
    }, 500);

    return () => clearInterval(interval);
  }, []);

  // 初始化搜索服务
  useEffect(() => {
    if (!isAMapReady || !city) return;

    const initSearch = async () => {
      try {
        await new Promise((resolve) => {
          window.AMap.plugin(['AMap.AutoComplete', 'AMap.PlaceSearch'], resolve);
        });

        autoCompleteRef.current = new window.AMap.AutoComplete({
          city: city.name,
          citylimit: true
        });

        placeSearchRef.current = new window.AMap.PlaceSearch({
          city: city.name,
          citylimit: true,
          pageSize: 10
        });
      } catch (error) {
        console.error('搜索服务初始化失败:', error);
      }
    };

    initSearch();
  }, [isAMapReady, city]);

  // 搜索地点
  const handleSearch = () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);

    if (autoCompleteRef.current) {
      autoCompleteRef.current.search(searchQuery, (status, result) => {
        setIsSearching(false);
        
        if (status === 'complete' && result.info === 'OK') {
          const tips = (result.tips || []).filter(tip => 
            tip.location && tip.location.lng && tip.location.lat
          );
          setSearchResults(tips);
        } else {
          setSearchResults([]);
        }
      });
    }
  };

  // 从搜索结果选择
  const handleSelectFromSearch = (result) => {
    setName(result.name);
    setAddress(result.address || result.district || '');
    setSelectedPosition([result.location.lng, result.location.lat]);
    setSearchResults([]);
    setSearchQuery(result.name);
  };

  // 地图选点
  const handleMapPicker = () => {
    if (!window.AMap || !window.mapInstance) {
      alert('地图尚未加载完成');
      return;
    }

    setShowMapPicker(true);
    alert('请在地图上点击选择位置');

    const clickHandler = (e) => {
      const position = [e.lnglat.getLng(), e.lnglat.getLat()];
      setSelectedPosition(position);

      // 逆地理编码获取地址
      const geocoder = new window.AMap.Geocoder({ city: city?.name });
      geocoder.getAddress(position, (status, result) => {
        if (status === 'complete' && result.info === 'OK') {
          setAddress(result.regeocode.formattedAddress);
          const building = result.regeocode.addressComponent?.building || '';
          const neighborhood = result.regeocode.addressComponent?.neighborhood || '';
          if (!name) {
            setName(building || neighborhood || '自定义地点');
          }
        }
      });

      window.mapInstance.off('click', clickHandler);
      setShowMapPicker(false);
    };

    window.mapInstance.on('click', clickHandler);
  };

  // 提交添加
  const handleSubmit = () => {
    if (!name.trim()) {
      alert('请输入地点名称');
      return;
    }

    if (!selectedPosition) {
      alert('请选择地点位置（搜索或在地图上点击）');
      return;
    }

    const newPlace = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      address: address || '暂无地址',
      position: selectedPosition,
      category: category,
      categoryName: categories.find(c => c.id === category)?.name || '📍 自定义',
      categoryColor: categories.find(c => c.id === category)?.color || '#8b5cf6',
      isCustom: true,
      duration: 60,
      price: 0,
      rating: 5.0,
      description: '用户自定义添加的地点',
      tags: ['自定义']
    };

    onAddPlace(newPlace);
    
    // 重置表单
    setName('');
    setAddress('');
    setSearchQuery('');
    setSelectedPosition(null);
    setCategory('custom');
    setIsExpanded(false);
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        style={{
          width: '100%',
          padding: '14px',
          backgroundColor: '#f0fdf4',
          color: '#166534',
          border: '2px dashed #22c55e',
          borderRadius: '10px',
          cursor: 'pointer',
          fontSize: '15px',
          fontWeight: '500',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}
      >
        <span>➕</span>
        <span>添加自定义地点（美食店、小众景点等）</span>
      </button>
    );
  }

  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#f0fdf4',
      borderRadius: '12px',
      border: '2px solid #22c55e'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px'
      }}>
        <h4 style={{
          fontSize: '16px',
          fontWeight: 'bold',
          color: '#166534'
        }}>
          ➕ 添加自定义地点
        </h4>
        <button
          onClick={() => setIsExpanded(false)}
          style={{
            padding: '4px 8px',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '18px'
          }}
        >
          ✕
        </button>
      </div>

      {/* 搜索位置 */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '6px'
        }}>
          搜索位置
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="搜索店名或地址..."
            style={{
              flex: 1,
              padding: '10px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          />
          <button
            onClick={handleSearch}
            disabled={isSearching || !searchQuery.trim()}
            style={{
              padding: '10px 16px',
              backgroundColor: '#22c55e',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            {isSearching ? '...' : '搜索'}
          </button>
        </div>

        {/* 搜索结果 */}
        {searchResults.length > 0 && (
          <div style={{
            marginTop: '8px',
            maxHeight: '200px',
            overflowY: 'auto',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            backgroundColor: 'white'
          }}>
            {searchResults.map((result, index) => (
              <div
                key={index}
                onClick={() => handleSelectFromSearch(result)}
                style={{
                  padding: '10px 12px',
                  borderBottom: '1px solid #e5e7eb',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                <div style={{ fontWeight: '500' }}>{result.name}</div>
                <div style={{ color: '#6b7280', fontSize: '12px' }}>
                  {result.address || result.district}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 或地图选点 */}
      <div style={{ marginBottom: '16px' }}>
        <button
          onClick={handleMapPicker}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: showMapPicker ? '#dbeafe' : 'white',
            color: '#3b82f6',
            border: '2px dashed #3b82f6',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          {showMapPicker ? '📍 请点击地图选择位置' : '🗺️ 或在地图上点击选择'}
        </button>
        {selectedPosition && (
          <div style={{
            marginTop: '8px',
            padding: '8px 12px',
            backgroundColor: '#dbeafe',
            borderRadius: '6px',
            fontSize: '13px',
            color: '#1e40af'
          }}>
            ✅ 已选择位置: {selectedPosition[0].toFixed(4)}, {selectedPosition[1].toFixed(4)}
          </div>
        )}
      </div>

      {/* 地点名称 */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '6px'
        }}>
          地点名称 *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="如：老张牛肉面"
          style={{
            width: '100%',
            padding: '10px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        />
      </div>

      {/* 地址 */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '6px'
        }}>
          详细地址
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="可选，补充详细地址"
          style={{
            width: '100%',
            padding: '10px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        />
      </div>

      {/* 分类 */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '6px'
        }}>
          分类
        </label>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              style={{
                padding: '8px 12px',
                borderRadius: '20px',
                border: '2px solid',
                borderColor: category === cat.id ? cat.color : '#e5e7eb',
                backgroundColor: category === cat.id ? cat.color + '20' : 'white',
                color: category === cat.id ? cat.color : '#4b5563',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* 提交按钮 */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={() => setIsExpanded(false)}
          style={{
            flex: 1,
            padding: '12px',
            backgroundColor: '#f3f4f6',
            color: '#4b5563',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          取消
        </button>
        <button
          onClick={handleSubmit}
          style={{
            flex: 2,
            padding: '12px',
            backgroundColor: '#22c55e',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          添加地点
        </button>
      </div>
    </div>
  );
};

export default CustomPlaceInput;
