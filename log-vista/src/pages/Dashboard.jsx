import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, Space, Button, Progress, Spin, Alert, Empty } from 'antd'
import {
  AreaChartOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  DatabaseOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  ReloadOutlined,
  FileTextOutlined,
  RightOutlined,
} from '@ant-design/icons'
import {
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import dayjs from 'dayjs'
import { useMenuName } from '../hooks/useMenuName'
import relativeTime from 'dayjs/plugin/relativeTime'
import LogTrendChart from '../components/charts/LogTrendChart'
import SeverityPieChart from '../components/charts/SeverityPieChart'
import ErrorTrendChart from '../components/charts/ErrorTrendChart'
import SourceDistributionChart from '../components/charts/SourceDistributionChart'

dayjs.extend(relativeTime)

function StatCard({ title, value, icon, trend, trendValue, color, onClick }) {
  return (
    <Card
      className="!rounded-xl !shadow-sm hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-gray-500 text-sm mb-2">{title}</div>
          <div className="text-3xl font-bold text-gray-800">{value?.toLocaleString()}</div>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
              {trend === 'up' ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              <span className="ml-1">{trendValue}</span>
              <span className="text-gray-400 ml-1">较上周</span>
            </div>
          )}
        </div>
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl"
          style={{ backgroundColor: color }}
        >
          {icon}
        </div>
      </div>
    </Card>
  )
}

function RecentAlert({ severity, message, time }) {
  const colorMap = {
    critical: '#ff4d4f',
    warning: '#faad14',
  }

  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      <div
        className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
        style={{ backgroundColor: colorMap[severity] }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-sm text-gray-800 truncate">{message}</div>
        <div className="text-xs text-gray-400 mt-1">{time}</div>
      </div>
    </div>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const { menuName } = useMenuName()
  const [stats, setStats] = useState(null)
  const [recentLogs, setRecentLogs] = useState([])
  const [recentAlerts, setRecentAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [liveLogCount, setLiveLogCount] = useState(0)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadData()
    const interval = setInterval(() => {
      setLiveLogCount((prev) => prev + Math.floor(Math.random() * 5))
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [logSummary, logs, alerts] = await Promise.all([
        api.dashboard.logSummary(),
        api.logs.list({ page: 0, size: 10 }),
        api.alertHistory.list(),
      ])
      setStats(logSummary)
      setRecentLogs(logs.content || logs)
      setRecentAlerts(alerts.slice(0, 5))
      setLiveLogCount(logSummary.totalLogs || 0)
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      setError('无法加载数据，请检查后端服务是否正常运行')
      setStats({
        totalLogs: 0,
        errorCount: 0,
        warnCount: 0,
        activeSources: 0,
      })
      setRecentLogs([])
    }
    setLoading(false)
  }

  const formatTime = (timestamp) => {
    return dayjs(timestamp).format('HH:mm:ss')
  }

  const getSeverityColor = (severity) => {
    const colors = {
      ERROR: '#ff4d4f',
      WARN: '#faad14',
      INFO: '#1890ff',
      DEBUG: '#8c8c8c',
      TRACE: '#d9d9d9',
    }
    return colors[severity] || '#8c8c8c'
  }

  const columns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 100,
      render: (text) => <span className="text-sm text-gray-500">{formatTime(text)}</span>,
    },
    {
      title: '级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 80,
      render: (severity) => (
        <Tag color={getSeverityColor(severity)} className="font-mono text-xs">
          {severity}
        </Tag>
      ),
    },
    {
      title: '来源',
      dataIndex: 'source',
      key: 'source',
      width: 150,
      render: (text) => <span className="text-sm text-gray-600">{text}</span>,
    },
    {
      title: '消息',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
      render: (text) => <span className="text-sm text-gray-800">{text}</span>,
    },
    {
      title: '',
      key: 'action',
      width: 50,
      render: (_, record) => (
        <Button
          type="text"
          size="small"
          icon={<RightOutlined />}
          onClick={() => navigate(`/logs/${record.id}`)}
        />
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div className="p-6">
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2">
            <WarningOutlined className="text-red-500" />
            <span className="text-red-600">{error}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{menuName || '仪表盘'}</h1>
          <p className="text-gray-500 text-sm mt-1">实时监控系统日志状态</p>
        </div>
        <Space>
          <div className="flex items-center gap-2 px-3 py-1 bg-green-50 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm text-green-600 font-medium">实时监控中</span>
            <span className="text-sm text-green-500">{liveLogCount.toLocaleString()}</span>
          </div>
          <Button icon={<ReloadOutlined />} onClick={loadData}>
            刷新数据
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="总日志量 (24h)"
            value={stats.totalLogs}
            icon={<FileTextOutlined />}
            trend="up"
            trendValue="12.5%"
            color="#1890ff"
            onClick={() => navigate('/logs')}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="错误日志"
            value={stats.errorCount}
            icon={<WarningOutlined />}
            trend="down"
            trendValue="8.2%"
            color="#ff4d4f"
            onClick={() => navigate('/logs?severity=ERROR')}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="警告日志"
            value={stats.warnCount}
            icon={<WarningOutlined />}
            trend="up"
            trendValue="3.1%"
            color="#faad14"
            onClick={() => navigate('/logs?severity=WARN')}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="活跃日志源"
            value={stats.activeSources}
            icon={<DatabaseOutlined />}
            color="#52c41a"
            onClick={() => navigate('/sources')}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={16}>
          <LogTrendChart />
        </Col>
        <Col xs={24} lg={8}>
          <SeverityPieChart />
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={16}>
          <ErrorTrendChart />
        </Col>
        <Col xs={24} lg={8}>
          <SourceDistributionChart />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title="最近日志"
            extra={<Button type="text" onClick={() => navigate('/logs')}>查看全部</Button>}
            className="!rounded-xl !shadow-sm"
          >
            <Table
              dataSource={recentLogs}
              columns={columns}
              rowKey="id"
              pagination={false}
              bordered={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="最近告警" className="!rounded-xl !shadow-sm">
            {recentAlerts.length === 0 ? (
              <Empty />
            ) : (
              recentAlerts.map((alert) => (
                <RecentAlert
                  key={alert.id}
                  severity={alert.severity?.toLowerCase()}
                  message={alert.message}
                  time={alert.occurredAt ? dayjs(alert.occurredAt).fromNow() : '刚刚'}
                />
              ))
            )}
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard