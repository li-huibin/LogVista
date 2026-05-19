import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';
const PermissionContext = createContext(null);
export const PermissionProvider = ({ children }) => {
 const [permissions, setPermissions] = useState(new Set());
 const [loading, setLoading] = useState(true);
 const userId = 1;
 const loadPermissions = async () => {
 try {
 const data = await api.menus.getUserMenus(userId);
 const perms = data.map(m => m.permission).filter(Boolean);
 setPermissions(new Set(perms));
 }
 catch (error) {
 console.error('Failed to load permissions:', error);
 }
 finally {
 setLoading(false);
 }
 };
 useEffect(() => {
 loadPermissions();
 }, []);
 const hasPermission = (permission) => {
 if (!permission)
 return true;
 return permissions.has(permission);
 };
 const hasAnyPermission = (permissionsList) => {
 return permissionsList.some(p => permissions.has(p));
 };
 return (<PermissionContext.Provider value={{
 permissions,
 hasPermission,
 hasAnyPermission,
 loading,
 reload: loadPermissions,
 }}>
 {children}
 </PermissionContext.Provider>);
};
export const usePermission = () => {
 const context = useContext(PermissionContext);
 if (!context) {
 throw new Error('usePermission must be used within a PermissionProvider');
 }
 return context;
};
export default usePermission;