import React, { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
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
  Switch,
  InputNumber,
  message,
  Tabs,
  Badge,
  Popconfirm,
  Spin,
  Checkbox,
  Empty,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  BellOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  GroupOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../api'
import { useSystemSettings } from '../hooks/useSystemSettings.jsx'
import { useMenuName } from '../hooks/useMenuName'

function Alerts() {
  const location = useLocation()
  const { settings } = useSystemSettings()
  const { menuName } = useMenuName()
  const [rules, setRules] = useState([])
  const [history, setHistory] = useState([])
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [activeTab, setActiveTab] = useState('rules')
  const [editingRule, setEditingRule] = useState(null)
  const [error, setError] = useState(null)
  const [form] = Form.useForm()
  const [selectedHistoryIds, setSelectedHistoryIds] = useState([])
  const historyTableRef = useRef(null)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const tab = params.get('tab')
    if (tab === 'history') {
      setActiveTab('history')
    } else {
      setActiveTab('rules')
    }
  }, [location.search])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const alertId = params.get('alertId')
    if (alertId && history.length > 0) {
      const numId = parseInt(alertId, 10)
      if (!isNaN(numId)) {
        setSelectedHistoryIds([numId])
      }
    }
  }, [history, location.search])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [rulesResult, historyResult, groupsResult] = await Promise.all([
        api.alertRules.list(),
        api.alertHistory.list(),
        api.alertGroups.list(),
      ])
      setRules(rulesResult)
      setHistory(historyResult)
      setGroups(groupsResult)
    } catch (error) {
      console.error('Failed to load alerts:', error)
      setError('无法加载告警数据，请检查后端服务是否正常运行')
      setRules([])
      setHistory([])
      setGroups([])
    }
    setLoading(false)
  }

  const handleAddRule = () => {
    setEditingRule(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEditRule = (record) => {
    setEditingRule(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDeleteRule = async (id) => {
    try {
      await api.alertRules.delete(id)
      setRules((prev) => prev.filter((r) => r.id !== id))
      message.success('告警规则已删除')
    } catch (error) {
      console.error('Failed to delete alert rule:', error)
      message.error('删除失败')
    }
  }

  const handleToggleRule = async (id, currentEnabled) => {
    try {
      await api.alertRules.toggle(id, !currentEnabled)
      setRules((prev) =>
        prev.map((r) => (r.id === id ? { ...r, enabled: !currentEnabled } : r))
      )
      message.success('告警规则状态已更新')
    } catch (error) {
      console.error('Failed to toggle alert rule:', error)
      message.error('更新失败')
    }
  }

  const handleSubmitRule = async () => {
    form.validateFields().then(async (values) => {
      try {
        if (editingRule) {
          await api.alertRules.update(editingRule.id, values)
          setRules((prev) =>
            prev.map((r) => (r.id === editingRule.id ? { ...r, ...values } : r))
          )
          message.success('告警规则已更新')
        } else {
          await api.alertRules.create(values)
          message.success('告警规则已创建')
        }
        setModalVisible(false)
        form.resetFields()
        loadData()
      } catch (error) {
        console.error('Failed to save alert rule:', error)
        message.error('保存失败')
      }
    })
  }

  const handleResolveAlert = async (id) => {
    try {
      await api.alertHistory.resolve(id)
      setHistory((prev) =>
        prev.map((h) => (h.id === id ? { ...h, resolved: true, resolvedAt: dayjs().toISOString() } : h))
      )
      setSelectedHistoryIds((prev) => prev.filter((selectedId) => selectedId !== id))
      message.success('告警已标记为已解决')
    } catch (error) {
      console.error('Failed to resolve alert:', error)
      message.error('操作失败')
    }
  }

  const handleResolveBatch = async () => {
    if (selectedHistoryIds.length === 0) {
      message.warning('请选择要解决的告警')
      return
    }
    try {
      await api.alertHistory.resolveBatch(selectedHistoryIds)
      setHistory((prev) =>
        prev.map((h) =>
          selectedHistoryIds.includes(h.id) ? { ...h, resolved: true, resolvedAt: dayjs().toISOString() } : h
        )
      )
      setSelectedHistoryIds([])
      message.success(`成功解决 ${selectedHistoryIds.length} 条告警`)
    } catch (error) {
      console.error('Failed to resolve alerts:', error)
      message.error('批量解决失败')
    }
  }

  const onHistorySelectChange = (selectedRowKeys) => {
    setSelectedHistoryIds(selectedRowKeys)
  }

  const getSeverityColor = (severity) => {
    return severity === 'critical' || severity === 'CRITICAL' ? 'red' : 'orange'
  }

  const getStatusBadge = (resolved) => {
    if (resolved) {
      return <Badge status="success" text="已解决" />
    }
    return <Badge status="error" text="活动中" />
  }

  const ruleColumns = [
    {
      title: '规则名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-800">{text}</span>
          {!record.enabled && (
            <Tag color="default" className="text-xs">已禁用</Tag>
          )}
        </div>
      ),
    },
    {
      title: '匹配模式',
      dataIndex: 'pattern',
      key: 'pattern',
      render: (text) => <code className="text-sm bg-gray-100 px-2 py-1 rounded">{text}</code>,
    },
    {
      title: '严重级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 100,
      render: (severity) => (
        <Tag color={getSeverityColor(severity)}>
          {severity === 'critical' || severity === 'CRITICAL' ? '严重' : '警告'}
        </Tag>
      ),
    },
    {
      title: '告警组',
      dataIndex: 'groupName',
      key: 'groupName',
      width: 120,
      render: (text) => (
        <span className="flex items-center gap-1 text-sm">
          <GroupOutlined className="text-gray-400" />
          {text || '-'}
        </span>
      ),
    },
    {
      title: '阈值',
      dataIndex: 'threshold',
      key: 'threshold',
      width: 80,
      render: (text) => <span className="text-sm">{text || 1}</span>,
    },
    {
      title: '时间窗口(秒)',
      dataIndex: 'timeWindow',
      key: 'timeWindow',
      width: 120,
      render: (text) => <span className="text-sm">{text || 60}</span>,
    },
    {
      title: '通知渠道',
      dataIndex: 'notificationChannels',
      key: 'notificationChannels',
      width: 120,
      render: (text) => <span className="text-sm text-gray-600">{text || '-'}</span>,
    },
    {
      title: '状态',
      key: 'enabled',
      width: 80,
      render: (_, record) => (
        <Switch
          checked={record.enabled}
          onChange={() => handleToggleRule(record.id, record.enabled)}
          size="small"
        />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditRule(record)}
          />
          <Popconfirm
            title="确定要删除此告警规则吗？"
            onConfirm={() => handleDeleteRule(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const historyColumns = [
    {
      title: (
        <Checkbox
          indeterminate={selectedHistoryIds.length > 0 && selectedHistoryIds.length < history.length}
          checked={selectedHistoryIds.length === history.length && history.length > 0}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedHistoryIds(history.map((h) => h.id))
            } else {
              setSelectedHistoryIds([])
            }
          }}
        />
      ),
      key: 'selection',
      width: 60,
      render: (_, record) => (
        <Checkbox
          checked={selectedHistoryIds.includes(record.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedHistoryIds([...selectedHistoryIds, record.id])
            } else {
              setSelectedHistoryIds(selectedHistoryIds.filter((id) => id !== record.id))
            }
          }}
          disabled={record.resolved}
        />
      ),
    },
    {
      title: '状态',
      key: 'resolved',
      width: 100,
      render: (_, record) => getStatusBadge(record.resolved),
    },
    {
      title: '严重级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 100,
      render: (severity) => (
        <Tag color={getSeverityColor(severity)} className="font-mono text-xs">
          {String(severity).toUpperCase()}
        </Tag>
      ),
    },
    {
      title: '告警组',
      dataIndex: 'groupName',
      key: 'groupName',
      width: 120,
      render: (text) => (
        <span className="flex items-center gap-1 text-sm">
          <GroupOutlined className="text-gray-400" />
          {text || '-'}
        </span>
      ),
    },
    {
      title: '消息',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
    },
    {
      title: '来源',
      dataIndex: 'source',
      key: 'source',
      width: 120,
      render: (text) => <span className="text-sm text-gray-500">{text || '-'}</span>,
    },
    {
      title: '发生时间',
      dataIndex: 'occurredAt',
      key: 'occurredAt',
      width: 160,
      render: (text) => (
        <div>
          <div className="text-sm text-gray-600">{dayjs(text).format('YYYY-MM-DD')}</div>
          <div className="text-xs text-gray-400">{dayjs(text).format('HH:mm:ss')}</div>
        </div>
      ),
    },
    {
      title: '持续时间',
      key: 'duration',
      width: 100,
      render: (_, record) => {
        if (record.resolved && record.resolvedAt) {
          const duration = dayjs(record.resolvedAt).diff(dayjs(record.occurredAt), 'minute')
          return <span className="text-sm text-gray-500">{duration} 分钟</span>
        }
        return <ClockCircleOutlined className="text-gray-400" />
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) =>
        !record.resolved ? (
          <Button
            type="text"
            size="small"
            icon={<CheckCircleOutlined />}
            onClick={() => handleResolveAlert(record.id)}
          >
            解决
          </Button>
        ) : null,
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
            <BellOutlined className="text-red-500" />
            <span className="text-red-600">{error}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{menuName || '告警管理'}</h1>
          <p className="text-gray-500 text-sm mt-1">
            配置告警规则并查看告警历史
          </p>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadData}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddRule}
          >
            创建规则
          </Button>
        </Space>
      </div>

      <Card className="!rounded-xl !shadow-sm mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Badge status="error" />
            <span className="text-sm text-gray-600">
              {history.filter((h) => !h.resolved).length} 活动中
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge status="success" />
            <span className="text-sm text-gray-600">
              {history.filter((h) => h.resolved).length} 已解决
            </span>
          </div>
        </div>
      </Card>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'rules',
            label: (
              <span className="flex items-center gap-2">
                <BellOutlined />
                告警规则
              </span>
            ),
            children: (
              <Card className="!rounded-xl !shadow-sm">
                {rules.length > 0 ? (
                  <Table
                    columns={ruleColumns}
                    dataSource={rules}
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
            ),
          },
          {
            key: 'history',
            label: (
              <span className="flex items-center gap-2">
                <ClockCircleOutlined />
                告警历史
              </span>
            ),
            children: (
              <Card className="!rounded-xl !shadow-sm">
                {selectedHistoryIds.length > 0 && (
                  <div className="flex items-center gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">
                      已选择 {selectedHistoryIds.length} 条记录
                    </span>
                    <Button
                      type="primary"
                      size="small"
                      icon={<CheckCircleOutlined />}
                      onClick={handleResolveBatch}
                    >
                      批量解决
                    </Button>
                  </div>
                )}
                {history.length > 0 ? (
                  <Table
                    ref={historyTableRef}
                    columns={historyColumns}
                    dataSource={history}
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
            ),
          },
        ]}
      />

      <Modal
        title={editingRule ? '编辑告警规则' : '创建告警规则'}
        open={modalVisible}
        onOk={handleSubmitRule}
        onCancel={() => setModalVisible(false)}
        okText={editingRule ? '保存' : '创建'}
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
            label="规则名称"
            rules={[{ required: true, message: '请输入规则名称' }]}
          >
            <Input placeholder="例如：错误率告警" />
          </Form.Item>

          <Form.Item
            name="pattern"
            label="匹配模式"
            rules={[{ required: true, message: '请输入匹配模式' }]}
          >
            <Input placeholder="例如：.*ERROR.*" />
          </Form.Item>

          <Form.Item
            name="severity"
            label="严重级别"
            rules={[{ required: true, message: '请选择严重级别' }]}
          >
            <Select placeholder="选择严重级别">
              <Select.Option value="CRITICAL">
                <Tag color="red">严重</Tag>
              </Select.Option>
              <Select.Option value="WARNING">
                <Tag color="orange">警告</Tag>
              </Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="groupId"
            label="告警组"
          >
            <Select placeholder="选择告警组" allowClear>
              {groups.map((group) => (
                <Select.Option key={group.id} value={group.id}>
                  {group.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="threshold"
            label="触发阈值"
            initialValue={1}
          >
            <InputNumber min={1} max={1000} placeholder="触发阈值" />
          </Form.Item>

          <Form.Item
            name="timeWindow"
            label="时间窗口(秒)"
            initialValue={60}
          >
            <InputNumber min={1} max={3600} placeholder="时间窗口" />
          </Form.Item>

          <Form.Item
            name="notificationChannels"
            label="通知渠道"
          >
            <Select placeholder="选择通知渠道" allowClear>
              <Select.Option value="email">邮件</Select.Option>
              <Select.Option value="webhook">Webhook</Select.Option>
              <Select.Option value="sms">短信</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea rows={2} placeholder="输入规则描述" />
          </Form.Item>

          <Form.Item
            name="enabled"
            label="启用状态"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Alerts