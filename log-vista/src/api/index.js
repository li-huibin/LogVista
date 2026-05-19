import { formatDateFields } from '../utils/dateFormatter';

const API_BASE = '/api';

function convertUndefinedToNull(obj) {
  if (obj === null || obj === undefined) {
    return null;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => convertUndefinedToNull(item));
  }
  
  if (typeof obj === 'object') {
    const result = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        result[key] = convertUndefinedToNull(obj[key]);
      }
    }
    return result;
  }
  
  return obj;
}

export async function request(url, options = {}) {
  let processedOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  if (processedOptions.body) {
    const parsedBody = typeof processedOptions.body === 'string' 
      ? JSON.parse(processedOptions.body) 
      : processedOptions.body;
      console.log("请求接口前格式化parsedBody：", parsedBody);
    const convertedBody = convertUndefinedToNull(parsedBody);
    console.log("请求接口前格式化convertedBody：", convertedBody);
    const formattedBody = formatDateFields(convertedBody);
    console.log("请求接口前格式化formattedBody：", convertedBody);
    processedOptions.body = JSON.stringify(formattedBody);
    console.log("请求接口前格式化processedOptions.body：", processedOptions.body);
  }

  const response = await fetch(`${API_BASE}${url}`, processedOptions);
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const data = await response.json();
  
  if (data.code !== 200) {
    throw new Error(data.message || 'Request failed');
  }
  
  return data.data;
}

