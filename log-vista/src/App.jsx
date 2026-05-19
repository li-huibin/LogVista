import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import enUS from 'antd/locale/en_US'
import MainLayout from './components/MainLayout'
import Dashboard from './pages/Dashboard'
import LogList from './pages/LogList'
import LogDetail from './pages/LogDetail'
import Statistics from './pages/Statistics'
import Alerts from './pages/Alerts'
import AlertGroups from './pages/AlertGroups'
import Settings from './pages/Settings'
import LogSources from './pages/LogSources'
import UserManagement from './pages/UserManagement'
import Roles from './pages/Roles'
import Menus from './pages/Menus'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Archive from './pages/Archive'
import { PermissionProvider } from './hooks/usePermission.jsx'
import { SystemSettingsProvider, useSystemSettings } from './hooks/useSystemSettings.jsx'

const theme = {
  token: {
    colorPrimary: '#1890ff',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#ff4d4f',
    colorBgContainer: '#ffffff',
    borderRadius: 8,
    fontFamily: "'Inter', 'Chinese SC', -apple-system, BlinkMacSystemFont, sans-serif",
  },
}

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token')
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

function AppContent() {
  const [collapsed, setCollapsed] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'))
  const { settings, loading } = useSystemSettings()

  const locale = settings.language === 'en-US' ? enUS : zhCN

  const handleLogin = () => {
    setIsLoggedIn(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    setIsLoggedIn(false)
  }

  useEffect(() => {
    const token = localStorage.getItem('token')
    setIsLoggedIn(!!token)
  }, [])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <ConfigProvider theme={theme} locale={locale}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route
            path="/*"
            element={
              <PrivateRoute>
                <MainLayout collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout}>
                  <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/logs" element={<LogList />} />
                    <Route path="/logs/:id" element={<LogDetail />} />
                    <Route path="/statistics" element={<Statistics />} />
                    <Route path="/alerts" element={<Alerts />} />
                    <Route path="/alert-groups" element={<AlertGroups />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/archive" element={<Archive />} />
                    <Route path="/sources" element={<LogSources />} />
                    <Route path="/users" element={<UserManagement />} />
                    <Route path="/roles" element={<Roles />} />
                    <Route path="/menus" element={<Menus />} />
                    <Route path="/profile" element={<Profile />} />
                  </Routes>
                </MainLayout>
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </ConfigProvider>
  )
}

function App() {
  return (
    <SystemSettingsProvider>
      <PermissionProvider>
        <AppContent />
      </PermissionProvider>
    </SystemSettingsProvider>
  )
}

export default App
