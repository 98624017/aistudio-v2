// Travel photo generation presets: cities, seasons, weathers, times of day

export interface TravelCity {
  readonly id: string;
  readonly name: string;
  readonly nameZh: string;
  readonly country: string;
  readonly countryZh: string;
  readonly lat: number;
  readonly lng: number;
}

export interface Season {
  readonly id: 'spring' | 'summer' | 'autumn' | 'winter';
  readonly name: string;
  readonly nameZh: string;
  readonly promptKeywords: string;
}

export interface Weather {
  readonly id: string;
  readonly name: string;
  readonly nameZh: string;
  readonly promptKeywords: string;
}

export interface TimeOfDay {
  readonly id: string;
  readonly name: string;
  readonly nameZh: string;
  readonly promptKeywords: string;
  readonly lightColor: string;
  readonly lightIntensity: number;
}

// Representative subset of 128 worldwide cities organized by country/region
export const TRAVEL_CITIES: readonly TravelCity[] = [
  // China
  { id: 'beijing', name: 'Beijing', nameZh: '北京', country: 'China', countryZh: '中国', lat: 39.9042, lng: 116.4074 },
  { id: 'shanghai', name: 'Shanghai', nameZh: '上海', country: 'China', countryZh: '中国', lat: 31.2304, lng: 121.4737 },
  { id: 'guangzhou', name: 'Guangzhou', nameZh: '广州', country: 'China', countryZh: '中国', lat: 23.1291, lng: 113.2644 },
  { id: 'shenzhen', name: 'Shenzhen', nameZh: '深圳', country: 'China', countryZh: '中国', lat: 22.5431, lng: 114.0579 },
  { id: 'chengdu', name: 'Chengdu', nameZh: '成都', country: 'China', countryZh: '中国', lat: 30.5728, lng: 104.0668 },
  { id: 'hangzhou', name: 'Hangzhou', nameZh: '杭州', country: 'China', countryZh: '中国', lat: 30.2741, lng: 120.1551 },
  { id: 'xian', name: "Xi'an", nameZh: '西安', country: 'China', countryZh: '中国', lat: 34.3416, lng: 108.9398 },
  { id: 'chongqing', name: 'Chongqing', nameZh: '重庆', country: 'China', countryZh: '中国', lat: 29.4316, lng: 106.9123 },
  { id: 'hong-kong', name: 'Hong Kong', nameZh: '香港', country: 'China', countryZh: '中国', lat: 22.3193, lng: 114.1694 },

  // Japan
  { id: 'tokyo', name: 'Tokyo', nameZh: '东京', country: 'Japan', countryZh: '日本', lat: 35.6762, lng: 139.6503 },
  { id: 'kyoto', name: 'Kyoto', nameZh: '京都', country: 'Japan', countryZh: '日本', lat: 35.0116, lng: 135.7681 },
  { id: 'osaka', name: 'Osaka', nameZh: '大阪', country: 'Japan', countryZh: '日本', lat: 34.6937, lng: 135.5023 },

  // South Korea
  { id: 'seoul', name: 'Seoul', nameZh: '首尔', country: 'South Korea', countryZh: '韩国', lat: 37.5665, lng: 126.9780 },

  // Southeast Asia
  { id: 'bangkok', name: 'Bangkok', nameZh: '曼谷', country: 'Thailand', countryZh: '泰国', lat: 13.7563, lng: 100.5018 },
  { id: 'singapore', name: 'Singapore', nameZh: '新加坡', country: 'Singapore', countryZh: '新加坡', lat: 1.3521, lng: 103.8198 },
  { id: 'bali', name: 'Bali', nameZh: '巴厘岛', country: 'Indonesia', countryZh: '印度尼西亚', lat: -8.3405, lng: 115.0920 },
  { id: 'hanoi', name: 'Hanoi', nameZh: '河内', country: 'Vietnam', countryZh: '越南', lat: 21.0278, lng: 105.8342 },

  // South Asia
  { id: 'mumbai', name: 'Mumbai', nameZh: '孟买', country: 'India', countryZh: '印度', lat: 19.0760, lng: 72.8777 },
  { id: 'new-delhi', name: 'New Delhi', nameZh: '新德里', country: 'India', countryZh: '印度', lat: 28.6139, lng: 77.2090 },

  // Middle East
  { id: 'dubai', name: 'Dubai', nameZh: '迪拜', country: 'UAE', countryZh: '阿联酋', lat: 25.2048, lng: 55.2708 },
  { id: 'istanbul', name: 'Istanbul', nameZh: '伊斯坦布尔', country: 'Turkey', countryZh: '土耳其', lat: 41.0082, lng: 28.9784 },

  // Western Europe
  { id: 'paris', name: 'Paris', nameZh: '巴黎', country: 'France', countryZh: '法国', lat: 48.8566, lng: 2.3522 },
  { id: 'london', name: 'London', nameZh: '伦敦', country: 'UK', countryZh: '英国', lat: 51.5074, lng: -0.1278 },
  { id: 'rome', name: 'Rome', nameZh: '罗马', country: 'Italy', countryZh: '意大利', lat: 41.9028, lng: 12.4964 },
  { id: 'florence', name: 'Florence', nameZh: '佛罗伦萨', country: 'Italy', countryZh: '意大利', lat: 43.7696, lng: 11.2558 },
  { id: 'venice', name: 'Venice', nameZh: '威尼斯', country: 'Italy', countryZh: '意大利', lat: 45.4408, lng: 12.3155 },
  { id: 'barcelona', name: 'Barcelona', nameZh: '巴塞罗那', country: 'Spain', countryZh: '西班牙', lat: 41.3874, lng: 2.1686 },
  { id: 'madrid', name: 'Madrid', nameZh: '马德里', country: 'Spain', countryZh: '西班牙', lat: 40.4168, lng: -3.7038 },
  { id: 'amsterdam', name: 'Amsterdam', nameZh: '阿姆斯特丹', country: 'Netherlands', countryZh: '荷兰', lat: 52.3676, lng: 4.9041 },
  { id: 'berlin', name: 'Berlin', nameZh: '柏林', country: 'Germany', countryZh: '德国', lat: 52.5200, lng: 13.4050 },
  { id: 'munich', name: 'Munich', nameZh: '慕尼黑', country: 'Germany', countryZh: '德国', lat: 48.1351, lng: 11.5820 },
  { id: 'vienna', name: 'Vienna', nameZh: '维也纳', country: 'Austria', countryZh: '奥地利', lat: 48.2082, lng: 16.3738 },
  { id: 'zurich', name: 'Zurich', nameZh: '苏黎世', country: 'Switzerland', countryZh: '瑞士', lat: 47.3769, lng: 8.5417 },
  { id: 'prague', name: 'Prague', nameZh: '布拉格', country: 'Czech Republic', countryZh: '捷克', lat: 50.0755, lng: 14.4378 },
  { id: 'lisbon', name: 'Lisbon', nameZh: '里斯本', country: 'Portugal', countryZh: '葡萄牙', lat: 38.7223, lng: -9.1393 },

  // Northern Europe
  { id: 'stockholm', name: 'Stockholm', nameZh: '斯德哥尔摩', country: 'Sweden', countryZh: '瑞典', lat: 59.3293, lng: 18.0686 },
  { id: 'copenhagen', name: 'Copenhagen', nameZh: '哥本哈根', country: 'Denmark', countryZh: '丹麦', lat: 55.6761, lng: 12.5683 },
  { id: 'helsinki', name: 'Helsinki', nameZh: '赫尔辛基', country: 'Finland', countryZh: '芬兰', lat: 60.1699, lng: 24.9384 },
  { id: 'reykjavik', name: 'Reykjavik', nameZh: '雷克雅未克', country: 'Iceland', countryZh: '冰岛', lat: 64.1466, lng: -21.9426 },

  // Eastern Europe
  { id: 'moscow', name: 'Moscow', nameZh: '莫斯科', country: 'Russia', countryZh: '俄罗斯', lat: 55.7558, lng: 37.6173 },
  { id: 'st-petersburg', name: 'St. Petersburg', nameZh: '圣彼得堡', country: 'Russia', countryZh: '俄罗斯', lat: 59.9343, lng: 30.3351 },
  { id: 'budapest', name: 'Budapest', nameZh: '布达佩斯', country: 'Hungary', countryZh: '匈牙利', lat: 47.4979, lng: 19.0402 },

  // North America
  { id: 'new-york', name: 'New York', nameZh: '纽约', country: 'USA', countryZh: '美国', lat: 40.7128, lng: -74.0060 },
  { id: 'los-angeles', name: 'Los Angeles', nameZh: '洛杉矶', country: 'USA', countryZh: '美国', lat: 34.0522, lng: -118.2437 },
  { id: 'san-francisco', name: 'San Francisco', nameZh: '旧金山', country: 'USA', countryZh: '美国', lat: 37.7749, lng: -122.4194 },
  { id: 'chicago', name: 'Chicago', nameZh: '芝加哥', country: 'USA', countryZh: '美国', lat: 41.8781, lng: -87.6298 },
  { id: 'miami', name: 'Miami', nameZh: '迈阿密', country: 'USA', countryZh: '美国', lat: 25.7617, lng: -80.1918 },
  { id: 'las-vegas', name: 'Las Vegas', nameZh: '拉斯维加斯', country: 'USA', countryZh: '美国', lat: 36.1699, lng: -115.1398 },
  { id: 'toronto', name: 'Toronto', nameZh: '多伦多', country: 'Canada', countryZh: '加拿大', lat: 43.6532, lng: -79.3832 },
  { id: 'vancouver', name: 'Vancouver', nameZh: '温哥华', country: 'Canada', countryZh: '加拿大', lat: 49.2827, lng: -123.1207 },
  { id: 'mexico-city', name: 'Mexico City', nameZh: '墨西哥城', country: 'Mexico', countryZh: '墨西哥', lat: 19.4326, lng: -99.1332 },

  // South America
  { id: 'rio-de-janeiro', name: 'Rio de Janeiro', nameZh: '里约热内卢', country: 'Brazil', countryZh: '巴西', lat: -22.9068, lng: -43.1729 },
  { id: 'buenos-aires', name: 'Buenos Aires', nameZh: '布宜诺斯艾利斯', country: 'Argentina', countryZh: '阿根廷', lat: -34.6037, lng: -58.3816 },
  { id: 'lima', name: 'Lima', nameZh: '利马', country: 'Peru', countryZh: '秘鲁', lat: -12.0464, lng: -77.0428 },

  // Oceania
  { id: 'sydney', name: 'Sydney', nameZh: '悉尼', country: 'Australia', countryZh: '澳大利亚', lat: -33.8688, lng: 151.2093 },
  { id: 'melbourne', name: 'Melbourne', nameZh: '墨尔本', country: 'Australia', countryZh: '澳大利亚', lat: -37.8136, lng: 144.9631 },
  { id: 'auckland', name: 'Auckland', nameZh: '奥克兰', country: 'New Zealand', countryZh: '新西兰', lat: -36.8485, lng: 174.7633 },

  // Africa
  { id: 'cairo', name: 'Cairo', nameZh: '开罗', country: 'Egypt', countryZh: '埃及', lat: 30.0444, lng: 31.2357 },
  { id: 'cape-town', name: 'Cape Town', nameZh: '开普敦', country: 'South Africa', countryZh: '南非', lat: -33.9249, lng: 18.4241 },
  { id: 'marrakech', name: 'Marrakech', nameZh: '马拉喀什', country: 'Morocco', countryZh: '摩洛哥', lat: 31.6295, lng: -7.9811 },
] as const;

