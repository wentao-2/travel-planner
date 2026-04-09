// 5个热门城市及其景点数据
export const cities = [
  {
    id: 'beijing',
    name: '北京',
    nameEn: 'Beijing',
    center: [116.407526, 39.90403],
    zoom: 11,
    description: '千年古都，现代与传统的完美融合',
    tags: ['历史', '文化', '皇家建筑']
  },
  {
    id: 'shanghai',
    name: '上海',
    nameEn: 'Shanghai',
    center: [121.473701, 31.230416],
    zoom: 11,
    description: '东方明珠，国际大都市',
    tags: ['现代', '购物', '美食']
  },
  {
    id: 'hangzhou',
    name: '杭州',
    nameEn: 'Hangzhou',
    center: [120.15507, 30.274084],
    zoom: 12,
    description: '人间天堂，西湖美景',
    tags: ['自然', '园林', '茶文化']
  },
  {
    id: 'chengdu',
    name: '成都',
    nameEn: 'Chengdu',
    center: [104.066541, 30.572269],
    zoom: 12,
    description: '天府之国，美食之都',
    tags: ['美食', '熊猫', '休闲']
  },
  {
    id: 'xian',
    name: '西安',
    nameEn: 'Xi\'an',
    center: [108.93977, 34.341574],
    zoom: 12,
    description: '十三朝古都，兵马俑故乡',
    tags: ['历史', '古迹', '面食']
  }
];

