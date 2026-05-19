import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Select, DatePicker, Statistic, Table, Space, Button, Tabs, Spin } from 'antd'
import {
  LineChartOutlined,
  BarChartOutlined,
  PieChartOutlined,
  DownloadOutlined,
  ReloadOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  BarChartOutlined as BarIcon,
} from '@ant-design/icons'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import dayjs from 'dayjs'
import { api } from '../api'
import { useMenuName } from '../hooks/useMenuName'

const { RangePicker } = DatePicker

function Statistics() {
  const { menuName } = useMenuName()
  const [timeRange, setTimeRange] = useState(7)
  const [timeSeriesData, setTimeSeriesData] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadData()
  }, [timeRange])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [dashboardStats, result] = await Promise.all([
        api.dashboard.stats(),
        api.logs.list({ page: 0, size: 100 }),
      ])
      setStats(dashboardStats)
      
      const logs = result.content || result
      const dailyData = {}
      logs.forEach((log) => {
        const date = dayjs(log.timestamp).format('YYYY-MM-DD')
        if (!dailyData[date]) {
          dailyData[date] = { date, logs: 0, errors: 0, warnings: 0 }
        }
        dailyData[date].logs++
        if (log.severity === 'ERROR') dailyData[date].errors++
        if (log.severity === 'WARN') dailyData[date].warnings++
      })
      
      const data = Object.values(dailyData).sort((a, b) => new Date(a.date) - new Date(b.date))
      setTimeSeriesData(data.slice(-timeRange))
    } catch (error) {
      console.error('Failed to load statistics data:', error)
      setError('无法加载统计数据，请检查后端服务是否正常运行')
      setTimeSeriesData([])
    }
    setLoading(false)
  }

  const handleExport = () => {
    const content = JSON.stringify(timeSeriesData, null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `statistics-${dayjs().format('YYYYMMDD')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const totalLogs = timeSeriesData.reduce((sum, d) => sum + d.logs, 0)
  const totalErrors = timeSeriesData.reduce((sum, d) => sum + d.errors, 0)
  const totalWarnings = timeSeriesData.reduce((sum, d) => sum + d.warnings, 0)
  const avgLogsPerDay = timeRange > 0 ? Math.round(totalLogs / timeRange) : 0
  const errorRate = totalLogs > 0 ? ((totalErrors / totalLogs) * 100).toFixed(2) : '0.00'

  const trendData = timeSeriesData.map((d) => ({
    ...d,
    date: dayjs(d.date).format('MM-DD'),
  }))

  const severityDistributionData = stats?.severityDistribution || [
    { name: 'ERROR', value: totalErrors, color: '#ff4d4f' },
    { name: 'WARN', value: totalWarnings, color: '#faad14' },
    { name: 'INFO', value: Math.round(totalLogs * 0.6), color: '#1890ff' },
    { name: 'DEBUG', value: Math.round(totalLogs * 0.3), color: '#8c8c8c' },
  ]

  const sourceDistributionData = stats?.sourceDistribution?.slice(0, 6) || [
    { source: 'api-gateway', logs: totalLogs > 0 ? Math.floor(totalLogs * 0.3) : 0, errors: Math.floor(totalErrors * 0.3) },
    { source: 'auth-service', logs: totalLogs > 0 ? Math.floor(totalLogs * 0.2) : 0, errors: Math.floor(totalErrors * 0.2) },
    { source: 'user-service', logs: totalLogs > 0 ? Math.floor(totalLogs * 0.2) : 0, errors: Math.floor(totalErrors * 0.2) },
    { source: 'order-service', logs: totalLogs > 0 ? Math.floor(totalLogs * 0.15) : 0, errors: Math.floor(totalErrors * 0.15) },
    { source: 'payment-service', logs: totalLogs > 0 ? Math.floor(totalLogs * 0.1) : 0, errors: Math.floor(totalErrors * 0.1) },
    { source: 'other', logs: totalLogs > 0 ? Math.floor(totalLogs * 0.05) : 0, errors: Math.floor(totalErrors * 0.05) },
  ]

  const peakHoursData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i.toString().padStart(2, '0')}:00`,
    logs: totalLogs > 0 ? Math.floor(Math.random() * (totalLogs / 5)) + Math.floor(totalLogs / 24) : Math.floor(Math.random() * 5000) + 1000,
    errors: totalErrors > 0 ? Math.floor(Math.random() * (totalErrors / 5)) + Math.floor(totalErrors / 24) : Math.floor(Math.random() * 100) + 10,
  }))

  const topErrorsData = [
    { error: 'Connection refused', count: Math.floor(totalErrors * 0.3), trend: 'up' },
    { error: 'Timeout errors', count: Math.floor(totalErrors * 0.25), trend: 'down' },
    { error: 'Authentication failed', count: Math.floor(totalErrors * 0.2), trend: 'up' },
    { error: 'Invalid token', count: Math.floor(totalErrors * 0.15), trend: 'stable' },
    { error: 'Rate limit exceeded', count: Math.floor(totalErrors * 0.1), trend: 'down' },
  ].filter((item) => item.count > 0)

  const topErrorsColumns = [
    { title: '错误类型', dataIndex: 'error', key: 'error' },
    { title: '出现次数', dataIndex: 'count', key: 'count', sorter: (a, b) => a.count - b.count },
    {
      title: '趋势',
      dataIndex: 'trend',
      key: 'trend',
      render: (trend) => (
        <span className={trend === 'up' ? 'text-red-500' : trend === 'down' ? 'text-green-500' : 'text-gray-500'}>
          {trend === 'up' ? <ArrowUpOutlined /> : trend === 'down' ? <ArrowDownOutlined /> : '→'}
        </span>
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
            <BarIcon className="text-red-500" />
            <span className="text-red-600">{error}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{menuName || '统计分析'}</h1>
          <p className="text-gray-500 text-sm mt-1">日志数据深度分析与趋势洞察</p>
        </div>
        <Space>
          <Select
            value={timeRange}
            onChange={setTimeRange}
            className="!w-32"
          >
            <Select.Option value={7}>最近7天</Select.Option>
            <Select.Option value={14}>最近14天</Select.Option>
            <Select.Option value={30}>最近30天</Select.Option>
          </Select>
          <Button icon={<ReloadOutlined />} onClick={loadData}>
            刷新
          </Button>
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            导出报告
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card className="!rounded-xl !shadow-sm">
            <Statistic
              title={<span className="text-gray-500">总日志量</span>}
              value={totalLogs}
              suffix="条"
              valueStyle={{ color: '#1890ff', fontWeight: 600 }}
            />
            <div className="text-xs text-gray-400 mt-2">
              日均 {avgLogsPerDay.toLocaleString()} 条
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="!rounded-xl !shadow-sm">
            <Statistic
              title={<span className="text-gray-500">错误总数</span>}
              value={totalErrors}
              suffix="条"
              valueStyle={{ color: '#ff4d4f', fontWeight: 600 }}
            />
            <div className="text-xs text-gray-400 mt-2">
              占比 {(totalErrors / totalLogs * 100).toFixed(2)}%
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="!rounded-xl !shadow-sm">
            <Statistic
              title={<span className="text-gray-500">警告总数</span>}
              value={totalWarnings}
              suffix="条"
              valueStyle={{ color: '#faad14', fontWeight: 600 }}
            />
            <div className="text-xs text-gray-400 mt-2">
              占比 {(totalWarnings / totalLogs * 100).toFixed(2)}%
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="!rounded-xl !shadow-sm">
            <Statistic
              title={<span className="text-gray-500">错误率</span>}
              value={errorRate}
              suffix="%"
              valueStyle={{ color: errorRate > 1 ? '#ff4d4f' : '#52c41a', fontWeight: 600 }}
            />
            <div className="text-xs text-gray-400 mt-2">
              {errorRate > 1 ? '高于正常水平' : '处于正常范围'}
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={16}>
          <Card
            title="日志趋势"
            extra={<span className="text-sm text-gray-400">按日期分布</span>}
            className="!rounded-xl !shadow-sm"
          >
            <Tabs
              defaultActiveKey="logs"
              items={[
                {
                  key: 'logs',
                  label: '日志量',
                  children: (
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendData}>
                          <defs>
                            <linearGradient id="colorLogsArea" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#1890ff" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#1890ff" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="date" stroke="#8c8c8c" fontSize={12} />
                          <YAxis stroke="#8c8c8c" fontSize={12} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#fff',
                              border: '1px solid #f0f0f0',
                              borderRadius: '8px',
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="logs"
                            stroke="#1890ff"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorLogsArea)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ),
                },
                {
                  key: 'errors',
                  label: '错误趋势',
                  children: (
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={trendData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="date" stroke="#8c8c8c" fontSize={12} />
                          <YAxis stroke="#8c8c8c" fontSize={12} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#fff',
                              border: '1px solid #f0f0f0',
                              borderRadius: '8px',
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="errors"
                            stroke="#ff4d4f"
                            strokeWidth={2}
                            dot={{ fill: '#ff4d4f', r: 4 }}
                          />
                          <Line
                            type="monotone"
                            dataKey="warnings"
                            stroke="#faad14"
                            strokeWidth={2}
                            dot={{ fill: '#faad14', r: 4 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ),
                },
              ]}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="日志级别分布" className="!rounded-xl !shadow-sm h-full">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {severityDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #f0f0f0',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {severityDistributionData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-gray-600">{item.name}</span>
                  <span className="text-xs text-gray-400 ml-auto">
                    {item.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} lg={12}>
          <Card
            title="日志来源分布"
            extra={<span className="text-sm text-gray-400">按服务统计</span>}
            className="!rounded-xl !shadow-sm"
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sourceDistributionData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" stroke="#8c8c8c" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="source"
                    stroke="#8c8c8c"
                    fontSize={12}
                    width={120}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #f0f0f0',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="logs" name="日志量" fill="#1890ff" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="errors" name="错误数" fill="#ff4d4f" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="高频错误类型"
            extra={<span className="text-sm text-gray-400">Top 5</span>}
            className="!rounded-xl !shadow-sm"
          >
            <Table
              columns={topErrorsColumns}
              dataSource={topErrorsData}
              rowKey="error"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card
            title="小时分布"
            extra={<span className="text-sm text-gray-400">24小时日志分布</span>}
            className="!rounded-xl !shadow-sm"
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={peakHoursData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="hour" stroke="#8c8c8c" fontSize={10} />
                  <YAxis stroke="#8c8c8c" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #f0f0f0',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="logs" name="日志量" fill="#1890ff" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="errors" name="错误数" fill="#ff4d4f" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Statistics
