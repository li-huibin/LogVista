import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';
const SystemSettingsContext = createContext(null);
export const SystemSettingsProvider = ({ children }) => {
 const [settings, setSettings] = useState({
 systemName: 'LogVista',
 language: 'zh-CN',
 itemsPerPage: 10,
 });
 const [loading, setLoading] = useState(true);
 const loadSettings = async () => {
 try {
 const data = await api.settings.getGeneral();
 setSettings({
 systemName: data.systemName || 'LogVista',
 language: data.language || 'zh-CN',
 itemsPerPage: data.itemsPerPage || 10,
 });
 }
 catch (error) {
 console.error('Failed to load system settings:', error);
 }
 finally {
 setLoading(false);
 }
 };
 const updateSettings = (newSettings) => {
 setSettings(prev => ({ ...prev, ...newSettings }));
 };
 useEffect(() => {
 loadSettings();
 }, []);
 return (<SystemSettingsContext.Provider value={{
 settings,
 loading,
 reload: loadSettings,
 update: updateSettings,
 }}>
 {children}
 </SystemSettingsContext.Provider>);
};
export const useSystemSettings = () => {
 const context = useContext(SystemSettingsContext);
 if (!context) {
 throw new Error('useSystemSettings must be used within a SystemSettingsProvider');
 }
 return context;
};
export default useSystemSettings;