export const api = {
  auth: {
    login: (credentials) => request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
    logout: () => request('/auth/logout', { method: 'GET' }),
    register: (user) => request('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    }),
  },

  logs: {
    list: (params) => {
      console.info("请求日志列表params：",params);
      const formattedParams = formatDateFields(params);
      console.info("formattedParams",formattedParams);
      const query = new URLSearchParams(formattedParams).toString();
      
      return request(`/logs?${query}`, { method: 'GET' });
    },
    listPost: (params) => {
      const formattedParams = formatDateFields(params);
      return request('/logs', {
        method: 'POST',
        body: JSON.stringify(formattedParams),
      });
    },
    batchCreate: (logs) => {
      const formattedLogs = formatDateFields({ logs });
      return request('/logs/batch', {
        method: 'POST',
        body: JSON.stringify(formattedLogs),
      });
    },
    get: (id) => request(`/logs/${id}`, { method: 'GET' }),
    create: (log) => {
      const formattedLog = formatDateFields(log);
      return request('/logs', {
        method: 'POST',
        body: JSON.stringify(formattedLog),
      });
    },
    delete: (id) => request(`/logs/${id}`, { method: 'DELETE' }),
    searchByTraceId: (traceId) => request(`/logs/trace/${traceId}`, { method: 'GET' }),
  },

  dashboard: {
    stats: () => request('/dashboard/stats', { method: 'GET' }),
    logSummary: (params = {}) => {
      const formattedParams = formatDateFields(params);
      const query = new URLSearchParams(formattedParams).toString();
      return request(`/dashboard/stats/log-summary?${query}`, { method: 'GET' });
    },
    logTrend: (params = {}) => {
      const formattedParams = formatDateFields(params);
      const query = new URLSearchParams(formattedParams).toString();
      return request(`/dashboard/stats/log-trend?${query}`, { method: 'GET' });
    },
    severityDistribution: (params = {}) => {
      const formattedParams = formatDateFields(params);
      const query = new URLSearchParams(formattedParams).toString();
      return request(`/dashboard/stats/severity-distribution?${query}`, { method: 'GET' });
    },
    errorTrend: (params = {}) => {
      const formattedParams = formatDateFields(params);
      const query = new URLSearchParams(formattedParams).toString();
      return request(`/dashboard/stats/error-trend?${query}`, { method: 'GET' });
    },
    sourceDistribution: (params = {}) => {
      const formattedParams = formatDateFields(params);
      const query = new URLSearchParams(formattedParams).toString();
      return request(`/dashboard/stats/source-distribution?${query}`, { method: 'GET' });
    },
    getLogDetail: (fileName, logId) => {
      return request(`/archive/logs/${logId}?fileName=${encodeURIComponent(fileName)}`, { method: 'GET' });
    },
  },

  users: {
    list: () => request('/users', { method: 'GET' }),
    get: (id) => request(`/users/${id}`, { method: 'GET' }),
    create: (user) => {
      const formattedUser = formatDateFields(user);
      return request('/users', {
        method: 'POST',
        body: JSON.stringify(formattedUser),
      });
    },
    update: (id, user) => {
      const formattedUser = formatDateFields(user);
      return request(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(formattedUser),
      });
    },
    delete: (id) => request(`/users/${id}`, { method: 'DELETE' }),
    updateStatus: (id, status) => request(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
    getProfile: (id) => request(`/users/${id}/profile`, { method: 'GET' }),
    updateProfile: (id, profile) => request(`/users/${id}/profile`, {
      method: 'PUT',
      body: JSON.stringify(profile),
    }),
  },

  alertRules: {
    list: () => request('/alerts/rules', { method: 'GET' }),
    get: (id) => request(`/alerts/rules/${id}`, { method: 'GET' }),
    create: (rule) => {
      console.log("创建告警规则： ", JSON.stringify(rule));
      return request('/alerts/rules', {
        method: 'POST',
        body: JSON.stringify(rule),
      });
    },
    update: (id, rule) => {
      console.log("编辑告警规则: ", rule);
      return request(`/alerts/rules/${id}`, {
        method: 'PUT',
        body: JSON.stringify(rule),
      });
    },
    delete: (id) => request(`/alerts/rules/${id}`, { method: 'DELETE' }),
    toggle: (id, enabled) => request(`/alerts/rules/${id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ enabled }),
    }),
  },

  alertHistory: {
    list: () => request('/alerts/history', { method: 'GET' }),
    get: (id) => request(`/alerts/history/${id}`, { method: 'GET' }),
    resolve: (id) => request(`/alerts/history/${id}/resolve`, { method: 'PATCH' }),
    resolveBatch: (ids) => request('/alerts/history/batch/resolve', {
      method: 'PATCH',
      body: JSON.stringify(ids),
    }),
    getActive: () => request('/alerts/history/active', { method: 'GET' }),
  },

  logSources: {
    list: () => request('/sources', { method: 'GET' }),
    get: (id) => request(`/sources/${id}`, { method: 'GET' }),
    create: (source) => {
      const formattedSource = formatDateFields(source);
      return request('/sources', {
        method: 'POST',
        body: JSON.stringify(formattedSource),
      });
    },
    update: (id, source) => {
      const formattedSource = formatDateFields(source);
      return request(`/sources/${id}`, {
        method: 'PUT',
        body: JSON.stringify(formattedSource),
      });
    },
    delete: (id) => request(`/sources/${id}`, { method: 'DELETE' }),
    updateStatus: (id, status) => request(`/sources/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  },

  settings: {
    getAll: () => request('/settings', { method: 'GET' }),
    getByCategory: (category) => request(`/settings/${category}`, { method: 'GET' }),
    saveByCategory: (category, settings) => request(`/settings/${category}`, {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
    getGeneral: () => request('/settings/general', { method: 'GET' }),
    saveGeneral: (settings) => request('/settings/general', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
    getNotification: () => request('/settings/notification', { method: 'GET' }),
    saveNotification: (settings) => request('/settings/notification', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
    getData: () => request('/settings/data', { method: 'GET' }),
    saveData: (settings) => request('/settings/data', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
    getSecurity: () => request('/settings/security', { method: 'GET' }),
    saveSecurity: (settings) => request('/settings/security', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
  },

  alertGroups: {
    list: () => request('/alert-groups', { method: 'GET' }),
    get: (id) => request(`/alert-groups/${id}`, { method: 'GET' }),
    create: (group) => request('/alert-groups', {
      method: 'POST',
      body: JSON.stringify(group),
    }),
    update: (id, group) => request(`/alert-groups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(group),
    }),
    delete: (id) => request(`/alert-groups/${id}`, { method: 'DELETE' }),
    getEmails: (id) => request(`/alert-groups/${id}/emails`, { method: 'GET' }),
    addEmail: (id, email) => request(`/alert-groups/${id}/emails`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
    removeEmail: (emailId) => request(`/alert-groups/emails/${emailId}`, { method: 'DELETE' }),
  },

  menus: {
    list: () => request('/menus', { method: 'GET' }),
    get: (id) => request(`/menus/${id}`, { method: 'GET' }),
    getByParent: (parentId) => request(`/menus/parent/${parentId}`, { method: 'GET' }),
    getUserMenus: (userId) => request(`/menus/user/${userId}`, { method: 'GET' }),
    create: (menu) => request('/menus', {
      method: 'POST',
      body: JSON.stringify(menu),
    }),
    update: (id, menu) => request(`/menus/${id}`, {
      method: 'PUT',
      body: JSON.stringify(menu),
    }),
    delete: (id) => request(`/menus/${id}`, { method: 'DELETE' }),
  },

  roles: {
    list: () => request('/roles', { method: 'GET' }),
    get: (id) => request(`/roles/${id}`, { method: 'GET' }),
    getMenus: (id) => request(`/roles/${id}/menus`, { method: 'GET' }),
    create: (role) => request('/roles', {
      method: 'POST',
      body: JSON.stringify(role),
    }),
    update: (id, role) => request(`/roles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(role),
    }),
    delete: (id) => request(`/roles/${id}`, { method: 'DELETE' }),
    assignMenus: (id, menuIds) => request(`/roles/${id}/menus`, {
      method: 'POST',
      body: JSON.stringify(menuIds),
    }),
  },

  archive: {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/archive?${query}`, { method: 'GET' });
    },
    get: (id) => request(`/archive/${id}`, { method: 'GET' }),
    create: (startDate, endDate) => request(`/archive?startDate=${startDate}&endDate=${endDate}`, { method: 'POST' }),
    delete: (id) => request(`/archive/${id}`, { method: 'DELETE' }),
    storage: () => request('/archive/storage', { method: 'GET' }),
    queryLogs: (params) => {
      const formattedParams = formatDateFields(params);
      return request('/archive/query', {
        method: 'POST',
        body: JSON.stringify(formattedParams),
      });
    },
    getLogDetail: (fileName, logId) => {
      return request(`/archive/logs/${logId}?fileName=${encodeURIComponent(fileName)}`, { method: 'GET' });
    },
  },
};

export default api;