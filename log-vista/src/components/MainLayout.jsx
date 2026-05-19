import React, { useState, useEffect, useRef } from 'react'
import { Layout, Menu, Input, Badge, Avatar, Dropdown, Space, FloatButton, Drawer, List } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  DashboardOutlined,
  FileTextOutlined,
  BarChartOutlined,
  AlertOutlined,
  SettingOutlined,
  DatabaseOutlined,
  TeamOutlined,
  SearchOutlined,
  BellOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  GroupOutlined,
  MenuOutlined,
  KeyOutlined,
  FileZipOutlined,
  VerticalAlignTopOutlined,
  NotificationOutlined,
  createFromIconfontCN,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../api'
import { usePermission } from '../hooks/usePermission.jsx'
import { useSystemSettings } from '../hooks/useSystemSettings.jsx'
import Logo from './Logo.jsx'

const { Header, Sider, Content } = Layout

const iconMap = {
  DashboardOutlined: DashboardOutlined,
  FileTextOutlined: FileTextOutlined,
  BarChartOutlined: BarChartOutlined,
  AlertOutlined: AlertOutlined,
  NotificationOutlined: NotificationOutlined,
  SettingOutlined: SettingOutlined,
  DatabaseOutlined: DatabaseOutlined,
  TeamOutlined: TeamOutlined,
  GroupOutlined: GroupOutlined,
  MenuOutlined: MenuOutlined,
  KeyOutlined: KeyOutlined,
  FileZipOutlined: FileZipOutlined,
}

const IconFont = createFromIconfontCN({
  scriptUrl: [
    '//at.alicdn.com/t/font_1788044_0dwu4guekcwr.js',
    '//at.alicdn.com/t/font_1788592_a5xf2bdic3u.js',
  ],
})

const userMenuItems = [
  { key: 'profile', label: '个人中心' },
  { key: 'settings', label: '偏好设置' },
  { type: 'divider' },
  { key: 'logout', label: '退出登录', icon: <LogoutOutlined /> },
]

const avatarColors = [
  'bg-purple-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-indigo-500',
  'bg-red-500',
  'bg-teal-500',
]

