import { useState } from 'react';

const AttractionList = ({ 
  attractions = [], 
  selectedAttractions = [],
  onToggleAttraction,
  onCheckAttraction,
  onViewDetail
}) => {
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('all'); // all, selected, unchecked

  const filteredAttractions = attractions.filter(attraction => {
    if (filter === 'selected') {
      return selectedAttractions.some(a => a.id === attraction.id);
    }
    if (filter === 'unchecked') {
      return selectedAttractions.some(a => a.id === attraction.id) && !attraction.checked;
    }
    return true;
  });

  const isSelected = (attraction) => selectedAttractions.some(a => a.id === attraction.id);

  const getCategoryColor = (category) => {
    const colors = {
      '历史': '#8b5cf6',
      '古迹': '#7c3aed',
      '园林': '#10b981',
      '自然': '#059669',
      '地标': '#f59e0b',
      '购物': '#ec4899',
      '美食': '#f97316',
      '艺术': '#06b6d4',
      '博物馆': '#6366f1',
      '乐园': '#ef4444'
    };
    return colors[category] || '#6b7280';
  };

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
          🗺️ 景点列表 
          <span style={{ 
            fontSize: '14px', 
            color: '#6b7280',
            fontWeight: 'normal'
          }}>
            ({selectedAttractions.filter(a => a.checked).length}/{selectedAttractions.length} 已打卡)
          </span>
        </h3>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #d1d5db',
            fontSize: '14px',
            outline: 'none'
          }}
        >
          <option value="all">全部景点</option>
          <option value="selected">已选景点</option>
          <option value="unchecked">未打卡</option>
        </select>
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        maxHeight: '600px',
        overflowY: 'auto'
      }}>
        {filteredAttractions.map((attraction, index) => {
          const selected = isSelected(attraction);
          const checked = attraction.checked;
          const isExpanded = expandedId === attraction.id;

          return (
            <div
              key={attraction.id}
              style={{
                padding: '16px',
                borderRadius: '10px',
                border: selected 
                  ? (checked ? '2px solid #10b981' : '2px solid #3b82f6')
                  : '2px solid #e5e7eb',
                backgroundColor: checked 
                  ? '#f0fdf4' 
                  : selected 
                    ? '#eff6ff' 
                    : 'white',
                opacity: checked ? 0.8 : 1,
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start'
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '4px'
                  }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: checked 
                        ? '#10b981' 
                        : selected 
                          ? '#3b82f6' 
                          : '#e5e7eb',
                      color: checked || selected ? 'white' : '#6b7280',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      {checked ? '✓' : index + 1}
                    </span>
                    
                    <h4 style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: checked ? '#166534' : '#1f2937',
                      textDecoration: checked ? 'line-through' : 'none'
                    }}>
                      {attraction.name}
                    </h4>

                    {checked && (
                      <span style={{
                        padding: '2px 8px',
                        backgroundColor: '#10b981',
                        color: 'white',
                        borderRadius: '10px',
                        fontSize: '11px',
                        fontWeight: '500'
                      }}>
                        已打卡
                      </span>
                    )}
                  </div>

                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    marginBottom: '8px'
                  }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '11px',
                      backgroundColor: getCategoryColor(attraction.category) + '20',
                      color: getCategoryColor(attraction.category)
                    }}>
                      {attraction.category}
                    </span>
                    
                    {attraction.tags?.slice(0, 2).map(tag => (
                      <span
                        key={tag}
                        style={{
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          backgroundColor: '#f3f4f6',
                          color: '#6b7280'
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <p style={{
                    fontSize: '13px',
                    color: '#6b7280',
                    margin: 0,
                    lineHeight: 1.5
                  }}>
                    {attraction.description}
                  </p>

                  <div style={{
                    display: 'flex',
                    gap: '16px',
                    marginTop: '8px',
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    <span>⏱️ {attraction.duration}分钟</span>
                    <span>💰 ¥{attraction.price}</span>
                    <span>⭐ {attraction.rating}</span>
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <button
                    onClick={() => onToggleAttraction(attraction)}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: selected 
                        ? (checked ? '#10b981' : '#ef4444')
                        : '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: '500'
                    }}
                  >
                    {selected ? (checked ? '已选' : '移除') : '添加'}
                  </button>

                  {selected && !checked && (
                    <button
                      onClick={() => onCheckAttraction(attraction.id)}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '500'
                      }}
                    >
                      打卡
                    </button>
                  )}

                  {checked && (
                    <button
                      onClick={() => onCheckAttraction(attraction.id)}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#f59e0b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '500'
                      }}
                    >
                      取消
                    </button>
                  )}
                </div>
              </div>

              {/* 展开详情 */}
              <button
                onClick={() => setExpandedId(isExpanded ? null : attraction.id)}
                style={{
                  width: '100%',
                  padding: '8px',
                  marginTop: '12px',
                  backgroundColor: 'transparent',
                  color: '#6b7280',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px'
                }}
              >
                {isExpanded ? '收起详情 ↑' : '查看详情 ↓'}
              </button>

              {isExpanded && (
                <div style={{
                  marginTop: '12px',
                  padding: '12px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '8px',
                  fontSize: '13px'
                }}>
                  <p style={{ marginBottom: '8px' }}>
                    <strong>开放时间：</strong>{attraction.openingHours}
                  </p>
                  <p style={{ marginBottom: '8px' }}>
                    <strong>建议游玩：</strong>{attraction.bestTime}
                  </p>
                  {attraction.photoSpots && (
                    <p style={{ marginBottom: '8px' }}>
                      <strong>拍照点：</strong>{attraction.photoSpots.join('、')}
                    </p>
                  )}
                  {attraction.mustTry && (
                    <p>
                      <strong>必体验：</strong>{attraction.mustTry.join('、')}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredAttractions.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#9ca3af'
        }}>
          <p style={{ fontSize: '16px', marginBottom: '8px' }}>
            暂无符合条件的景点
          </p>
          <p style={{ fontSize: '14px' }}>
            请调整筛选条件或添加更多景点
          </p>
        </div>
      )}
    </div>
  );
};

export default AttractionList;
