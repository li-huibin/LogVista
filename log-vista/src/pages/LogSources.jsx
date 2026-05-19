import React, { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Badge,
  Popconfirm,
  Spin,
  Empty,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  DatabaseOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../api'
import { useSystemSettings } from '../hooks/useSystemSettings.jsx'
import { useMenuName } from '../hooks/useMenuName'

function LogSources() {
  const { settings } = useSystemSettings()
  const { menuName } = useMenuName()
  const [sources, setSources] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingSource, setEditingSource] = useState(null)
  const [error, setError] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.logSources.list()
      setSources(result)
    } catch (error) {
      console.error('Failed to load log sources:', error)
      setError('无法加载日志源数据，请检查后端服务是否正常运行')
      setSources([])
    }
    setLoading(false)
  }

  const handleAddSource = () => {
    setEditingSource(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEditSource = (record) => {
    setEditingSource(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDeleteSource = async (id) => {
    try {
      await api.logSources.delete(id)
      setSources((prev) => prev.filter((s) => s.id !== id))
      message.success('日志源已删除')
    } catch (error) {
      console.error('Failed to delete log source:', error)
      message.error('删除失败')
    }
  }

  const handleToggleSource = async (id, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' || currentStatus === 'active' ? 'INACTIVE' : 'ACTIVE'
    try {
      await api.logSources.updateStatus(id, newStatus)
      setSources((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
      )
      message.success('日志源状态已更新')
    } catch (error) {
      console.error('Failed to update log source status:', error)
      message.error('更新失败')
    }
  }

  const handleSubmitSource = async () => {
    form.validateFields().then(async (values) => {
      try {
        if (editingSource) {
          await api.logSources.update(editingSource.id, values)
          setSources((prev) =>
            prev.map((s) => (s.id === editingSource.id ? { ...s, ...values } : s))
          )
          message.success('日志源已更新')
        } else {
          await api.logSources.create(values)
          message.success('日志源已创建')
        }
        setModalVisible(false)
        form.resetFields()
        loadData()
      } catch (error) {
        console.error('Failed to save log source:', error)
        message.error('保存失败')
      }
    })
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      ACTIVE: <Badge status="success" text="运行中" />,
      INACTIVE: <Badge status="default" text="已停止" />,
      WARNING: <Badge status="warning" text="异常" />,
      ERROR: <Badge status="error" text="错误" />,
      active: <Badge status="success" text="运行中" />,
      inactive: <Badge status="default" text="已停止" />,
      warning: <Badge status="warning" text="异常" />,
      error: <Badge status="error" text="错误" />,
    }
    return statusMap[status] || status
  }

  const getTypeTag = (type) => {
    const typeColors = {
      file: 'blue',
      syslog: 'green',
      api: 'purple',
      kubernetes: 'cyan',
      database: 'orange',
    }
    return <Tag color={typeColors[type] || 'default'}>{type}</Tag>
  }

  const columns = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div className="flex items-center gap-2">
          <DatabaseOutlined className="text-gray-400" />
          <span className="font-medium text-gray-800">{text}</span>
        </div>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type) => getTypeTag(type),
    },
    {
      title: '主机',
      dataIndex: 'host',
      key: 'host',
      width: 150,
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: '端口',
      dataIndex: 'port',
      key: 'port',
      width: 80,
      render: (text) => <span className="text-sm">{text || '-'}</span>,
    },
    {
      title: '路径/地址',
      dataIndex: 'path',
      key: 'path',
      ellipsis: true,
      render: (text) => (
        <code className="text-xs bg-gray-100 px-2 py-1 rounded">{text}</code>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => getStatusBadge(status),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (text) => <span className="text-sm text-gray-500">{text || '-'}</span>,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (text) => (
        <span className="text-sm text-gray-500">
          {text ? dayjs(text).format('YYYY-MM-DD HH:mm') : '-'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={record.status === 'ACTIVE' || record.status === 'active' ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
            onClick={() => handleToggleSource(record.id, record.status)}
          />
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditSource(record)}
          />
          <Popconfirm
            title="确定要删除此日志源吗？"
            onConfirm={() => handleDeleteSource(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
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
            <DatabaseOutlined className="text-red-500" />
            <span className="text-red-600">{error}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{menuName || '日志源'}</h1>
          <p className="text-gray-500 text-sm mt-1">
            管理日志数据接入来源
          </p>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadData}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddSource}
          >
            添加日志源
          </Button>
        </Space>
      </div>

      <Card className="!rounded-xl !shadow-sm mb-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Badge status="success" />
            <span className="text-sm text-gray-600">
              {sources.filter((s) => s.status === 'ACTIVE' || s.status === 'active').length} 运行中
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge status="warning" />
            <span className="text-sm text-gray-600">
              {sources.filter((s) => s.status === 'WARNING' || s.status === 'warning').length} 异常
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge status="default" />
            <span className="text-sm text-gray-600">
              {sources.filter((s) => s.status === 'INACTIVE' || s.status === 'inactive').length} 已停止
            </span>
          </div>
          <div className="ml-auto text-sm text-gray-500">
            共 {sources.length} 个日志源
          </div>
        </div>
      </Card>

      <Card className="!rounded-xl !shadow-sm">
        {sources.length > 0 ? (
          <Table
            columns={columns}
            dataSource={sources}
            rowKey="id"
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

      <Modal
        title={editingSource ? '编辑日志源' : '添加日志源'}
        open={modalVisible}
        onOk={handleSubmitSource}
        onCancel={() => setModalVisible(false)}
        okText={editingSource ? '保存' : '添加'}
        cancelText="取消"
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          className="mt-4"
        >
          <Form.Item
            name="name"
            label="名称"
            rules={[{ required: true, message: '请输入日志源名称' }]}
          >
            <Input placeholder="例如：API Gateway 日志" />
          </Form.Item>

          <Form.Item
            name="type"
            label="类型"
            rules={[{ required: true, message: '请选择日志源类型' }]}
          >
            <Select placeholder="选择日志源类型">
              <Select.Option value="file">文件</Select.Option>
              <Select.Option value="syslog">Syslog</Select.Option>
              <Select.Option value="api">API</Select.Option>
              <Select.Option value="kubernetes">Kubernetes</Select.Option>
              <Select.Option value="database">数据库</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="host"
            label="主机地址"
          >
            <Input placeholder="localhost 或 IP 地址" />
          </Form.Item>

          <Form.Item
            name="port"
            label="端口"
          >
            <Input type="number" placeholder="端口号" />
          </Form.Item>

          <Form.Item
            name="path"
            label="路径/地址"
            rules={[{ required: true, message: '请输入路径或地址' }]}
          >
            <Input placeholder="/var/log/nginx/access.log 或 https://api.example.com/logs" />
          </Form.Item>

          <Form.Item
            name="username"
            label="用户名"
          >
            <Input placeholder="可选" />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
          >
            <Input.Password placeholder="可选" />
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea rows={2} placeholder="输入描述信息" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default LogSources