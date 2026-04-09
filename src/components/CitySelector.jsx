import { cities } from '../data/cities';

const CitySelector = ({ selectedCity, onCitySelect }) => {
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ 
        fontSize: '24px', 
        fontWeight: 'bold', 
        marginBottom: '20px',
        color: '#1f2937'
      }}>
        选择目的地
      </h2>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '16px'
      }}>
        {cities.map((city) => (
          <div
            key={city.id}
            onClick={() => onCitySelect(city)}
            style={{
              padding: '20px',
              borderRadius: '12px',
              border: selectedCity?.id === city.id 
                ? '3px solid #3b82f6' 
                : '2px solid #e5e7eb',
              backgroundColor: selectedCity?.id === city.id 
                ? '#eff6ff' 
                : 'white',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: selectedCity?.id === city.id 
                ? '0 4px 12px rgba(59, 130, 246, 0.3)' 
                : '0 2px 4px rgba(0,0,0,0.1)',
              transform: selectedCity?.id === city.id 
                ? 'translateY(-2px)' 
                : 'none'
            }}
            onMouseEnter={(e) => {
              if (selectedCity?.id !== city.id) {
                e.currentTarget.style.borderColor = '#3b82f6';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedCity?.id !== city.id) {
                e.currentTarget.style.borderColor = '#e5e7eb';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
              }
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '12px'
            }}>
              <div>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#1f2937',
                  marginBottom: '4px'
                }}>
                  {city.name}
                </h3>
                <span style={{
                  fontSize: '14px',
                  color: '#6b7280'
                }}>
                  {city.nameEn}
                </span>
              </div>
              
              {selectedCity?.id === city.id && (
                <span style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px'
                }}>
                  ✓
                </span>
              )}
            </div>
            
            <p style={{
              fontSize: '14px',
              color: '#4b5563',
              marginBottom: '12px',
              lineHeight: 1.5
            }}>
              {city.description}
            </p>
            
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px'
            }}>
              {city.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    backgroundColor: selectedCity?.id === city.id 
                      ? '#dbeafe' 
                      : '#f3f4f6',
                    color: selectedCity?.id === city.id 
                      ? '#1e40af' 
                      : '#4b5563'
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CitySelector;
