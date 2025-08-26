// 城市坐标映射
export interface CityLocation {
    name: string;
    latitude: number;
    longitude: number;
    timezone: string;
}

// 城市坐标数据库
export const CITIES: Record<string, CityLocation> = {
    // 中国主要城市
    '北京': {
        name: '北京',
        latitude: 39.9042,
        longitude: 116.4074,
        timezone: 'Asia/Shanghai'
    },
    '上海': {
        name: '上海',
        latitude: 31.2304,
        longitude: 121.4737,
        timezone: 'Asia/Shanghai'
    },
    '广州': {
        name: '广州',
        latitude: 23.1291,
        longitude: 113.2644,
        timezone: 'Asia/Shanghai'
    },
    '深圳': {
        name: '深圳',
        latitude: 22.5431,
        longitude: 114.0579,
        timezone: 'Asia/Shanghai'
    },
    '杭州': {
        name: '杭州',
        latitude: 30.2741,
        longitude: 120.1551,
        timezone: 'Asia/Shanghai'
    },
    '成都': {
        name: '成都',
        latitude: 30.5728,
        longitude: 104.0668,
        timezone: 'Asia/Shanghai'
    },
    '西安': {
        name: '西安',
        latitude: 34.3416,
        longitude: 108.9398,
        timezone: 'Asia/Shanghai'
    },
    '武汉': {
        name: '武汉',
        latitude: 30.5928,
        longitude: 114.3055,
        timezone: 'Asia/Shanghai'
    },
    '南京': {
        name: '南京',
        latitude: 32.0603,
        longitude: 118.7969,
        timezone: 'Asia/Shanghai'
    },
    '天津': {
        name: '天津',
        latitude: 39.3434,
        longitude: 117.3616,
        timezone: 'Asia/Shanghai'
    },
    '重庆': {
        name: '重庆',
        latitude: 29.4316,
        longitude: 106.9123,
        timezone: 'Asia/Shanghai'
    },
    '苏州': {
        name: '苏州',
        latitude: 31.2989,
        longitude: 120.5853,
        timezone: 'Asia/Shanghai'
    },
    '青岛': {
        name: '青岛',
        latitude: 36.0986,
        longitude: 120.3719,
        timezone: 'Asia/Shanghai'
    },
    '大连': {
        name: '大连',
        latitude: 38.9140,
        longitude: 121.6147,
        timezone: 'Asia/Shanghai'
    },
    '厦门': {
        name: '厦门',
        latitude: 24.4798,
        longitude: 118.0819,
        timezone: 'Asia/Shanghai'
    },
    
    // 国际主要城市
    '纽约': {
        name: '纽约',
        latitude: 40.7128,
        longitude: -74.0060,
        timezone: 'America/New_York'
    },
    '洛杉矶': {
        name: '洛杉矶',
        latitude: 34.0522,
        longitude: -118.2437,
        timezone: 'America/Los_Angeles'
    },
    '芝加哥': {
        name: '芝加哥',
        latitude: 41.8781,
        longitude: -87.6298,
        timezone: 'America/Chicago'
    },
    '伦敦': {
        name: '伦敦',
        latitude: 51.5074,
        longitude: -0.1278,
        timezone: 'Europe/London'
    },
    '巴黎': {
        name: '巴黎',
        latitude: 48.8566,
        longitude: 2.3522,
        timezone: 'Europe/Paris'
    },
    '柏林': {
        name: '柏林',
        latitude: 52.5200,
        longitude: 13.4050,
        timezone: 'Europe/Berlin'
    },
    '东京': {
        name: '东京',
        latitude: 35.6762,
        longitude: 139.6503,
        timezone: 'Asia/Tokyo'
    },
    '首尔': {
        name: '首尔',
        latitude: 37.5665,
        longitude: 126.9780,
        timezone: 'Asia/Seoul'
    },
    '新加坡': {
        name: '新加坡',
        latitude: 1.3521,
        longitude: 103.8198,
        timezone: 'Asia/Singapore'
    },
    '悉尼': {
        name: '悉尼',
        latitude: -33.8688,
        longitude: 151.2093,
        timezone: 'Australia/Sydney'
    },
    '多伦多': {
        name: '多伦多',
        latitude: 43.6532,
        longitude: -79.3832,
        timezone: 'America/Toronto'
    },
    '温哥华': {
        name: '温哥华',
        latitude: 49.2827,
        longitude: -123.1207,
        timezone: 'America/Vancouver'
    }
};

/**
 * 根据城市名称获取坐标信息
 */
export function getCityLocation(cityName: string): CityLocation | null {
    return CITIES[cityName] || null;
}

/**
 * 获取所有可用城市列表
 */
export function getAvailableCities(): string[] {
    return Object.keys(CITIES);
}

/**
 * 检查城市是否存在
 */
export function isCityAvailable(cityName: string): boolean {
    return cityName in CITIES;
}

/**
 * 根据坐标找到最近的城市
 * 使用球面距离公式计算距离
 */
export function getCityByCoordinates(latitude: number, longitude: number): string | null {
    let nearestCity: string | null = null;
    let minDistance = Infinity;
    
    for (const [cityName, cityData] of Object.entries(CITIES)) {
        const distance = calculateDistance(
            latitude, longitude,
            cityData.latitude, cityData.longitude
        );
        
        if (distance < minDistance) {
            minDistance = distance;
            nearestCity = cityName;
        }
    }
    
    // 只有距离在合理范围内（500公里以内）才返回城市
    return minDistance <= 500 ? nearestCity : null;
}

/**
 * 计算两个坐标点之间的距离（公里）
 * 使用 Haversine 公式
 */
function calculateDistance(
    lat1: number, lon1: number,
    lat2: number, lon2: number
): number {
    const R = 6371; // 地球半径（公里）
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * 将角度转换为弧度
 */
function toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
}
