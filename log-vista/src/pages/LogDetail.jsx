import React, { useState, useEffect } from 'react'
import { Card, Descriptions, Tag, Button, Space, Table, message, Tabs, Spin, Row, Col, Empty } from 'antd'
import {
  ArrowLeftOutlined,
  CopyOutlined,
  DownloadOutlined,
  SearchOutlined,
  FilterOutlined,
  ClockCircleOutlined,
  GlobalOutlined,
  BugOutlined,
  LinkOutlined,
} from '@ant-design/icons'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { api } from '../api'
import dayjs from 'dayjs'
import { useMenuName } from '../hooks/useMenuName'

function LogDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const location = useLocation()
  const { menuName } = useMenuName()
  const [log, setLog] = useState(null)
  const [relatedLogs, setRelatedLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('detail')
  const [error, setError] = useState(null)

  const searchParams = new URLSearchParams(location.search)
  const fileName = searchParams.get('fileName')
  const isArchivedLog = !!fileName

  useEffect(() => {
    loadLogDetail()
  }, [id, fileName])

  const loadLogDetail = async () => {
    setLoading(true)
    setError(null)
    try {
      let logDetail
      if (isArchivedLog) {
        logDetail = await api.archive.getLogDetail(fileName, id)
      } else {
        logDetail = await api.logs.get(id)
      }
      setLog(logDetail)

      const traceId = logDetail.trace_id || logDetail.traceId
      if (traceId) {
        const related = await api.logs.searchByTraceId(traceId)
        setRelatedLogs(related.filter((l) => l.id !== id).slice(0, 10))
      }
    } catch (error) {
      console.error('Failed to load log detail:', error)
      setError('无法加载日志详情，请检查后端服务是否正常运行')
      setLog(null)
      setRelatedLogs([])
    }
    setLoading(false)
  }

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text)
    message.success(`${label} 已复制`)
  }

  const handleExport = () => {
    const content = JSON.stringify(log, null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `log-${id}-${dayjs().format('YYYYMMDD-HHmmss')}.json`
    a.click()
    URL.revokeObjectURL(url)
    message.success('日志已导出')
  }

  const getTraceId = (log) => log?.trace_id || log?.traceId || ''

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

  const getHttpStatusColor = (code) => {
    if (code >= 500) return '#ff4d4f'
    if (code >= 400) return '#faad14'
    if (code >= 300) return '#1890ff'
    return '#52c41a'
  }

  const formatJson = (obj) => {
    try {
      return JSON.stringify(obj, null, 2)
    } catch {
      return String(obj)
    }
  }

  const relatedLogsColumns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 100,
      render: (text) => (
        <span className="font-mono text-xs text-gray-500">
          {dayjs(text).format('HH:mm:ss.SSS')}
        </span>
      ),
    },
    {
      title: '级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 80,
      render: (severity) => (
        <Tag
          color={getSeverityColor(severity)}
          className="font-mono text-xs font-bold"
        >
          {severity}
        </Tag>
      ),
    },
    {
      title: '服务',
      dataIndex: 'service',
      key: 'service',
      width: 120,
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
      title: '操作',
      key: 'action',
      width: 60,
      render: (_, record) => (
        <Button
          type="text"
          size="small"
          onClick={() => navigate(`/logs/${record.id}`)}
        >
          详情
        </Button>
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

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center text-red-500">{error}</div>
        <div className="text-center mt-4">
          <Button onClick={() => navigate(isArchivedLog ? `/archive?tab=query&fileName=${encodeURIComponent(fileName)}` : '/logs')}>
            {isArchivedLog ? '返回归档日志查询' : '返回日志列表'}
          </Button>
        </div>
      </div>
    )
  }

  if (!log) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">未找到该日志记录</div>
        <div className="text-center mt-4">
          <Button onClick={() => navigate(isArchivedLog ? `/archive?tab=query&fileName=${encodeURIComponent(fileName)}` : '/logs')}>
            {isArchivedLog ? '返回归档日志查询' : '返回日志列表'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(isArchivedLog ? `/archive?tab=query&fileName=${encodeURIComponent(fileName)}` : '/logs')}
          >
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{menuName || '日志详情'}</h1>
            <p className="text-gray-500 text-sm mt-1">Trace ID: {getTraceId(log)}</p>
          </div>
        </div>
        <Space>
          <Button
            icon={<SearchOutlined />}
            onClick={() => navigate(`/logs?search=${getTraceId(log)}`)}
          >
            查找相似
          </Button>
          <Button icon={<CopyOutlined />} onClick={() => handleCopy(log.message, '消息')}>
            复制消息
          </Button>
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            导出
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card className="!rounded-xl !shadow-sm mb-4">
            <div className="flex items-start gap-3 mb-4">
              <Tag
                color={getSeverityColor(log.severity)}
                className="font-mono text-sm font-bold px-3 py-1 shrink-0"
              >
                {log.severity}
              </Tag>
              <div className="overflow-auto max-h-48" style={{ wordBreak: 'break-all' }}>
                <span className="text-lg text-gray-800">{log.message}</span>
              </div>
            </div>

            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              items={[
                {
                  key: 'detail',
                  label: '详细信息',
                  children: (
                    <div className="bg-gray-900 rounded-lg p-4 overflow-auto max-h-96" style={{ wordBreak: 'break-all' }}>
                      <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap m-0">
                        {formatJson(log)}
                      </pre>
                    </div>
                  ),
                },
                {
                  key: 'stack',
                  label: '堆栈信息',
                  children: (
                    <div className="bg-gray-900 rounded-lg p-4 overflow-auto max-h-96" style={{ wordBreak: 'break-all' }}>
                      <pre className="text-sm font-mono whitespace-pre-wrap m-0" style={{ color: log.severity === 'ERROR' ? '#ff4d4f' : '#909399' }}>
{`${log.severity === 'ERROR' ? 'Error: ' : ''}${log.message}`}
                      </pre>
                    </div>
                  ),
                },
              ]}
            />
          </Card>

          <Card
            title="相关日志"
            extra={
              <Button
                size="small"
                icon={<SearchOutlined />}
                onClick={() => navigate(`/logs?search=${getTraceId(log)}`)}
              >
                查看全部
              </Button>
            }
            className="!rounded-xl !shadow-sm"
          >
            {relatedLogs.length > 0 ? (
              <Table
                columns={relatedLogsColumns}
                dataSource={relatedLogs}
                rowKey="id"
                pagination={false}
                size="small"
              />
            ) : (
              <Empty />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="基本信息" className="!rounded-xl !shadow-sm mb-4">
            <Descriptions column={1} size="small">
              <Descriptions.Item label={<><ClockCircleOutlined /> 时间</>}>
                <div>
                  <div className="text-gray-800">
                    {dayjs(log.timestamp).format('YYYY-MM-DD HH:mm:ss.SSS')}
                  </div>
                  <div className="text-xs text-gray-400">
                    {dayjs(log.timestamp).fromNow()}
                  </div>
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="日志级别">
                <Tag color={getSeverityColor(log.severity)} className="font-mono">
                  {log.severity}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={<><GlobalOutlined /> 来源</>}>
                {log.source}
              </Descriptions.Item>
              <Descriptions.Item label="服务">
                {log.service}
              </Descriptions.Item>
              <Descriptions.Item label="主机">
                {log.host}
              </Descriptions.Item>
              <Descriptions.Item label={<><LinkOutlined /> Trace ID</>}>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-gray-600">{getTraceId(log)}</span>
                  <Button
                    type="text"
                    size="small"
                    icon={<CopyOutlined />}
                    onClick={() => handleCopy(getTraceId(log), 'Trace ID')}
                  />
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="Span ID">
                <span className="font-mono text-xs text-gray-600">{log.spanId}</span>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="HTTP 请求" className="!rounded-xl !shadow-sm mb-4">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="方法">
                <Tag color="blue" className="font-mono">
                  {log.method || 'GET'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="路径">
                <span className="text-sm text-gray-600 font-mono">
                  {log.path || '/api/v1/unknown'}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="状态码">
                <Tag color={getHttpStatusColor(log.statusCode)} className="font-mono">
                  {log.statusCode || 200}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="响应时间">
                <span className="text-sm text-gray-600">
                  {log.duration || 0} ms
                </span>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="客户端信息" className="!rounded-xl !shadow-sm mb-4">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="IP 地址">
                <span className="text-sm text-gray-600 font-mono">
                  {log.ip || '192.168.1.100'}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="User Agent">
                <span className="text-xs text-gray-500 break-all">
                  {log.userAgent || 'Mozilla/5.0'}
                </span>
              </Descriptions.Item>
              {log.userId && (
                <Descriptions.Item label="用户 ID">
                  <span className="text-sm text-gray-600">{log.userId}</span>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Card title="快速操作" className="!rounded-xl !shadow-sm">
            <Space direction="vertical" className="w-full">
              <Button
                block
                icon={<SearchOutlined />}
                onClick={() => navigate(`/logs?search=${getTraceId(log)}`)}
              >
                查找相同 Trace ID
              </Button>
              <Button
                block
                icon={<FilterOutlined />}
                onClick={() => navigate(`/logs?source=${log.source}&severity=${log.severity}`)}
              >
                查找相同来源和级别
              </Button>
              <Button
                block
                icon={<BugOutlined />}
                onClick={() => navigate('/alerts')}
              >
                创建告警规则
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default LogDetail