const getAvatarColor = (name) => {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

function MainLayout({ children, collapsed, setCollapsed, onLogout }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchValue, setSearchValue] = useState('')
  const [notifications, setNotifications] = useState([])
  const [alertCount, setAlertCount] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [userMenus, setUserMenus] = useState([])
  const intervalRef = useRef(null)
  const userId = 1
  const { hasPermission } = usePermission()
  const { settings } = useSystemSettings()
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      await document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const scrollToTop = () => {
    const contentElement = document.querySelector('.ant-layout-content')
    if (contentElement) {
      contentElement.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleContentScroll = (e) => {
    setShowBackToTop(e.target.scrollTop > 200)
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const getIcon = (iconName) => {
    if (!iconName) {
      return <MenuOutlined />
    }
    const IconComponent = iconMap[iconName] || iconMap[iconName.charAt(0).toUpperCase() + iconName.slice(1)]
    if (IconComponent) {
      return <IconComponent />
    }
    return <IconFont type={iconName} />
  }

  const loadUserMenus = async () => {
    try {
      const data = await api.menus.getUserMenus(userId)
      const menus = data.filter(menu => menu.type === 'MENU')
      setUserMenus(menus)
      console.log('Loaded menus:', menus)
    } catch (error) {
      console.error('Failed to load user menus:', error)
    }
  }

  const handleMenuClick = ({ key }) => {
    if (key === 'more-alerts') {
      navigate('/alerts')
      setDropdownOpen(false)
    } else if (key.startsWith('alert-')) {
      const alertId = key.replace('alert-', '')
      navigate(`/alerts`)
      setDropdownOpen(false)
    } else {
      navigate(key)
    }
  }

  const handleSearch = (value) => {
    if (value.trim()) {
      navigate(`/logs?search=${encodeURIComponent(value)}`)
    }
  }

  const loadNotifications = async () => {
    try {
      const data = await api.alertHistory.getActive()
      const activeCount = data.length
      setAlertCount(activeCount)

      if (activeCount === 0) {
        setNotifications([])
        return
      }

      const recentAlerts = data.slice(0, 10).map((alert) => ({
        key: `alert-${alert.id}`,
        id: alert.id,
        message: alert.message,
        severity: alert.severity,
        occurredAt: alert.occurredAt,
        groupName: alert.groupName,
      }))
      setNotifications(recentAlerts)
    } catch (error) {
      console.error('Failed to load notifications:', error)
    }
  }

  useEffect(() => {
    loadUserMenus()
    loadNotifications()

    intervalRef.current = setInterval(() => {
      loadNotifications()
    }, 5000)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const contentElement = document.querySelector('.ant-layout-content')
    if (contentElement) {
      contentElement.addEventListener('scroll', handleContentScroll)
    }
    return () => {
      if (contentElement) {
        contentElement.removeEventListener('scroll', handleContentScroll)
      }
    }
  }, [])

  const handleUserMenuClick = ({ key }) => {
    if (key === 'logout') {
      localStorage.removeItem('token')
      localStorage.removeItem('userId')
      if (onLogout) {
        onLogout()
      }
      navigate('/login')
    } else if (key === 'profile') {
      navigate('/profile')
    } else if (key === 'settings') {
      navigate('/settings')
    }
  }

  const userMenuItemsConfig = userMenuItems.map((item) =>
    item.type === 'divider'
      ? { type: 'divider' }
      : { key: item.key, label: item.label, icon: item.icon }
  )

  return (
    <Layout className="min-h-screen bg-gray-50" style={{ height: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className="bg-white border-r border-gray-200"
        width={200}
        style={{ overflow: 'auto', height: '100vh', position: 'fixed', left: 0, top: 0 }}
      >
        <div className="flex items-center h-16 border-b border-gray-200 px-3">
          <div className="flex items-center gap-2 flex-1">
            <Logo size={collapsed ? 'mini' : 'small'} />
            {!collapsed && (
              <span className="font-bold bg-gradient-to-r from-sky-500 via-cyan-500 to-purple-500 bg-clip-text text-transparent">
                {settings.systemName}
              </span>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </button>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={handleMenuClick}
          className="border-none"
          items={userMenus.map((menu) => ({
            key: menu.path,
            label: menu.name,
            icon: getIcon(menu.icon),
            disabled: !menu.path,
          }))}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200 }}>
        <Header className="bg-white border-b border-gray-200 px-4 flex items-center justify-center relative" style={{ position: 'sticky', top: 0, zIndex: 1, paddingLeft: 0 }}>
          <div className="flex items-center justify-center w-full max-w-md">
            <Input.Search
              placeholder="搜索日志..."
              allowClear
              enterButton={<SearchOutlined />}
              size="middle"
              onSearch={handleSearch}
              onChange={(e) => setSearchValue(e.target.value)}
              value={searchValue}
              className="w-full"
            />
          </div>
          <div className="flex items-center gap-4 absolute right-4">
            <button
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? (
                <FullscreenExitOutlined className="text-gray-600" />
              ) : (
                <FullscreenOutlined className="text-gray-600" />
              )}
            </button>
            <button
              className={`p-2 rounded-lg transition-colors ${alertCount > 0 ? 'hover:bg-gray-100' : 'text-gray-400 cursor-not-allowed'}`}
              disabled={alertCount === 0}
              onClick={() => setDrawerOpen(true)}
            >
              <Badge count={alertCount} max={99}>
                <BellOutlined />
              </Badge>
            </button>
            <Dropdown menu={{ items: userMenuItemsConfig, onClick: handleUserMenuClick }} trigger={['click']}>
              <button className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors">
                <div className={`w-8 h-8 ${getAvatarColor('Admin')} rounded-full flex items-center justify-center`}>
                  <span className="text-white text-sm font-medium">A</span>
                </div>
                {!collapsed && <span className="text-sm text-gray-700">Admin</span>}
              </button>
            </Dropdown>
          </div>
        </Header>
        <Content className="p-6" style={{ overflow: 'auto', height: 'calc(100vh - 64px)' }}>
          {children}
        </Content>
      </Layout>
      {showBackToTop && (
        <FloatButton
          icon={<VerticalAlignTopOutlined />}
          onClick={scrollToTop}
          style={{ right: 24, bottom: 24, zIndex: 1000 }}
        />
      )}
      <Drawer
        title="告警通知"
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={400}
      >
        {notifications.length > 0 ? (
          <List
            dataSource={notifications}
            renderItem={(item) => (
              <List.Item
                key={item.key}
                className="cursor-pointer hover:bg-gray-50 rounded-lg p-2 -mx-2"
                onClick={() => {
                  navigate(`/alerts?tab=history&alertId=${item.id}`)
                  setDrawerOpen(false)
                }}
              >
                <div className="flex items-start gap-3">
                  <AlertOutlined className={`mt-0.5 ${item.severity === 'CRITICAL' ? 'text-red-500' : 'text-orange-500'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-800 font-medium break-all whitespace-pre-wrap">{item.message}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-400">{dayjs(item.occurredAt).format('HH:mm')}</span>
                      {item.groupName && (
                        <span className="text-xs text-gray-400">{item.groupName}</span>
                      )}
                    </div>
                  </div>
                </div>
              </List.Item>
            )}
          />
        ) : (
          <div className="text-center py-8 text-gray-400">暂无告警</div>
        )}
        {notifications.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <button
              className="w-full text-sm text-blue-500 hover:text-blue-600"
              onClick={() => {
                navigate('/alerts')
                setDrawerOpen(false)
              }}
            >
              查看全部告警
            </button>
          </div>
        )}
      </Drawer>
    </Layout>
  )
}

export default MainLayout