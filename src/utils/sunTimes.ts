// 日出日落时间计算工具
// 使用 solar-calc 库进行精确计算

const SolarCalc = require('solar-calc');
import { logger } from './logger';

export interface SunTimes {
    sunrise: Date;
    sunset: Date;
}

export interface Location {
    latitude: number;
    longitude: number;
}

/**
 * 计算指定日期和地理位置的日出日落时间
 * 使用 solar-calc 库进行精确计算，基于 NOAA Solar Calculator
 */
export function calculateSunTimes(date: Date, location: Location): SunTimes {
    logger.debug('Starting sun times calculation', {
        date: date.toDateString(),
        latitude: location.latitude,
        longitude: location.longitude
    });
    
    const { latitude, longitude } = location;
    
    try {
        // 使用 solar-calc 库计算日出日落时间
        const solar = new (SolarCalc as any)(date, latitude, longitude);
        
        const sunrise = solar.sunrise;
        const sunset = solar.sunset;
        const solarNoon = solar.solarNoon;
        
        // 检查计算结果的有效性
        if (!sunrise || !sunset || isNaN(sunrise.getTime()) || isNaN(sunset.getTime())) {
            logger.warn('solar-calc returned invalid times, possible polar day/night conditions');
            return handlePolarConditions(date, latitude);
        }
        
        logger.debug('Sun times calculation results', {
            solarNoon: solarNoon ? solarNoon.toLocaleString() : 'unknown',
            sunrise: sunrise.toLocaleString(),
            sunset: sunset.toLocaleString()
        });
        
        return { sunrise, sunset };
        
    } catch (error) {
        logger.error('solar-calc calculation error', error);
        logger.info('Falling back to polar conditions handling');
        return handlePolarConditions(date, latitude);
    }
}

/**
 * 处理极昼或极夜情况
 */
function handlePolarConditions(date: Date, latitude: number): SunTimes {
    logger.debug('Handling polar conditions', { latitude });
    
    // 简单判断：夏季高纬度可能是极昼，冬季高纬度可能是极夜
    const month = date.getMonth(); // 0-11
    const isNorthernSummer = month >= 3 && month <= 8; // 4月到9月
    const isHighLatitude = Math.abs(latitude) > 66.5; // 极圈以内
    
    if (isHighLatitude) {
        const isPolardDay = (latitude > 0 && isNorthernSummer) || (latitude < 0 && !isNorthernSummer);
        
        logger.info(`Detected ${isPolardDay ? 'polar day' : 'polar night'} conditions`);
        
        const defaultTime = new Date(date);
        if (isPolardDay) {
            // 极昼：日出00:00，日落23:59
            const sunrise = new Date(defaultTime);
            sunrise.setHours(0, 0, 0, 0);
            const sunset = new Date(defaultTime);
            sunset.setHours(23, 59, 0, 0);
            return { sunrise, sunset };
        } else {
            // 极夜：日出和日落都设为12:00
            const noon = new Date(defaultTime);
            noon.setHours(12, 0, 0, 0);
            return { sunrise: noon, sunset: noon };
        }
    }
    
    // 非极地情况，返回默认值
    const defaultTime = new Date(date);
    const sunrise = new Date(defaultTime);
    sunrise.setHours(6, 0, 0, 0); // 默认日出 6:00
    const sunset = new Date(defaultTime);
    sunset.setHours(18, 0, 0, 0); // 默认日落 18:00
    
    logger.debug('Using default times', {
        sunrise: sunrise.toLocaleString(),
        sunset: sunset.toLocaleString()
    });
    return { sunrise, sunset };
}

/**
 * 获取默认位置（基于配置的城市）
 */
export function getDefaultLocation(city?: string): Location {
    logger.debug('Getting default location');
    
    // 导入城市坐标数据
    const { getCityLocation } = require('./cities');
    
    const selectedCity = city || '北京';
    logger.debug('Selected city', { city: selectedCity });
    
    const location = getCityLocation(selectedCity);
    
    logger.debug('City location retrieved', {
        latitude: location.latitude,
        longitude: location.longitude
    });
    
    return location;
}

/**
 * 格式化时间为HH:MM格式
 */
export function formatTime(date: Date): string {
    return date.toTimeString().slice(0, 5);
}
