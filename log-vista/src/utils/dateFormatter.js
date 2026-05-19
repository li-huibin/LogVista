export function formatDateTime(date, format = 'YYYY-MM-DD HH:mm:ss') {
  if (!date) return null;
  
  let d;
  if (date instanceof Date) {
    d = date;
  } else if (typeof date === 'string') {
    d = new Date(date);
    if (isNaN(d.getTime())) {
      return date;
    }
  } else if (typeof date === 'number') {
    d = new Date(date);
  } else {
    return null;
  }

  const pad = (num) => String(num).padStart(2, '0');
  
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  const seconds = pad(d.getSeconds());

  return format
    .replace('yyyy', year)
    .replace('MM', month)
    .replace('dd', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

export function formatDateTimeUTC8(date, format = 'YYYY-MM-DD HH:mm:ss') {
  if (!date) return null;
  
  let d;
  if (date instanceof Date) {
    d = date;
  } else if (typeof date === 'string') {
    d = new Date(date);
    if (isNaN(d.getTime())) {
      return date;
    }
  } else if (typeof date === 'number') {
    d = new Date(date);
  } else {
    return null;
  }

  const pad = (num) => String(num).padStart(2, '0');
  
  const utc = d.getTime() + d.getTimezoneOffset() * 60000;
  const gmt8 = new Date(utc + 8 * 3600000);
  
  const year = gmt8.getUTCFullYear();
  const month = pad(gmt8.getUTCMonth() + 1);
  const day = pad(gmt8.getUTCDate());
  const hours = pad(gmt8.getUTCHours());
  const minutes = pad(gmt8.getUTCMinutes());
  const seconds = pad(gmt8.getUTCSeconds());

  return format
    .replace('yyyy', year)
    .replace('MM', month)
    .replace('dd', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

export function formatDateFields(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => formatDateFields(item));
  }

  if (typeof obj === 'object') {
    const result = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        let value = obj[key];
        
        if (key.toLowerCase().includes('time') && value) {
          if (value instanceof Date) {
            result[key] = formatDateTimeUTC8(value);
          } else if (typeof value === 'string') {
            const trimmed = value.trim();
            if (trimmed.includes('T') || trimmed.includes('Z')) {
              result[key] = formatDateTimeUTC8(new Date(value));
            } else if (trimmed.match(/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/)) {
              result[key] = trimmed;
            }
          } else if (typeof value === 'number' && isTimestamp(value)) {
            result[key] = formatDateTimeUTC8(value);
          } else {
            result[key] = value;
          }
        } else {
          result[key] = formatDateFields(value);
        }
      }
    }
    return result;
  }

  return obj;
}

export function isTimestamp(num) {
  // 将数字转换为数字类型
  const time = Number(num);
  
  // 校验是否为合法数字
  if (isNaN(time)) return false;

  // 1. 如果是毫秒 (13位, 1e12 - 1e13 左右)
  // 范围：1990-01-01 到 2050-01-01
  const minMillis = new Date('1990-01-01').getTime();
  const maxMillis = new Date('2999-01-01').getTime();
  
  // 2. 如果是秒 (10位, 1e9 - 1e10 左右)
  // 如果需要兼容秒，需要特殊处理，通常建议统一为毫秒
  
  return time > minMillis && time < maxMillis;
}