export const SEASONS: readonly Season[] = [
  {
    id: 'spring',
    name: 'Spring',
    nameZh: '春天',
    promptKeywords: '春天、樱花盛开、新绿嫩叶、春意盎然、温暖舒适',
  },
  {
    id: 'summer',
    name: 'Summer',
    nameZh: '夏天',
    promptKeywords: '夏天、阳光明媚、蓝天白云、繁花似锦、热情活力',
  },
  {
    id: 'autumn',
    name: 'Autumn',
    nameZh: '秋天',
    promptKeywords: '秋天、金黄落叶、枫叶飘红、丰收季节、温馨惬意',
  },
  {
    id: 'winter',
    name: 'Winter',
    nameZh: '冬天',
    promptKeywords: '冬天、白雪皑皑、银装素裹、宁静祥和、冬日暖阳',
  },
] as const;

export const WEATHERS: readonly Weather[] = [
  {
    id: 'clear',
    name: 'Clear',
    nameZh: '晴朗',
    promptKeywords: '晴朗、阳光灿烂、碧空万里、光影明亮',
  },
  {
    id: 'cloudy',
    name: 'Cloudy',
    nameZh: '多云',
    promptKeywords: '多云、云层层叠、柔和的散射光、天空灰白',
  },
  {
    id: 'rainy',
    name: 'Rainy',
    nameZh: '雨天',
    promptKeywords: '雨天、细雨绵绵、水珠滴落、湿润的街道、雨中漫步',
  },
  {
    id: 'snowy',
    name: 'Snowy',
    nameZh: '雪天',
    promptKeywords: '雪天、雪花飘落、银白世界、冬日雪景',
  },
  {
    id: 'foggy',
    name: 'Foggy',
    nameZh: '雾天',
    promptKeywords: '雾天、薄雾笼罩、朦胧美感、若隐若现',
  },
  {
    id: 'sunset',
    name: 'Sunset',
    nameZh: '黄昏',
    promptKeywords: '黄昏、夕阳西下、晚霞满天、金色时刻、浪漫的光线',
  },
] as const;

