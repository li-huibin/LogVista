import React, { useState, useEffect } from 'react'
import { Card, Table, DatePicker, Button, Space, Popconfirm, message, Row, Col, Badge, Modal, Form, Empty, Tabs, Select, Input, Tag, Tooltip } from 'antd'
import { FileZipOutlined, DeleteOutlined, ReloadOutlined, PlusOutlined, SearchOutlined, EyeOutlined, CopyOutlined } from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { api } from '../api'
import { useMenuName } from '../hooks/useMenuName'
import { useSystemSettings } from '../hooks/useSystemSettings.jsx'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { Option } = Select

function Archive() {
  const { menuName } = useMenuName()
  const { settings } = useSystemSettings()
  const [archives, setArchives] = useState([])
  const [archiveLoading, setArchiveLoading] = useState(false)
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [form] = Form.useForm()

  const [activeTab, setActiveTab] = useState('manage')

  const [queryLoading, setQueryLoading] = useState(false)
  const [queryLogs, setQueryLogs] = useState([])
  const [queryTotal, setQueryTotal] = useState(0)
  const [queryForm] = Form.useForm()
  const [queryParams, setQueryParams] = useState({
    page: 0,
    size: 20,
  })
  const [archiveFileNames, setArchiveFileNames] = useState([])
  const navigate = useNavigate()
  const location = useLocation()

  const handleCopyTraceId = (traceId) => {
    navigator.clipboard.writeText(traceId)
    message.success('Trace ID 已复制')
  }

  const loadArchives = async () => {
    setArchiveLoading(true)
    try {
      const data = await api.archive.list()
      setArchives(data)
    } catch (error) {
      console.error('Failed to load archives:', error)
      message.error('加载归档列表失败')
    }
    setArchiveLoading(false)
  }

  const handleOpenCreateModal = () => {
    form.resetFields()
    setCreateModalVisible(true)
  }

  const handleCloseCreateModal = () => {
    setCreateModalVisible(false)
    form.resetFields()
  }

  const handleCreateArchive = async (values) => {
    if (!values.dateRange || values.dateRange.length !== 2) {
      message.warning('请选择归档日期范围')
      return
    }
    setArchiveLoading(true)
    try {
      const startDate = values.dateRange[0].format('YYYY-MM-DD')
      const endDate = values.dateRange[1].format('YYYY-MM-DD')
      await api.archive.create(startDate, endDate)
      message.success('归档创建成功')
      handleCloseCreateModal()
      await loadArchives()
    } catch (error) {
      console.error('Failed to create archive:', error)
      message.error('创建归档失败')
    }
    setArchiveLoading(false)
  }

  const handleDeleteArchive = async (id) => {
    setArchiveLoading(true)
    try {
      await api.archive.delete(id)
      message.success('归档删除成功')
      await loadArchives()
    } catch (error) {
      console.error('Failed to delete archive:', error)
      message.error('删除归档失败')
    }
    setArchiveLoading(false)
  }

  const handleQueryLogs = async (values) => {
    setQueryLoading(true)
    try {
      const params = {
        ...values,
        startTime: values.dateRange?.[0] ? values.dateRange[0].format('YYYY-MM-DD HH:mm:ss') : null,
        endTime: values.dateRange?.[1] ? values.dateRange[1].format('YYYY-MM-DD HH:mm:ss') : null,
        page: queryParams.page,
        size: queryParams.size,
      }
      delete params.dateRange

      const result = await api.archive.queryLogs(params)
      setQueryLogs(result.content || [])
      setQueryTotal(result.totalElements || 0)
    } catch (error) {
      console.error('Failed to query archived logs:', error)
      message.error('查询归档日志失败')
    }
    setQueryLoading(false)
  }

  const handleQueryFormSubmit = () => {
    const values = queryForm.getFieldsValue()
    setQueryParams({ ...queryParams, page: 0 })
    handleQueryLogs({ ...values })
  }

  const handleQueryReset = () => {
    queryForm.resetFields()
    setQueryParams({ page: 0, size: 20 })
    setQueryLogs([])
    setQueryTotal(0)
  }

  useEffect(() => {
    loadArchives()
    const searchParams = new URLSearchParams(location.search)
    const tab = searchParams.get('tab')
    const fileName = searchParams.get('fileName')
    if (tab === 'query') {
      setActiveTab('query')
      if (fileName) {
        setTimeout(() => {
          queryForm.setFieldsValue({ fileName })
          handleQueryLogs({ fileName })
        }, 100)
      }
    }
  }, [])

  useEffect(() => {
    if (activeTab === 'query' && queryLogs.length > 0) {
      const values = queryForm.getFieldsValue()
      handleQueryLogs({ ...values })
    }
  }, [queryParams.page, queryParams.size])

  useEffect(() => {
    if (activeTab === 'query' && archives.length > 0) {
      const sortedArchives = [...archives].sort((a, b) => {
        return new Date(b.archiveDate) - new Date(a.archiveDate)
      })
      setArchiveFileNames(sortedArchives)
    }
  }, [activeTab, archives])

  const handleTabChange = (key) => {
    setActiveTab(key)
    if (key === 'query') {
      const sortedArchives = [...archives].sort((a, b) => {
        return new Date(b.archiveDate) - new Date(a.archiveDate)
      })
      setArchiveFileNames(sortedArchives)
    }
  }

  const archiveColumns = [
    {
      title: '归档日期',
      dataIndex: 'archiveDate',
      render: (date) => date?.replace('T', ' ') || '-',
    },
    {
      title: '归档文件名',
      dataIndex: 'fileName',
      render: (name) => name || '-',
    },
    {
      title: '数据时间范围',
      render: (_, record) => {
        const start = record.archiveStartTime?.replace('T', ' ') || '-';
        const end = record.archiveEndTime?.replace('T', ' ') || '-';
        return `${start} - ${end}`;
      },
    },
    {
      title: '文件大小',
      dataIndex: 'fileSize',
      render: (size) => {
        if (!size) return '-';
        if (size < 1024) return `${size} B`;
        if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;
        return `${(size / (1024 * 1024)).toFixed(2)} MB`;
      },
    },
    {
      title: '记录数',
      dataIndex: 'recordCount',
      render: (count) => count || 0,
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status) => {
        const statusMap = {
          COMPLETED: <span className="text-green-500">已完成</span>,
          FAILED: <span className="text-red-500">失败</span>,
          RUNNING: <span className="text-yellow-500">进行中</span>,
        };
        return statusMap[status] || status;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      render: (time) => time?.replace('T', ' ')?.substring(0, 19) || '-',
    },
    {
      title: '操作',
      render: (_, record) => (
        <Popconfirm
          title="确定删除该归档？"
          onConfirm={() => handleDeleteArchive(record.id)}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
          >
            删除
          </Button>
        </Popconfirm>
      ),
    },
  ]

  const logColumns = [
    {
      title: '时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 220,
      render: (text) => (
        <span className="font-mono text-xs text-gray-600">
          {text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss.SSS') : '-'}
        </span>
      ),
    },
    {
      title: '级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 90,
      render: (severity) => {
        const colors = {
          ERROR: 'red',
          WARN: 'orange',
          INFO: 'blue',
          DEBUG: 'gray',
          TRACE: 'default',
        };
        return (
          <Tag color={colors[severity] || 'default'} className="font-mono text-xs font-bold">
            {severity}
          </Tag>
        );
      },
    },
    {
      title: '服务',
      dataIndex: 'service',
      key: 'service',
      width: 150,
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
      dataIndex: 'trace_id',
      key: 'trace_id',
      width: 180,
      render: (text) => (
        <div className="flex items-center gap-1">
          <span className="font-mono text-xs text-gray-500">
            {text ? text.substring(0, 16) + '...' : '-'}
          </span>
          {text && (
            <Button
              type="text"
              size="small"
              icon={<CopyOutlined />}
              onClick={() => handleCopyTraceId(text)}
            />
          )}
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
          onClick={() => navigate(`/logs/${record.id}?fileName=${queryForm.getFieldValue('fileName')}`)}
        >
          详情
        </Button>
      ),
    },
  ]

  const tabItems = [
    {
      key: 'manage',
      label: (
        <span className="flex items-center gap-2">
          <FileZipOutlined />
          归档管理
        </span>
      ),
      children: (
        <>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{menuName || '日志归档'}</h1>
              <p className="text-gray-500 text-sm mt-1">管理日志归档操作</p>
            </div>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={loadArchives} loading={archiveLoading}>
                刷新
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                loading={archiveLoading}
                onClick={handleOpenCreateModal}
              >
                创建归档
              </Button>
            </Space>
          </div>

          <Card className="!rounded-xl !shadow-sm mb-6">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Badge status="success" />
                <span className="text-sm text-gray-600">
                  {archives.filter((a) => a.status === 'COMPLETED').length} 已完成
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge status="warning" />
                <span className="text-sm text-gray-600">
                  {archives.filter((a) => a.status === 'RUNNING').length} 进行中
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge status="error" />
                <span className="text-sm text-gray-600">
                  {archives.filter((a) => a.status === 'FAILED').length} 失败
                </span>
              </div>
              <div className="ml-auto text-sm text-gray-500">
                共 {archives.length} 个归档
              </div>
            </div>
          </Card>

          <Card className="!rounded-xl !shadow-sm">
            {archives.length > 0 ? (
              <Table
                dataSource={archives}
                loading={archiveLoading}
                rowKey="id"
                columns={archiveColumns}
                pagination={{
                  showSizeChanger: true,
                  showTotal: (total, range) => `显示 ${range[0]}-${range[1]} 条，共 ${total} 条`,
                  pageSizeOptions: ['10', '20', '50', '100'],
                }}
                scroll={{ x: true }}
              />
            ) : (
              <Empty />
            )}
          </Card>
        </>
      ),
    },
    {
      key: 'query',
      label: (
        <span className="flex items-center gap-2">
          <SearchOutlined />
          归档日志查询
        </span>
      ),
      children: (
        <>
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">归档日志查询</h1>
            <p className="text-gray-500 text-sm mt-1">查询已归档的日志数据</p>
          </div>

          <Card className="!rounded-xl !shadow-sm mb-6">
            <Form
              form={queryForm}
              layout="vertical"
              onFinish={handleQueryFormSubmit}
            >
              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item
                    name="fileName"
                    label="归档文件名"
                    rules={[{ required: true, message: '请选择归档文件名' }]}
                  >
                    <Select placeholder="请选择归档文件名" showSearch filterOption={(input, option) =>
                      option.children.props.children[1].toLowerCase().includes(input.toLowerCase())
                    }>
                      {archiveFileNames.map(archive => (
                        <Option key={archive.id} value={archive.fileName}>
                          {archive.fileName}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="severity" label="日志级别">
                    <Select placeholder="请选择级别" allowClear>
                      <Option value="DEBUG">DEBUG</Option>
                      <Option value="INFO">INFO</Option>
                      <Option value="WARN">WARN</Option>
                      <Option value="ERROR">ERROR</Option>
                      <Option value="FATAL">FATAL</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="service" label="服务名称">
                    <Input placeholder="请输入服务名称" allowClear />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="source" label="日志来源">
                    <Input placeholder="请输入日志来源" allowClear />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item name="traceId" label="TraceID">
                    <Input placeholder="请输入TraceID" allowClear />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="dateRange" label="时间范围">
                    <RangePicker style={{ width: '100%' }} showTime format="YYYY-MM-DD HH:mm:ss" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="message" label="消息关键词">
                    <Input placeholder="请输入消息关键词" allowClear />
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24} style={{ textAlign: 'right' }}>
                  <Space>
                    <Button onClick={handleQueryReset}>重置</Button>
                    <Button type="primary" icon={<SearchOutlined />} htmlType="submit" loading={queryLoading}>
                      查询
                    </Button>
                  </Space>
                </Col>
              </Row>
            </Form>
          </Card>

          <Card className="!rounded-xl !shadow-sm">
            {queryLogs.length > 0 ? (
              <Table
                dataSource={queryLogs}
                loading={queryLoading}
                rowKey="id"
                columns={logColumns}
                pagination={{
                  showSizeChanger: true,
                  showTotal: (total, range) => `显示 ${range[0]}-${range[1]} 条，共 ${total} 条`,
                  pageSizeOptions: ['10', '20', '50', '100'],
                  current: queryParams.page + 1,
                  pageSize: queryParams.size,
                  total: queryTotal,
                  onChange: (page, pageSize) => {
                    setQueryParams({ page: page - 1, size: pageSize })
                  },
                }}
                scroll={{ x: true }}
              />
            ) : (
              <Empty description="请输入查询条件搜索归档日志" />
            )}
          </Card>
        </>
      ),
    },
  ]

  return (
    <div className="p-6">
      <Tabs activeKey={activeTab} onChange={handleTabChange} items={tabItems} />

      <Modal
        title="创建归档"
        open={createModalVisible}
        onCancel={handleCloseCreateModal}
        footer={[
          <Button key="back" onClick={handleCloseCreateModal}>
            取消
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={archiveLoading}
            onClick={() => form.submit()}
          >
            确认创建
          </Button>,
        ]}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateArchive}
        >
          <Form.Item
            name="dateRange"
            label="日期范围"
            rules={[
              {
                required: true,
                message: '请选择归档日期范围',
              },
            ]}
          >
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              placeholder={['开始日期', '结束日期']}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Archive