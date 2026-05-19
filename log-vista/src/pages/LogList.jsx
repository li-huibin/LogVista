import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Card,
  Table,
  Tag,
  Input,
  Select,
  DatePicker,
  Button,
  Space,
  Dropdown,
  Modal,
  message,
  Tooltip,
  Row,
  Col,
  Spin,
  Alert,
  Empty,
} from 'antd'
import {
  SearchOutlined,
  DownloadOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
  SyncOutlined,
  CopyOutlined,
  WifiOutlined,
  DisconnectOutlined,
} from '@ant-design/icons'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import dayjs from 'dayjs'
import { useSystemSettings } from '../hooks/useSystemSettings.jsx'
import { useMenuName } from '../hooks/useMenuName'

const { RangePicker } = DatePicker

const severities = ['ERROR', 'WARN', 'INFO', 'DEBUG', 'TRACE']

const POLLING_INTERVAL = 8000
const MAX_RETRIES = 3
const RETRY_BASE_DELAY = 1000

const refreshIntervals = [
  { value: 1, label: '1秒' },
  { value: 3, label: '3秒' },
  { value: 5, label: '5秒' },
  { value: 60, label: '1分钟' },
  { value: 300, label: '5分钟' },
  { value: 900, label: '15分钟' },
]

function LogList() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { settings } = useSystemSettings()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [realtimeLoading, setRealtimeLoading] = useState(false)
  const [selectedRows, setSelectedRows] = useState([])
  const [searchValue, setSearchValue] = useState(searchParams.get('search') || '')
  const [severityFilter, setSeverityFilter] = useState(searchParams.get('severity') || null)
  const { menuName } = useMenuName()
  const [sourceFilter, setSourceFilter] = useState(null)
  const [sources, setSources] = useState([])
  const [timeRange, setTimeRange] = useState(null)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(settings.itemsPerPage || 10)
  const [total, setTotal] = useState(0)
  const [isRealTime, setIsRealTime] = useState(false)
  const [error, setError] = useState(null)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [lastUpdateTime, setLastUpdateTime] = useState(null)
  const [queryLoading, setQueryLoading] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState(5)
  const [viewMode, setViewMode] = useState('table')
  const [consolePage, setConsolePage] = useState(0)
  const [consoleLogs, setConsoleLogs] = useState([])
  const [consoleLoading, setConsoleLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  const pollingTimerRef = useRef(null)
  const consoleRef = useRef(null)
  const retryCountRef = useRef(0)
  const isFetchingRef = useRef(false)
  const lastFetchTimeRef = useRef(null)
  const previousLogsRef = useRef([])

  useEffect(() => {
    const today = dayjs().startOf('day')
    const startOfDay = today.toDate()
    const endOfDay = today.endOf('day').toDate()
    setTimeRange([dayjs(startOfDay), dayjs(endOfDay)])

    loadSources()
  }, [])

  useEffect(() => {
    if (viewMode === 'console') {
      loadConsoleLogs(true)
    }
  }, [viewMode])

  useEffect(() => {
    const handleScroll = (e) => {
      if (viewMode !== 'console' || consoleLoading || !hasMore) return
      
      const target = e.target
      if (target.scrollHeight - target.scrollTop - target.clientHeight < 100) {
        loadConsoleLogs(false)
      }
    }

    const consoleEl = consoleRef.current
    if (consoleEl) {
      consoleEl.addEventListener('scroll', handleScroll)
      return () => consoleEl.removeEventListener('scroll', handleScroll)
    }
  }, [viewMode, consoleLoading, hasMore])

  const loadSources = async () => {
    try {
      const data = await api.logSources.list()
      const sourceNames = [...new Set(data.map(item => item.name).filter(Boolean))]
      setSources(sourceNames)
    } catch (error) {
      console.error('Failed to load sources:', error)
    }
  }

  const loadConsoleLogs = async (reset = false) => {
    if (consoleLoading) return
    
    setConsoleLoading(true)
    try {
      const currentPage = reset ? 0 : consolePage
      let effectiveStartTime = timeRange?.[0]?.format('YYYY-MM-DD HH:mm:ss')
      let effectiveEndTime = timeRange?.[1]?.format('YYYY-MM-DD HH:mm:ss')

      if (!effectiveStartTime || !effectiveEndTime) {
        const today = dayjs().startOf('day')
        effectiveStartTime = today.format('YYYY-MM-DD HH:mm:ss')
        effectiveEndTime = today.endOf('day').format('YYYY-MM-DD HH:mm:ss')
      }

      const params = {
        page: currentPage,
        size: 50,
        search: searchValue || '',
        severity: severityFilter || '',
        service: sourceFilter || '',
        startTime: effectiveStartTime,
        endTime: effectiveEndTime,
        sort: 'timestamp,desc',
      }

      const result = await api.logs.list(params)
      const newLogs = result.content || result || []
      
      if (reset) {
        setConsoleLogs(newLogs)
        setConsolePage(1)
        setHasMore(newLogs.length >= 50)
      } else {
        setConsoleLogs(prev => [...prev, ...newLogs])
        setConsolePage(prev => prev + 1)
        setHasMore(newLogs.length >= 50)
      }
    } catch (error) {
      console.error('Failed to load console logs:', error)
    } finally {
      setConsoleLoading(false)
    }
  }

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      message.success('网络已恢复，正在重新连接...')
      if (isRealTime) {
        retryCountRef.current = 0
        startPolling()
      }
    }

    const handleOffline = () => {
      setIsOnline(false)
      setError('网络已断开，请检查您的网络连接')
      stopPolling()
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [isRealTime])

  useEffect(() => {
    if (timeRange && timeRange[0] && timeRange[1]) {
      if (isRealTime) {
        stopPolling()
        retryCountRef.current = 0
        startPolling()
      }
    }
  }, [timeRange])

  useEffect(() => {
    loadLogs()
  }, [page, pageSize])

  const stopPolling = useCallback(() => {
    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current)
      pollingTimerRef.current = null
    }
  }, [])

  const startPolling = useCallback(() => {
    if (pollingTimerRef.current) {
      return
    }

    const intervalMs = refreshInterval * 1000

    pollingTimerRef.current = setInterval(() => {
      fetchRealtimeLogs(true)
    }, intervalMs)

    fetchRealtimeLogs(true)
  }, [refreshInterval])

  useEffect(() => {
    if (isRealTime && isOnline) {
      retryCountRef.current = 0
      startPolling()
    } else {
      stopPolling()
    }

    return () => {
      stopPolling()
    }
  }, [isRealTime, isOnline, refreshInterval])

  const fetchWithRetry = async (fetchFn, retries = MAX_RETRIES) => {
    let lastError = null

    for (let i = 0; i <= retries; i++) {
      try {
        return await fetchFn()
      } catch (error) {
        lastError = error
        if (i < retries) {
          const delay = RETRY_BASE_DELAY * Math.pow(2, i)
          await new Promise(resolve => setTimeout(resolve, delay))
        }
      }
    }

    throw lastError
  }

  const fetchRealtimeLogs = async (isPolling = false) => {
    if (isFetchingRef.current) return
    if (!isOnline) return

    isFetchingRef.current = true

    if (isPolling) {
      setRealtimeLoading(true)
    }

    try {
      const effectiveStartTime = timeRange?.[0]?.format('YYYY-MM-DD HH:mm:ss')
      const effectiveEndTime = timeRange?.[1]?.format('YYYY-MM-DD HH:mm:ss')

      if (!effectiveStartTime || !effectiveEndTime) {
        isFetchingRef.current = false
        if (isPolling) setRealtimeLoading(false)
        return
      }

      const params = {
        page: 0,
        size: viewMode === 'console' ? 100 : 100,
        search: searchValue || '',
        severity: severityFilter || '',
        service: sourceFilter || '',
        startTime: effectiveStartTime,
        endTime: effectiveEndTime,
      }

      const result = await fetchWithRetry(() => api.logs.list(params))
      const newLogs = result.content || result || []

      if (viewMode === 'console') {
        if (lastFetchTimeRef.current) {
          const existingIds = new Set(consoleLogs.map(log => log.id))
          const uniqueNewLogs = newLogs.filter(log => !existingIds.has(log.id))
          
          if (uniqueNewLogs.length > 0) {
            setConsoleLogs(prev => [...uniqueNewLogs, ...prev].slice(0, 500))
            setHasMore(true)
          }
        } else {
          setConsoleLogs(newLogs.slice(0, 100))
          setConsolePage(1)
          setHasMore(newLogs.length >= 100)
        }
      } else {
        if (lastFetchTimeRef.current) {
          const existingIds = new Set(previousLogsRef.current.map(log => log.id))
          const uniqueNewLogs = newLogs.filter(log => !existingIds.has(log.id))

          if (uniqueNewLogs.length > 0) {
            previousLogsRef.current = [...uniqueNewLogs, ...previousLogsRef.current].slice(0, 500)
            setLogs(prevLogs => {
              const mergedLogs = [...uniqueNewLogs, ...prevLogs]
              return mergedLogs.slice(0, pageSize)
            })
            setTotal(result.totalElements || result.length || mergedLogs.length)
            message.success(`新增 ${uniqueNewLogs.length} 条日志`)
          }
        } else {
          previousLogsRef.current = newLogs
          setLogs(newLogs.slice(0, pageSize))
          setTotal(result.totalElements || result.length || newLogs.length)
        }
      }

      lastFetchTimeRef.current = new Date()
      setLastUpdateTime(dayjs().format('HH:mm:ss'))
      setError(null)
      retryCountRef.current = 0

      setTimeout(() => {
        if (viewMode === 'console' && consoleRef.current) {
          consoleRef.current.scrollTop = consoleRef.current.scrollHeight
        }
      }, 50)
    } catch (error) {
      console.error('Failed to fetch realtime logs:', error)
      retryCountRef.current++

      if (retryCountRef.current >= MAX_RETRIES) {
        setError(`实时数据获取失败，已重试${MAX_RETRIES}次`)
      }
    } finally {
      isFetchingRef.current = false
      if (isPolling) {
        setRealtimeLoading(false)
      }
    }
  }

  const loadLogs = async () => {
    setLoading(true)
    setError(null)
    try {
      let effectiveStartTime = timeRange?.[0]?.format('YYYY-MM-DD HH:mm:ss')
      let effectiveEndTime = timeRange?.[1]?.format('YYYY-MM-DD HH:mm:ss')

      if (!effectiveStartTime || !effectiveEndTime) {
        const today = dayjs().startOf('day')
        effectiveStartTime = today.format('YYYY-MM-DD HH:mm:ss')
        effectiveEndTime = today.endOf('day').format('YYYY-MM-DD HH:mm:ss')
      }

      const params = {
        page: page || 0,
        size: pageSize || 20,
        search: searchValue || '',
        severity: severityFilter || '',
        service: sourceFilter || '',
        startTime: effectiveStartTime,
        endTime: effectiveEndTime,
      }

      const result = await fetchWithRetry(() => api.logs.list(params))
      previousLogsRef.current = result.content || result || []
      lastFetchTimeRef.current = new Date()
      setLogs(previousLogsRef.current.slice(0, pageSize))
      setTotal(result.totalElements || result.length || previousLogsRef.current.length)
      setLastUpdateTime(dayjs().format('HH:mm:ss'))
    } catch (error) {
      console.error('Failed to load logs:', error)
      setError('无法加载日志数据，请检查后端服务是否正常运行')
      setLogs([])
      setTotal(0)
    }
    setLoading(false)
  }

  const addNewLog = async () => {
    const severityOptions = ['ERROR', 'WARN', 'INFO', 'DEBUG']
    const sourceOptions = ['api-gateway', 'auth-service', 'user-service', 'order-service']

    const newLogData = {
      traceId: `trace-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      spanId: `span-${Math.random().toString(36).substr(2, 6)}`,
      severity: severityOptions[Math.floor(Math.random() * severityOptions.length)],
      source: sourceOptions[Math.floor(Math.random() * sourceOptions.length)],
      service: sourceOptions[Math.floor(Math.random() * sourceOptions.length)],
      host: 'localhost',
      message: `Auto-generated log message at ${dayjs().format('HH:mm:ss')}`,
      method: ['GET', 'POST', 'PUT', 'DELETE'][Math.floor(Math.random() * 4)],
      path: `/api/${['users', 'logs', 'orders', 'payments'][Math.floor(Math.random() * 4)]}`,
      ip: '127.0.0.1',
    }

    try {
      await api.logs.create(newLogData)
      loadLogs()
    } catch (error) {
      console.error('Failed to add new log:', error)
      setLogs((prev) => [newLogData, ...prev.slice(0, pageSize - 1)])
    }
  }

  const formatTimestamp = (timestamp) => {
    return dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss.SSS')
  }

  const getSeverityColor = (severity) => {
    const colors = {
      ERROR: 'red',
      WARN: 'orange',
      INFO: 'blue',
      DEBUG: 'gray',
      TRACE: 'default',
    }
    return colors[severity] || 'default'
  }

  const handleExport = (format) => {
    const dataToExport = selectedRows.length > 0 ? selectedRows : logs
    let content, filename, type

    if (format === 'json') {
      content = JSON.stringify(dataToExport, null, 2)
      filename = `logs-${dayjs().format('YYYYMMDD-HHmmss')}.json`
      type = 'application/json'
    } else if (format === 'csv') {
      const headers = 'Timestamp,Severity,Source,Message,TraceId\n'
      const rows = dataToExport
        .map(
          (log) =>
            `"${log.timestamp}","${log.severity}","${log.source || ''}","${log.message || ''}","${log.traceId || ''}"`
        )
        .join('\n')
      content = headers + rows
      filename = `logs-${dayjs().format('YYYYMMDD-HHmmss')}.csv`
      type = 'text/csv'
    } else {
      content = dataToExport.map((log) => `[${log.timestamp}] ${log.severity}: ${log.message}`).join('\n')
      filename = `logs-${dayjs().format('YYYYMMDD-HHmmss')}.txt`
      type = 'text/plain'
    }

    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
    message.success(`已导出 ${dataToExport.length} 条日志`)
  }

  const handleDelete = async () => {
    if (selectedRows.length === 0) {
      message.warning('请先选择要删除的日志')
      return
    }
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除选中的 ${selectedRows.length} 条日志吗？此操作不可恢复。`,
      okText: '确认',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          for (const row of selectedRows) {
            await api.logs.delete(row.id)
          }
          message.success('删除成功')
        } catch (error) {
          console.error('Failed to delete logs:', error)
          message.error('删除失败')
        }
        setSelectedRows([])
        loadLogs()
      },
    })
  }

  const handleCopyTraceId = (traceId) => {
    navigator.clipboard.writeText(traceId)
    message.success('Trace ID 已复制')
  }

  const exportMenuItems = [
    { key: 'json', label: '导出为 JSON' },
    { key: 'csv', label: '导出为 CSV' },
    { key: 'txt', label: '导出为 TXT' },
  ]

  const columns = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 220,
      sorter: (a, b) => new Date(a.timestamp) - new Date(b.timestamp),
      render: (text) => (
        <span className="font-mono text-xs text-gray-600">
          {dayjs(text).format('YYYY-MM-DD HH:mm:ss.SSS')}
        </span>
      ),
    },
    {
      title: '级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 90,
      sorter: (a, b) => a.severity.localeCompare(b.severity),
      render: (severity) => (
        <Tag color={getSeverityColor(severity)} className="font-mono text-xs font-bold">
          {severity}
        </Tag>
      ),
    },
    {
      title: '服务',
      dataIndex: 'service',
      key: 'service',
      width: 150,
      sorter: (a, b) => a.service.localeCompare(b.service),
      filters: sources.map((s) => ({ text: s, value: s })),
      onFilter: (value, record) => record.service === value,
      render: (text) => <span className="text-sm text-gray-600">{text}</span>,
    },
    {
      title: 'IP地址',
      dataIndex: 'ip',
      key: 'ip',
      width: 130,
      render: (text) => <span className="text-sm text-gray-500 font-mono">{text}</span>,
    },
    {
      title: '主机',
      dataIndex: 'host',
      key: 'host',
      width: 100,
      render: (text) => <span className="text-sm text-gray-500">{text}</span>,
    },
    {
      title: 'Trace ID',
      dataIndex: 'traceId',
      key: 'traceId',
      width: 160,
      render: (text) => (
        <div className="flex items-center gap-1">
          <span className="font-mono text-xs text-gray-500">{text?.substring(0, 16)}...</span>
          <Button
            type="text"
            size="small"
            icon={<CopyOutlined />}
            onClick={() => handleCopyTraceId(text)}
          />
        </div>
      ),
    },
    {
      title: '消息',
      dataIndex: 'message',
      key: 'message',
      ellipsis: { showTitle: false },
      render: (text, record) => (
        <Tooltip title={text}>
          <span className={`text-sm ${record.severity === 'ERROR' ? 'text-red-600' : 'text-gray-800'}`}>
            {text && text.length > 80 ? text.substring(0, 80) + '...' : text}
          </span>
        </Tooltip>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="text"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/logs/${record.id}`)}
        >
          详情
        </Button>
      ),
    },
  ]

  const rowSelection = {
    selectedRowKeys: selectedRows.map((r) => r.id),
    onChange: (keys, rows) => setSelectedRows(rows),
  }

  const handleSearch = () => {
    setPage(0)
    loadLogs()
  }

  const handleQuery = async () => {
    setQueryLoading(true)
    setError(null)
    try {
      let effectiveStartTime = timeRange?.[0]?.format('YYYY-MM-DD HH:mm:ss')
      let effectiveEndTime = timeRange?.[1]?.format('YYYY-MM-DD HH:mm:ss')

      if (!effectiveStartTime || !effectiveEndTime) {
        const today = dayjs()
        effectiveStartTime = today.startOf('day').format('YYYY-MM-DD HH:mm:ss')
        effectiveEndTime = today.endOf('day').format('YYYY-MM-DD HH:mm:ss')
        
        const startOfDay = today.startOf('day').toDate()
        const endOfDay = today.endOf('day').toDate()
        setTimeRange([dayjs(startOfDay), dayjs(endOfDay)])
      }

      const params = {
        page: 0,
        size: viewMode === 'console' ? 50 : pageSize,
        search: searchValue || '',
        severity: severityFilter || '',
        service: sourceFilter || '',
        startTime: effectiveStartTime,
        endTime: effectiveEndTime,
      }

      console.log("日期选择框：", params)
      const result = await api.logs.list(params)
      const newLogs = result.content || result || []
      previousLogsRef.current = newLogs
      setLogs(newLogs.slice(0, pageSize))
      setTotal(result.totalElements || result.length || newLogs.length)
      setLastUpdateTime(dayjs().format('HH:mm:ss'))
      setPage(0)
      
      if (viewMode === 'console') {
        setConsoleLogs(newLogs.slice(0, 50))
        setConsolePage(1)
        setHasMore(newLogs.length >= 50)
      }
      
      message.success(`查询成功，共获取 ${newLogs.length} 条日志`)
    } catch (error) {
      console.error('Failed to query logs:', error)
      setError('查询失败，请检查后端服务是否正常运行')
      message.error('查询失败')
    } finally {
      setQueryLoading(false)
    }
  }

  const handleResetFilters = () => {
    setSearchValue('')
    setSeverityFilter(null)
    setSourceFilter(null)
    const today = dayjs().startOf('day')
    const startOfDay = today.toDate()
    const endOfDay = today.endOf('day').toDate()
    setTimeRange([dayjs(startOfDay), dayjs(endOfDay)])
    setPage(0)
    setConsolePage(0)
    setConsoleLogs([])
    setHasMore(true)
    loadLogs()
    if (viewMode === 'console') {
      loadConsoleLogs(true)
    }
  }

  const handleLast5Minutes = async () => {
    setQueryLoading(true)
    try {
      const endTime = dayjs()
      const startTime = dayjs().subtract(5, 'minute')
      setTimeRange([startTime, endTime])

      const params = {
        page: 0,
        size: 200,
        search: '',
        severity: '',
        service: '',
        startTime: startTime.format('YYYY-MM-DD HH:mm:ss'),
        endTime: endTime.format('YYYY-MM-DD HH:mm:ss'),
      }

      const result = await api.logs.list(params)
      const newLogs = result.content || result || []
      setConsoleLogs(newLogs)
      setConsolePage(1)
      setHasMore(newLogs.length >= 200)
      setLastUpdateTime(dayjs().format('HH:mm:ss'))
      message.success(`获取最近5分钟数据成功，共 ${newLogs.length} 条`)
    } catch (error) {
      console.error('Failed to fetch last 5 minutes logs:', error)
      message.error('获取失败')
    } finally {
      setQueryLoading(false)
    }
  }

  const handleLatestData = async () => {
    setQueryLoading(true)
    try {
      let effectiveStartTime = timeRange?.[0]?.format('YYYY-MM-DD HH:mm:ss')
      let effectiveEndTime = timeRange?.[1]?.format('YYYY-MM-DD HH:mm:ss')

      if (!effectiveStartTime || !effectiveEndTime) {
        const today = dayjs()
        effectiveStartTime = today.startOf('day').format('YYYY-MM-DD HH:mm:ss')
        effectiveEndTime = today.endOf('day').format('YYYY-MM-DD HH:mm:ss')
      }

      const params = {
        page: 0,
        size: 50,
        search: searchValue || '',
        severity: severityFilter || '',
        service: sourceFilter || '',
        startTime: effectiveStartTime,
        endTime: effectiveEndTime,
      }

      const result = await api.logs.list(params)
      const totalElements = result.totalElements || result.length || 0
      const lastPage = Math.max(0, Math.floor(totalElements / 50))

      const lastPageParams = {
        ...params,
        page: lastPage,
      }

      const lastPageResult = await api.logs.list(lastPageParams)
      const lastPageLogs = lastPageResult.content || lastPageResult || []
      
      setConsoleLogs(lastPageLogs)
      setConsolePage(lastPage + 1)
      setHasMore(false)
      setLastUpdateTime(dayjs().format('HH:mm:ss'))
      message.success(`已跳转到最新数据页面`)
    } catch (error) {
      console.error('Failed to fetch latest data:', error)
      message.error('获取失败')
    } finally {
      setQueryLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div className="p-6">
      {!isOnline && (
        <Alert
          message="网络已断开"
          description="网络连接已断开，请检查您的网络设置。恢复网络后将自动重新连接。"
          type="error"
          showIcon
          icon={<DisconnectOutlined />}
          className="mb-4"
        />
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2">
            <SearchOutlined className="text-red-500" />
            <span className="text-red-600">{error}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-800">{menuName || '日志列表'}</h1>
            {isOnline ? (
              <WifiOutlined className="text-green-500" />
            ) : (
              <DisconnectOutlined className="text-red-500" />
            )}
          </div>
          <p className="text-gray-500 text-sm mt-1">
            共 {total.toLocaleString()} 条日志
            {selectedRows.length > 0 && `，已选择 ${selectedRows.length} 条`}
            {lastUpdateTime && `，最后更新: ${lastUpdateTime}`}
            {realtimeLoading && <Spin size="small" className="ml-2" />}
          </p>
        </div>
        <Space>
          <Select
            value={refreshInterval}
            onChange={(value) => setRefreshInterval(value)}
            style={{ width: 120 }}
            disabled={isRealTime}
            placeholder="刷新时间"
          >
            {refreshIntervals.map((option) => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
          <Button
            icon={<SyncOutlined spin={isRealTime} />}
            type={isRealTime ? 'primary' : 'default'}
            onClick={() => setIsRealTime(!isRealTime)}
            disabled={!isOnline}
          >
            {isRealTime ? '实时监控中' : '开启实时'}
          </Button>
          <Button icon={<ReloadOutlined />} onClick={loadLogs} disabled={!isOnline}>
            刷新
          </Button>
          <Button.Group>
            <Button
              type={viewMode === 'table' ? 'primary' : 'default'}
              onClick={() => setViewMode('table')}
            >
              表格视图
            </Button>
            <Button
              type={viewMode === 'console' ? 'primary' : 'default'}
              onClick={() => {
                setViewMode('console')
                setTimeout(() => {
                  if (consoleRef.current) {
                    consoleRef.current.scrollTop = consoleRef.current.scrollHeight
                  }
                }, 100)
              }}
            >
              控制台视图
            </Button>
          </Button.Group>
        </Space>
      </div>

      <Card className="!rounded-xl !shadow-sm mb-4">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} lg={8}>
            <Input
              placeholder="搜索日志内容、来源、Trace ID..."
              prefix={<SearchOutlined className="text-gray-400" />}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onPressEnter={handleQuery}
              allowClear
              className="!rounded-lg"
            />
          </Col>
          <Col xs={12} lg={4}>
            <Select
              placeholder="日志级别"
              value={severityFilter}
              onChange={(value) => {
                setSeverityFilter(value)
                setPage(0)
              }}
              allowClear
              className="!w-full"
            >
              {severities.map((s) => (
                <Select.Option key={s} value={s}>
                  <Tag color={getSeverityColor(s)} className="font-mono text-xs">
                    {s}
                  </Tag>
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={12} lg={5}>
            <Select
              showSearch
              mode="combobox"
              placeholder="服务"
              value={sourceFilter}
              onChange={(value) => {
                setSourceFilter(value)
                setPage(0)
              }}
              onSearch={(value) => {
                if (value) {
                  setSourceFilter(value)
                }
              }}
              allowClear
              className="!w-full"
              optionFilterProp="children"
              filterOption={(input, option) =>
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
            >
              {sources.map((s) => (
                <Select.Option key={s} value={s}>
                  {s}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} lg={7}>
            <RangePicker
              showTime
              value={timeRange}
              onChange={(dates) => {
                setTimeRange(dates)
                setPage(0)
              }}
              className="!w-full"
              placeholder={['开始时间', '结束时间']}
            />
          </Col>
        </Row>

        <div className="mt-4 flex justify-end gap-2">
          <Button onClick={handleResetFilters}>重置</Button>
          {viewMode === 'console' && (
            <>
              <Button type="default" onClick={handleLast5Minutes} loading={queryLoading} disabled={!isOnline}>
                最近5分钟数据
              </Button>
              <Button type="default" onClick={handleLatestData} loading={queryLoading} disabled={!isOnline}>
                最新数据
              </Button>
            </>
          )}
          <Button type="primary" onClick={handleQuery} loading={queryLoading} disabled={!isOnline}>
            查询
          </Button>
        </div>

        {selectedRows.length > 0 && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg flex items-center justify-between">
            <span className="text-sm text-gray-600">已选择 {selectedRows.length} 条日志</span>
            <Space>
              <Dropdown menu={{ items: exportMenuItems }} onClick={handleExport}>
                <Button icon={<DownloadOutlined />}>导出</Button>
              </Dropdown>
              <Button icon={<DeleteOutlined />} danger onClick={handleDelete}>
                删除
              </Button>
              <Button onClick={() => setSelectedRows([])}>取消选择</Button>
            </Space>
          </div>
        )}
      </Card>

      <Card className="!rounded-xl !shadow-sm">
        {logs.length > 0 ? (
          viewMode === 'table' ? (
            <Table
              columns={columns}
              dataSource={logs}
              rowKey="id"
              rowSelection={rowSelection}
              pagination={{
                current: page + 1,
                pageSize: pageSize,
                total: total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `显示 ${range[0]}-${range[1]} 条，共 ${total} 条`,
                pageSizeOptions: ['20', '50', '100', '500'],
                onChange: (p, ps) => {
                  setPage(p - 1)
                  setPageSize(ps)
                },
              }}
              scroll={{ x: 1200 }}
              size="middle"
              className="log-table"
            />
          ) : (
            <div
              ref={consoleRef}
              className="bg-gray-900 rounded-lg p-4 font-mono text-sm h-[700px] overflow-y-auto overflow-x-auto"
              style={{ fontFamily: 'Consolas, Monaco, "Courier New", monospace', minWidth: '100%' }}
            >
              {consoleLogs.map((log, index) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 py-1 hover:bg-gray-800 px-2 rounded transition-colors cursor-pointer group"
                  onClick={() => navigate(`/logs/${log.id}`)}
                >
                  <span className="text-gray-500 select-none w-8 text-right shrink-0">
                    {index + 1}
                  </span>
                  <span className="text-gray-400 shrink-0">
                    {dayjs(log.timestamp).format('HH:mm:ss.SSS')}
                  </span>
                  <span
                    className={`shrink-0 px-1.5 py-0.5 rounded text-xs font-bold ${
                      log.severity === 'ERROR'
                        ? 'bg-red-900 text-red-300'
                        : log.severity === 'WARN'
                        ? 'bg-orange-900 text-orange-300'
                        : log.severity === 'INFO'
                        ? 'bg-blue-900 text-blue-300'
                        : log.severity === 'DEBUG'
                        ? 'bg-gray-700 text-gray-300'
                        : 'bg-gray-600 text-gray-300'
                    }`}
                  >
                    {log.severity}
                  </span>
                  <span className="text-gray-500 shrink-0">[{log.service || log.source || 'unknown'}]</span>
                  {log.ip && (
                    <span className="text-cyan-400 shrink-0 font-mono text-xs">{log.ip}</span>
                  )}
                  <span
                    className={`flex-1 ${
                      log.severity === 'ERROR' ? 'text-red-300' : 'text-gray-200'
                    }`}
                  >
                    {log.message}
                  </span>
                  {log.traceId && (
                    <span className="text-purple-400 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      {log.traceId.substring(0, 12)}...
                    </span>
                  )}
                </div>
              ))}
              {consoleLoading && (
                <div className="flex justify-center items-center py-2 text-gray-500">
                  <Spin size="small" />
                  <span className="ml-2">加载中...</span>
                </div>
              )}
              {!hasMore && consoleLogs.length > 0 && (
                <div className="text-center text-gray-500 py-2 text-sm">
                  已加载全部日志
                </div>
              )}
            </div>
          )
        ) : (
          <Empty />
        )}
      </Card>
    </div>
  )
}

export default LogList