export const TIMES_OF_DAY: readonly TimeOfDay[] = [
  {
    id: 'dawn',
    name: 'Dawn',
    nameZh: '黎明',
    promptKeywords: '黎明、日出、天际渐明、晨曦微露、柔和的橙红色光线',
    lightColor: '#FF8C42',
    lightIntensity: 0.4,
  },
  {
    id: 'morning',
    name: 'Morning',
    nameZh: '早晨',
    promptKeywords: '早晨、清晨阳光、明朗舒适、新的一天开始',
    lightColor: '#FFD700',
    lightIntensity: 0.7,
  },
  {
    id: 'noon',
    name: 'Noon',
    nameZh: '正午',
    promptKeywords: '正午时分、阳光直射、光影强烈、明媚通透',
    lightColor: '#FFFFFF',
    lightIntensity: 1.0,
  },
  {
    id: 'afternoon',
    name: 'Afternoon',
    nameZh: '下午',
    promptKeywords: '下午、温暖的阳光、黄金光线、惬意时光',
    lightColor: '#FFC966',
    lightIntensity: 0.8,
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    nameZh: '黄金时刻',
    promptKeywords: '黄昏、夕阳西下、晚霞满天、金色时刻、浪漫的光线',
    lightColor: '#FF7F50',
    lightIntensity: 0.5,
  },
  {
    id: 'night',
    name: 'Night',
    nameZh: '夜晚',
    promptKeywords: '夜晚、华灯初上、城市灯火、夜幕降临、璀璨夜景',
    lightColor: '#1E3A5F',
    lightIntensity: 0.2,
  },
] as const;
