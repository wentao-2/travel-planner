import { useState } from 'react';

const preferenceOptions = [
  { id: 'history', label: '🏛️ 历史文化', description: '古迹、博物馆、文化遗址' },
  { id: 'nature', label: '🌿 自然风光', description: '公园、山水、自然景观' },
  { id: 'food', label: '🍜 美食探索', description: '当地特色、小吃、餐厅' },
  { id: 'shopping', label: '🛍️ 购物休闲', description: '商业街、购物中心、特产' },
  { id: 'art', label: '🎨 艺术人文', description: '艺术馆、展览、文创园区' },
  { id: 'architecture', label: '🏗️ 建筑地标', description: '标志性建筑、城市景观' },
  { id: 'relax', label: '☕ 轻松休闲', description: '咖啡馆、公园、慢生活' },
  { id: 'adventure', label: '🏃 户外探险', description: '登山、徒步、运动' }
];

const PreferenceSelector = ({ selectedPreferences, onPreferencesChange }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const togglePreference = (prefId) => {
    if (selectedPreferences.includes(prefId)) {
      onPreferencesChange(selectedPreferences.filter(p => p !== prefId));
    } else {
      onPreferencesChange([...selectedPreferences, prefId]);
    }
  };

  const selectAll = () => {
    onPreferencesChange(preferenceOptions.map(p => p.id));
  };

  const clearAll = () => {
    onPreferencesChange([]);
  };

  const displayedOptions = isExpanded ? preferenceOptions : preferenceOptions.slice(0, 4);

  return (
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
        marginBottom: '16px'
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: 'bold',
          color: '#1f2937'
        }}>
          🎯 旅行偏好
        </h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={selectAll}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              backgroundColor: '#eff6ff',
              color: '#3b82f6',
              border: '1px solid #3b82f6',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            全选
          </button>
          <button
            onClick={clearAll}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              backgroundColor: '#f3f4f6',
              color: '#6b7280',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            清空
          </button>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '12px',
        marginBottom: '16px'
      }}>
        {displayedOptions.map((option) => {
          const isSelected = selectedPreferences.includes(option.id);
          
          return (
            <div
              key={option.id}
              onClick={() => togglePreference(option.id)}
              style={{
                padding: '16px',
                borderRadius: '10px',
                border: isSelected 
                  ? '2px solid #3b82f6' 
                  : '2px solid #e5e7eb',
                backgroundColor: isSelected 
                  ? '#eff6ff' 
                  : 'white',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                transform: isSelected ? 'scale(1.02)' : 'scale(1)'
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = '#3b82f6';
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                  e.currentTarget.style.backgroundColor = 'white';
                }
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '4px'
              }}>
                <span style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: isSelected ? '#1e40af' : '#374151'
                }}>
                  {option.label}
                </span>
                {isSelected && (
                  <span style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px'
                  }}>
                    ✓
                  </span>
                )}
              </div>
              <p style={{
                fontSize: '12px',
                color: isSelected ? '#3b82f6' : '#6b7280',
                margin: 0
              }}>
                {option.description}
              </p>
            </div>
          );
        })}
      </div>

      {preferenceOptions.length > 4 && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: 'transparent',
            color: '#3b82f6',
            border: '1px dashed #3b82f6',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#eff6ff';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'transparent';
          }}
        >
          {isExpanded ? '收起 ↑' : '展开更多 ↓'}
        </button>
      )}

      {selectedPreferences.length > 0 && (
        <div style={{
          marginTop: '16px',
          padding: '12px',
          backgroundColor: '#f0fdf4',
          borderRadius: '8px',
          border: '1px solid #86efac'
        }}>
          <p style={{
            fontSize: '14px',
            color: '#166534',
            margin: 0
          }}>
            ✅ 已选择 {selectedPreferences.length} 项偏好，
            我们将为您推荐最匹配的景点
          </p>
        </div>
      )}
    </div>
  );
};

export default PreferenceSelector;