// 景点数据
export const attractions = {
  beijing: [
    {
      id: 'bj-1',
      name: '故宫博物院',
      position: [116.397477, 39.916345],
      category: '历史',
      tags: ['历史', '文化', '皇家建筑'],
      description: '中国明清两代的皇家宫殿，世界文化遗产',
      duration: 240, // 游玩时长（分钟）
      price: 60,
      rating: 4.9,
      openingHours: '08:30-17:00',
      bestTime: '早晨',
      photoSpots: ['太和殿广场', '角楼', '御花园'],
      mustTry: ['珍宝馆', '钟表馆']
    },
    {
      id: 'bj-2',
      name: '天安门广场',
      position: [116.397477, 39.903738],
      category: '地标',
      tags: ['地标', '历史'],
      description: '世界上最大的城市广场',
      duration: 60,
      price: 0,
      rating: 4.7,
      openingHours: '全天',
      bestTime: '日出/日落'
    },
    {
      id: 'bj-3',
      name: '颐和园',
      position: [116.272876, 39.992818],
      category: '园林',
      tags: ['自然', '园林', '皇家建筑'],
      description: '中国清朝时期皇家园林',
      duration: 180,
      price: 30,
      rating: 4.8,
      openingHours: '06:00-20:00',
      bestTime: '春秋季节'
    },
    {
      id: 'bj-4',
      name: '八达岭长城',
      position: [116.016076, 40.359584],
      category: '古迹',
      tags: ['历史', '古迹', '自然'],
      description: '万里长城的重要组成部分',
      duration: 180,
      price: 40,
      rating: 4.7,
      openingHours: '06:30-16:30',
      bestTime: '清晨'
    },
    {
      id: 'bj-5',
      name: '天坛公园',
      position: [116.407413, 39.883365],
      category: '古迹',
      tags: ['历史', '建筑', '文化'],
      description: '明清两代皇帝祭天的场所',
      duration: 120,
      price: 15,
      rating: 4.6,
      openingHours: '06:00-22:00',
      bestTime: '早晨'
    },
    {
      id: 'bj-6',
      name: '南锣鼓巷',
      position: [116.403076, 39.937243],
      category: '街区',
      tags: ['美食', '文化', '购物'],
      description: '北京最古老的街区之一',
      duration: 120,
      price: 0,
      rating: 4.4,
      openingHours: '全天',
      bestTime: '晚上'
    },
    {
      id: 'bj-7',
      name: '798艺术区',
      position: [116.497772, 39.985326],
      category: '艺术',
      tags: ['艺术', '文化', '拍照'],
      description: '原国营798厂等电子工业的老厂区',
      duration: 150,
      price: 0,
      rating: 4.5,
      openingHours: '10:00-18:00',
      bestTime: '下午'
    },
    {
      id: 'bj-8',
      name: '什刹海',
      position: [116.384784, 39.940125],
      category: '自然',
      tags: ['自然', '美食', '休闲'],
      description: '北京内城唯一一处具有开阔水面的开放型景区',
      duration: 120,
      price: 0,
      rating: 4.6,
      openingHours: '全天',
      bestTime: '傍晚'
    }
  ],
  shanghai: [
    {
      id: 'sh-1',
      name: '外滩',
      position: [121.490317, 31.239703],
      category: '地标',
      tags: ['地标', '建筑', '夜景'],
      description: '上海城市名片，万国建筑博览群',
      duration: 90,
      price: 0,
      rating: 4.8,
      openingHours: '全天',
      bestTime: '夜晚'
    },
    {
      id: 'sh-2',
      name: '东方明珠',
      position: [121.499716, 31.239729],
      category: '地标',
      tags: ['地标', '现代', '观景'],
      description: '上海标志性建筑',
      duration: 120,
      price: 199,
      rating: 4.5,
      openingHours: '09:00-21:00',
      bestTime: '傍晚'
    },
    {
      id: 'sh-3',
      name: '豫园',
      position: [121.491976, 31.227124],
      category: '园林',
      tags: ['园林', '历史', '美食'],
      description: '江南古典园林',
      duration: 120,
      price: 40,
      rating: 4.6,
      openingHours: '08:30-17:00',
      bestTime: '上午'
    },
    {
      id: 'sh-4',
      name: '南京路步行街',
      position: [121.47519, 31.234847],
      category: '购物',
      tags: ['购物', '美食', '现代'],
      description: '中华商业第一街',
      duration: 120,
      price: 0,
      rating: 4.5,
      openingHours: '全天',
      bestTime: '晚上'
    },
    {
      id: 'sh-5',
      name: '田子坊',
      position: [121.46924, 31.213238],
      category: '艺术',
      tags: ['艺术', '文化', '美食'],
      description: '上海弄堂里的创意园区',
      duration: 120,
      price: 0,
      rating: 4.4,
      openingHours: '全天',
      bestTime: '下午'
    },
    {
      id: 'sh-6',
      name: '上海迪士尼',
      position: [121.66329, 31.144349],
      category: '乐园',
      tags: ['娱乐', '亲子', '现代'],
      description: '中国大陆首座迪士尼主题乐园',
      duration: 480,
      price: 475,
      rating: 4.7,
      openingHours: '08:30-21:30',
      bestTime: '全天'
    },
    {
      id: 'sh-7',
      name: '上海博物馆',
      position: [121.475364, 31.230416],
      category: '博物馆',
      tags: ['文化', '历史', '艺术'],
      description: '中国古代艺术博物馆',
      duration: 180,
      price: 0,
      rating: 4.7,
      openingHours: '09:00-17:00',
      bestTime: '上午'
    },
    {
      id: 'sh-8',
      name: '新天地',
      position: [121.475058, 31.222335],
      category: '休闲',
      tags: ['美食', '购物', '夜生活'],
      description: '上海时尚休闲地标',
      duration: 150,
      price: 0,
      rating: 4.5,
      openingHours: '全天',
      bestTime: '晚上'
    }
  ],
  hangzhou: [
    {
      id: 'hz-1',
      name: '西湖',
      position: [120.145263, 30.244236],
      category: '自然',
      tags: ['自然', '园林', '文化'],
      description: '中国十大风景名胜之一',
      duration: 240,
      price: 0,
      rating: 4.9,
      openingHours: '全天',
      bestTime: '四季皆宜'
    },
    {
      id: 'hz-2',
      name: '灵隐寺',
      position: [120.098334, 30.240584],
      category: '古迹',
      tags: ['文化', '历史', '自然'],
      description: '江南著名古刹',
      duration: 120,
      price: 75,
      rating: 4.6,
      openingHours: '07:00-18:15',
      bestTime: '早晨'
    },
    {
      id: 'hz-3',
      name: '宋城',
      position: [120.112319, 30.188441],
      category: '主题乐园',
      tags: ['文化', '娱乐', '表演'],
      description: '大型宋代文化主题公园',
      duration: 300,
      price: 320,
      rating: 4.5,
      openingHours: '09:00-21:00',
      bestTime: '全天'
    },
    {
      id: 'hz-4',
      name: '千岛湖',
      position: [118.947697, 29.597458],
      category: '自然',
      tags: ['自然', '休闲', '风景'],
      description: '人工湖泊，因湖内拥有1078座翠岛而得名',
      duration: 360,
      price: 150,
      rating: 4.7,
      openingHours: '08:00-17:00',
      bestTime: '春夏'
    },
    {
      id: 'hz-5',
      name: '西溪湿地',
      position: [120.06312, 30.2687],
      category: '自然',
      tags: ['自然', '生态', '休闲'],
      description: '中国首个国家湿地公园',
      duration: 180,
      price: 80,
      rating: 4.5,
      openingHours: '08:00-17:30',
      bestTime: '春秋'
    },
    {
      id: 'hz-6',
      name: '河坊街',
      position: [120.169539, 30.242242],
      category: '街区',
      tags: ['美食', '购物', '历史'],
      description: '杭州历史街区',
      duration: 120,
      price: 0,
      rating: 4.4,
      openingHours: '全天',
      bestTime: '晚上'
    }
  ],
  chengdu: [
    {
      id: 'cd-1',
      name: '大熊猫繁育研究基地',
      position: [104.149518, 30.734186],
      category: '自然',
      tags: ['动物', '自然', '亲子'],
      description: '大熊猫迁地保护工程',
      duration: 180,
      price: 55,
      rating: 4.8,
      openingHours: '07:30-18:00',
      bestTime: '早晨'
    },
    {
      id: 'cd-2',
      name: '宽窄巷子',
      position: [104.055475, 30.669775],
      category: '街区',
      tags: ['文化', '美食', '历史'],
      description: '成都遗留下来的较成规模的清朝古街道',
      duration: 120,
      price: 0,
      rating: 4.5,
      openingHours: '全天',
      bestTime: '全天'
    },
    {
      id: 'cd-3',
      name: '锦里古街',
      position: [104.049912, 30.645561],
      category: '街区',
      tags: ['文化', '美食', '购物'],
      description: '成都最古老、最具商业气息的街道之一',
      duration: 120,
      price: 0,
      rating: 4.5,
      openingHours: '全天',
      bestTime: '晚上'
    },
    {
      id: 'cd-4',
      name: '武侯祠',
      position: [104.045576, 30.641908],
      category: '古迹',
      tags: ['历史', '文化', '古迹'],
      description: '纪念诸葛亮的祠堂',
      duration: 120,
      price: 50,
      rating: 4.6,
      openingHours: '08:00-18:00',
      bestTime: '上午'
    },
    {
      id: 'cd-5',
      name: '杜甫草堂',
      position: [104.028614, 30.658916],
      category: '古迹',
      tags: ['文化', '历史', '园林'],
      description: '唐代诗人杜甫流寓成都时的故居',
      duration: 120,
      price: 50,
      rating: 4.5,
      openingHours: '08:00-18:30',
      bestTime: '下午'
    },
    {
      id: 'cd-6',
      name: '春熙路',
      position: [104.082283, 30.656553],
      category: '购物',
      tags: ['购物', '美食', '现代'],
      description: '成都最繁华的商业街',
      duration: 150,
      price: 0,
      rating: 4.4,
      openingHours: '全天',
      bestTime: '晚上'
    },
    {
      id: 'cd-7',
      name: '青城山',
      position: [103.578255, 30.907906],
      category: '自然',
      tags: ['自然', '道教', '登山'],
      description: '中国四大道教名山之一',
      duration: 300,
      price: 80,
      rating: 4.6,
      openingHours: '08:00-17:00',
      bestTime: '全天'
    }
  ],
  xian: [
    {
      id: 'xa-1',
      name: '兵马俑',
      position: [109.278469, 34.384081],
      category: '古迹',
      tags: ['历史', '古迹', '文化'],
      description: '世界第八大奇迹',
      duration: 180,
      price: 120,
      rating: 4.8,
      openingHours: '08:30-17:00',
      bestTime: '上午'
    },
    {
      id: 'xa-2',
      name: '大雁塔',
      position: [108.96854, 34.220425],
      category: '古迹',
      tags: ['历史', '文化', '古迹'],
      description: '唐代佛教建筑艺术杰作',
      duration: 90,
      price: 50,
      rating: 4.5,
      openingHours: '08:00-17:30',
      bestTime: '晚上'
    },
    {
      id: 'xa-3',
      name: '古城墙',
      position: [108.95344, 34.2656],
      category: '古迹',
      tags: ['历史', '古迹', '骑行'],
      description: '中国现存规模最大、保存最完整的古代城垣',
      duration: 180,
      price: 54,
      rating: 4.6,
      openingHours: '08:00-22:00',
      bestTime: '傍晚'
    },
    {
      id: 'xa-4',
      name: '回民街',
      position: [108.94486, 34.26233],
      category: '美食',
      tags: ['美食', '文化', '购物'],
      description: '西安著名的美食文化街区',
      duration: 150,
      price: 0,
      rating: 4.3,
      openingHours: '全天',
      bestTime: '晚上'
    },
    {
      id: 'xa-5',
      name: '华清宫',
      position: [109.207136, 34.363462],
      category: '古迹',
      tags: ['历史', '温泉', '文化'],
      description: '唐代皇家温泉宫殿',
      duration: 150,
      price: 120,
      rating: 4.4,
      openingHours: '07:30-18:00',
      bestTime: '全天'
    },
    {
      id: 'xa-6',
      name: '钟鼓楼',
      position: [108.94846, 34.26146],
      category: '地标',
      tags: ['地标', '历史', '建筑'],
      description: '西安市中心地标建筑',
      duration: 60,
      price: 50,
      rating: 4.4,
      openingHours: '08:00-22:00',
      bestTime: '夜晚'
    },
    {
      id: 'xa-7',
      name: '陕西历史博物馆',
      position: [108.954746, 34.225809],
      category: '博物馆',
      tags: ['文化', '历史', '艺术'],
      description: '中国第一座大型现代化国家级博物馆',
      duration: 180,
      price: 0,
      rating: 4.7,
      openingHours: '08:30-18:00',
      bestTime: '上午'
    }
  ]
};

// 根据标签推荐景点
export function getRecommendations(cityId, userTags) {
  const cityAttractions = attractions[cityId] || [];
  
  return cityAttractions.map(attraction => {
    // 计算匹配度
    const matchingTags = attraction.tags.filter(tag => userTags.includes(tag));
    const score = matchingTags.length / Math.max(attraction.tags.length, userTags.length);
    
    return {
      ...attraction,
      matchScore: score,
      isRecommended: score > 0.3
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
}

// 获取单个城市所有景点
export function getCityAttractions(cityId) {
  return attractions[cityId] || [];
}

// 根据ID获取景点
export function getAttractionById(cityId, attractionId) {
  const cityAttractions = attractions[cityId] || [];
  return cityAttractions.find(a => a.id === attractionId);
}
