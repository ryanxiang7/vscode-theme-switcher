// 地理位置检测工具
// 用于自动检测用户位置并设置默认城市

import * as vscode from 'vscode';
import { getCityLocation, getCityByCoordinates } from './cities';
import { logger } from './logger';

export interface GeolocationResult {
    city: string;
    latitude: number;
    longitude: number;
    detected: boolean;
}

/**
 * 检测用户地理位置并返回最近的城市
 */
export async function detectUserLocation(): Promise<GeolocationResult> {
    logger.info('Starting user location detection');
    
    try {
        // 尝试通过IP地址检测位置
        const ipLocation = await detectLocationByIP();
        if (ipLocation) {
            logger.info(`IP detection successful: ${ipLocation.city}`);
            return ipLocation;
        }
    } catch (error) {
        logger.debug('IP detection failed', error);
    }
    
    try {
        // 尝试通过时区检测位置
        const timezoneLocation = detectLocationByTimezone();
        if (timezoneLocation) {
            logger.info(`Timezone detection successful: ${timezoneLocation.city}`);
            return timezoneLocation;
        }
    } catch (error) {
        logger.debug('Timezone detection failed', error);
    }
    
    // 如果所有检测方法都失败，返回默认位置（北京）
    logger.warn('All detection methods failed, using default location: Beijing');
    const defaultLocation = getCityLocation('北京');
    if (defaultLocation) {
        return {
            city: '北京',
            latitude: defaultLocation.latitude,
            longitude: defaultLocation.longitude,
            detected: false
        };
    }
    
    // 如果连默认位置都获取不到，返回硬编码的北京坐标
    return {
        city: '北京',
        latitude: 39.9042,
        longitude: 116.4074,
        detected: false
    };
}

/**
 * 通过IP地址检测位置（使用免费的IP地理位置API）
 */
async function detectLocationByIP(): Promise<GeolocationResult | null> {
    logger.debug('Attempting location detection via IP address');
    
    try {
        // 使用免费的IP地理位置服务
        const response = await fetch('http://ip-api.com/json/?fields=status,country,countryCode,region,regionName,city,lat,lon,timezone');
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json() as any;
        
        if (data.status !== 'success') {
            throw new Error('IP detection service returned failure status');
        }
        
        logger.debug('IP detection raw data', {
            country: data.country,
            region: data.regionName,
            city: data.city,
            lat: data.lat,
            lon: data.lon,
            timezone: data.timezone
        });
        
        // 根据检测到的坐标找到最近的支持城市
        const nearestCity = getCityByCoordinates(data.lat, data.lon);
        
        if (nearestCity) {
            const cityLocation = getCityLocation(nearestCity);
            if (cityLocation) {
                return {
                    city: nearestCity,
                    latitude: cityLocation.latitude,
                    longitude: cityLocation.longitude,
                    detected: true
                };
            }
        }
        
        return null;
    } catch (error) {
        logger.debug('IP detection failed', error);
        return null;
    }
}

/**
 * 通过系统时区检测位置
 */
function detectLocationByTimezone(): GeolocationResult | null {
    logger.debug('Attempting location detection via timezone');
    
    try {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        logger.debug(`Detected timezone: ${timezone}`);
        
        // 根据时区映射到城市
        const cityByTimezone = mapTimezoneToCity(timezone);
        
        if (cityByTimezone) {
            const cityLocation = getCityLocation(cityByTimezone);
            if (cityLocation) {
                return {
                    city: cityByTimezone,
                    latitude: cityLocation.latitude,
                    longitude: cityLocation.longitude,
                    detected: true
                };
            }
        }
        
        return null;
    } catch (error) {
        logger.debug('Timezone detection failed', error);
        return null;
    }
}

/**
 * 将时区映射到支持的城市
 */
function mapTimezoneToCity(timezone: string): string | null {
    const timezoneMap: { [key: string]: string } = {
        // 中国时区
        'Asia/Shanghai': '上海',
        'Asia/Beijing': '北京',
        'Asia/Chongqing': '重庆',
        'Asia/Harbin': '北京',
        'Asia/Urumqi': '北京',
        
        // 美国时区
        'America/New_York': '纽约',
        'America/Los_Angeles': '洛杉矶',
        'America/Chicago': '芝加哥',
        'America/Denver': '洛杉矶',
        'America/Phoenix': '洛杉矶',
        
        // 欧洲时区
        'Europe/London': '伦敦',
        'Europe/Paris': '巴黎',
        'Europe/Berlin': '柏林',
        'Europe/Rome': '巴黎',
        'Europe/Madrid': '巴黎',
        'Europe/Amsterdam': '巴黎',
        
        // 亚洲其他时区
        'Asia/Tokyo': '东京',
        'Asia/Seoul': '首尔',
        'Asia/Singapore': '新加坡',
        'Asia/Hong_Kong': '北京',
        'Asia/Taipei': '北京',
        
        // 澳洲时区
        'Australia/Sydney': '悉尼',
        'Australia/Melbourne': '悉尼',
        'Australia/Brisbane': '悉尼',
        
        // 加拿大时区
        'America/Toronto': '多伦多',
        'America/Vancouver': '温哥华',
        'America/Montreal': '多伦多',
        'America/Edmonton': '温哥华'
    };
    
    const city = timezoneMap[timezone];
    logger.debug(`Timezone ${timezone} mapped to city: ${city || 'not found'}`);
    
    return city || null;
}

/**
 * 初始化默认位置配置
 * 在插件首次激活时调用
 */
export async function initializeDefaultLocation(): Promise<void> {
    logger.info('Initializing default location configuration');
    
    const config = vscode.workspace.getConfiguration('themeManager');
    const currentCity = config.get<string>('location.city');
    
    // 如果已经设置了城市且不是默认的北京，则不需要重新检测
    if (currentCity && currentCity !== '北京') {
        logger.info(`City already set: ${currentCity}, skipping auto-detection`);
        return;
    }
    
    try {
        logger.info('Starting automatic user location detection');
        const location = await detectUserLocation();
        
        if (location.detected && location.city !== '北京') {
            // 只有在成功检测到位置且不是默认值时才更新配置
            await config.update('location.city', location.city, vscode.ConfigurationTarget.Global);
            logger.info(`Automatically set city to: ${location.city}`);
            
            // 显示通知
            vscode.window.showInformationMessage(
                `Theme Manager: Automatically detected your location as ${location.city}`,
                'View Settings'
            ).then(selection => {
                if (selection === 'View Settings') {
                    vscode.commands.executeCommand('workbench.action.openSettings', 'themeManager.location');
                }
            });
        } else {
            logger.info(`Using default city: ${location.city}`);
        }
    } catch (error) {
        logger.error('Location detection failed', error);
        logger.info('Keeping default city setting');
    }
    
    logger.info('Default location configuration initialization completed');
}