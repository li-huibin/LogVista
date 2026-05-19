import React, { useState, useEffect } from 'react'
import {
  Card,
  Form,
  Input,
  Switch,
  Select,
  Button,
  Space,
  Tabs,
  Divider,
  message,
  Row,
  Col,
  InputNumber,
  Spin,
  Tooltip,
  Badge,
} from 'antd'
import {
  GlobalOutlined,
  BellOutlined,
  SafetyOutlined,
  BgColorsOutlined,
  KeyOutlined,
  SaveOutlined,
  QuestionCircleOutlined,
  FileZipOutlined,
  PlayCircleOutlined,
  MailOutlined,
  LinkOutlined,
  SlackOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { api } from '../api'
import { useMenuName } from '../hooks/useMenuName'

function Settings() {
  const { menuName } = useMenuName()
  const [generalForm] = Form.useForm()
  const [notificationForm] = Form.useForm()
  const [dataForm] = Form.useForm()
  const [securityForm] = Form.useForm()
  const [archiveForm] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const defaultGeneralSettings = {
    systemName: 'LogVista',
    timezone: 'Asia/Shanghai',
    language: 'zh-CN',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '24h',
    itemsPerPage: 10,
  }

  const defaultNotificationSettings = {
    emailEnabled: true,
    emailRecipients: '',
    webhookEnabled: true,
    webhookUrl: '',
    slackEnabled: false,
    alertLevel: 'warning',
  }

  const defaultDataSettings = {
    retentionDays: 30,
    maxStorage: 100,
    archiveEnabled: true,
    archiveStrategy: 'daily',
    compressStorage: true,
    indexStrategy: 'realtime',
  }

  const defaultSecuritySettings = {
    sessionTimeout: 30,
    passwordComplexity: true,
    twoFactorAuth: false,
    ipWhitelist: '',
  }

  useEffect(() => {
    loadSettings()
  }, [])

  const [activeTab, setActiveTab] = useState('general')

  const handleTabChange = (key) => {
    setActiveTab(key)
    if (key === 'archive') {
      loadArchiveSettings()
    }
  }

  const loadArchiveSettings = async () => {
    try {
      const data = await api.settings.getData()
      archiveForm.setFieldsValue({
        archiveMode: data.archiveEnabled ? 'auto' : 'manual',
        archiveCycle: data.archiveStrategy || 'daily',
        retentionDays: data.retentionDays || 30,
        clearOldArchives: data.compressStorage || false,
      })
    } catch (error) {
      console.error('Failed to load archive settings:', error)
      archiveForm.setFieldsValue({
        archiveMode: 'auto',
        archiveCycle: 'daily',
        retentionDays: 30,
        clearOldArchives: false,
      })
    }
  }

  const handleSaveArchiveSettings = async () => {
    setSaving(true)
    try {
      const values = await archiveForm.validateFields()
      await api.settings.saveData({
        archiveEnabled: values.archiveMode === 'auto',
        archiveStrategy: values.archiveCycle,
        retentionDays: values.retentionDays,
        compressStorage: values.clearOldArchives,
      })
      message.success('归档设置已保存')
    } catch (error) {
      console.error('Failed to save archive settings:', error)
      message.error('保存失败，请重试')
    }
    setSaving(false)
  }

  const loadSettings = async () => {
    setLoading(true)
    try {
      const [general, notification, data, security] = await Promise.all([
        api.settings.getGeneral(),
        api.settings.getNotification(),
        api.settings.getData(),
        api.settings.getSecurity(),
      ])
      generalForm.setFieldsValue({ ...defaultGeneralSettings, ...general })
      notificationForm.setFieldsValue({ ...defaultNotificationSettings, ...notification })
      dataForm.setFieldsValue({ ...defaultDataSettings, ...data })
      securityForm.setFieldsValue({ ...defaultSecuritySettings, ...security })
    } catch (error) {
      console.error('Failed to load settings:', error)
      generalForm.setFieldsValue(defaultGeneralSettings)
      notificationForm.setFieldsValue(defaultNotificationSettings)
      dataForm.setFieldsValue(defaultDataSettings)
      securityForm.setFieldsValue(defaultSecuritySettings)
    }
    setLoading(false)
  }

  const handleSave = async (formName, form) => {
    setSaving(true)
    try {
      const values = await form.validateFields()
      switch (formName) {
        case 'general':
          await api.settings.saveGeneral(values)
          break
        case 'notification':
          await api.settings.saveNotification(values)
          break
        case 'data':
          await api.settings.saveData(values)
          break
        case 'security':
          await api.settings.saveSecurity(values)
          break
        default:
          break
      }
      message.success('设置已保存')
    } catch (error) {
      console.error('Failed to save settings:', error)
      message.error('保存失败，请重试')
    }
    setSaving(false)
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{menuName || '系统设置'}</h1>
        <p className="text-gray-500 text-sm mt-1">配置系统参数和用户偏好</p>
      </div>

      <Tabs
        defaultActiveKey="general"
        activeKey={activeTab}
        onChange={handleTabChange}
        tabPosition="left"
        style={{ minHeight: 600 }}
        items={[
          {
            key: 'general',
            label: (
              <span className="flex items-center gap-2">
                <GlobalOutlined />
                通用设置
              </span>
            ),
            children: (
              <Card className="!rounded-xl !shadow-sm ml-4">
                <h3 className="text-lg font-semibold mb-4">通用设置</h3>
                <Form
                  form={generalForm}
                  layout="vertical"
                >
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="systemName" label="系统名称">
                        <Input placeholder="输入系统名称" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="timezone" label="时区">
                        <Select>
                          <Select.Option value="Asia/Shanghai">中国标准时间 (UTC+8)</Select.Option>
                          <Select.Option value="America/New_York">美国东部时间 (UTC-5)</Select.Option>
                          <Select.Option value="Europe/London">格林威治时间 (UTC+0)</Select.Option>
                          <Select.Option value="Asia/Tokyo">日本标准时间 (UTC+9)</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="language" label="界面语言">
                        <Select>
                          <Select.Option value="zh-CN">简体中文</Select.Option>
                          <Select.Option value="en-US">English</Select.Option>
                          <Select.Option value="ja-JP">日本語</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="dateFormat" label="日期格式">
                        <Select>
                          <Select.Option value="YYYY-MM-DD">YYYY-MM-DD</Select.Option>
                          <Select.Option value="DD/MM/YYYY">DD/MM/YYYY</Select.Option>
                          <Select.Option value="MM/DD/YYYY">MM/DD/YYYY</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="timeFormat" label="时间制式">
                        <Select>
                          <Select.Option value="24h">24小时制</Select.Option>
                          <Select.Option value="12h">12小时制</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="itemsPerPage" label="默认每页条数">
                        <Select>
                          <Select.Option value={10}>10 条</Select.Option>
                          <Select.Option value={20}>20 条</Select.Option>
                          <Select.Option value={50}>50 条</Select.Option>
                          <Select.Option value={100}>100 条</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Divider />

                  <Form.Item>
                    <Button
                      type="primary"
                      icon={<SaveOutlined />}
                      loading={saving}
                      onClick={() => handleSave('general', generalForm)}
                    >
                      保存设置
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
          {
            key: 'notification',
            label: (
              <span className="flex items-center gap-2">
                <BellOutlined />
                通知设置
              </span>
            ),
            children: (
              <div className="ml-4">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold">通知设置</h3>
                    <p className="text-gray-500 text-sm mt-1">配置告警通知方式和接收设置</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button icon={<ReloadOutlined />}>刷新</Button>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Badge status={notificationForm.getFieldValue('emailEnabled') ? 'success' : 'default'} />
                        <span className="text-sm text-gray-600">
                          <span className="font-medium text-green-600">{notificationForm.getFieldValue('emailEnabled') ? '已启用' : '已禁用'}</span> 邮件通知
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge status={notificationForm.getFieldValue('webhookEnabled') ? 'success' : 'default'} />
                        <span className="text-sm text-gray-600">
                          <span className="font-medium text-green-600">{notificationForm.getFieldValue('webhookEnabled') ? '已启用' : '已禁用'}</span> Webhook
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge status={notificationForm.getFieldValue('slackEnabled') ? 'success' : 'default'} />
                        <span className="text-sm text-gray-600">
                          <span className="font-medium text-gray-500">{notificationForm.getFieldValue('slackEnabled') ? '已启用' : '已禁用'}</span> Slack
                        </span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      共 <span className="font-medium text-gray-700">3</span> 种通知方式
                    </div>
                  </div>
                </div>

                <Card className="!rounded-xl !shadow-sm">
                  <Form
                    form={notificationForm}
                    layout="vertical"
                  >
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">邮件通知设置</h4>
                        <Form.Item label="启用邮件通知" name="emailEnabled" valuePropName="checked">
                          <Switch />
                        </Form.Item>

                        <Form.Item noStyle shouldUpdate={(prev, curr) => prev.emailEnabled !== curr.emailEnabled}>
                          {({ getFieldValue }) =>
                            getFieldValue('emailEnabled') && (
                              <>
                                <Form.Item name="emailRecipients" label={
                                    <span className="flex items-center gap-1">
                                      收件人列表
                                      <Tooltip title="输入邮箱地址，多个用逗号','隔开">
                                        <QuestionCircleOutlined className="text-gray-400" />
                                      </Tooltip>
                                    </span>
                                  }>
                                  <Input.TextArea
                                    rows={3}
                                    placeholder="输入邮箱地址，多个用逗号分隔"
                                  />
                                </Form.Item>
                              </>
                            )
                          }
                        </Form.Item>
                      </div>

                      <Divider />

                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Webhook 通知设置</h4>
                        <Form.Item label="启用 Webhook 通知" name="webhookEnabled" valuePropName="checked">
                          <Switch />
                        </Form.Item>

                        <Form.Item noStyle shouldUpdate={(prev, curr) => prev.webhookEnabled !== curr.webhookEnabled}>
                          {({ getFieldValue }) =>
                            getFieldValue('webhookEnabled') && (
                              <>
                                <Form.Item name="webhookUrl" label="Webhook URL">
                                  <Input placeholder="https://example.com/webhook" />
                                </Form.Item>
                              </>
                            )
                          }
                        </Form.Item>
                      </div>

                      <Divider />

                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Slack 通知设置</h4>
                        <Form.Item label="启用 Slack 通知" name="slackEnabled" valuePropName="checked">
                          <Switch />
                        </Form.Item>
                      </div>

                      <Divider />

                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">通知级别设置</h4>
                        <Form.Item name="alertLevel" label="通知触发级别">
                          <Select>
                            <Select.Option value="error">仅严重错误</Select.Option>
                            <Select.Option value="warning">警告及以上</Select.Option>
                            <Select.Option value="info">所有信息</Select.Option>
                          </Select>
                        </Form.Item>
                      </div>
                    </div>

                    <Form.Item className="mt-6">
                      <Button
                        type="primary"
                        icon={<SaveOutlined />}
                        loading={saving}
                        onClick={() => handleSave('notification', notificationForm)}
                      >
                        保存设置
                      </Button>
                    </Form.Item>
                  </Form>
                </Card>
              </div>
            ),
          },
          {
            key: 'archive',
            label: (
              <span className="flex items-center gap-2">
                <FileZipOutlined />
                归档设置
              </span>
            ),
            children: (
              <Card className="!rounded-xl !shadow-sm ml-4">
                <h3 className="text-lg font-semibold mb-4">归档设置</h3>
                <Form
                  form={archiveForm}
                  layout="vertical"
                >
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="archiveMode" label="归档模式">
                        <Select>
                          <Select.Option value="auto">自动归档</Select.Option>
                          <Select.Option value="manual">手动归档</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="archiveCycle" label="归档周期">
                        <Select>
                          <Select.Option value="daily">每日归档</Select.Option>
                          <Select.Option value="weekly">每周归档</Select.Option>
                          <Select.Option value="monthly">每月归档</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="retentionDays" label="归档保留天数">
                        <InputNumber min={1} max={365} className="!w-full" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="clearOldArchives" label="自动清除过期归档" valuePropName="checked">
                        <Switch />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item className="mt-4">
                    <Button
                      type="primary"
                      icon={<SaveOutlined />}
                      loading={saving}
                      onClick={() => handleSaveArchiveSettings()}
                    >
                      保存归档设置
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
          {
            key: 'security',
            label: (
              <span className="flex items-center gap-2">
                <SafetyOutlined />
                安全设置
              </span>
            ),
            children: (
              <Card className="!rounded-xl !shadow-sm ml-4">
                <h3 className="text-lg font-semibold mb-4">安全设置</h3>
                <Form form={securityForm} layout="vertical">
                  <Form.Item name="sessionTimeout" label="会话超时时间 (分钟)">
                    <InputNumber min={5} max={120} className="!w-40" />
                  </Form.Item>

                  <Form.Item name="passwordComplexity" label="密码复杂度要求" valuePropName="checked">
                    <Switch />
                  </Form.Item>

                  <Form.Item name="twoFactorAuth" label="双因素认证" valuePropName="checked">
                    <Switch />
                  </Form.Item>

                  <Form.Item name="ipWhitelist" label={
                      <span className="flex items-center gap-1">
                        IP 白名单
                        <Tooltip title="输入允许访问的IP地址，每行一个">
                          <QuestionCircleOutlined className="text-gray-400" />
                        </Tooltip>
                      </span>
                    }>
                    <Input.TextArea
                      rows={3}
                      placeholder="输入允许访问的 IP 地址，每行一个"
                    />
                  </Form.Item>

                  <Divider />

                  <Form.Item label="API 密钥管理">
                    <Space direction="vertical">
                      <Button icon={<KeyOutlined />}>生成新的 API 密钥</Button>
                      <div className="text-sm text-gray-500">
                        当前密钥数量: 3
                      </div>
                    </Space>
                  </Form.Item>

                  <Form.Item>
                    <Button
                      type="primary"
                      icon={<SaveOutlined />}
                      loading={saving}
                      onClick={() => handleSave('security', securityForm)}
                    >
                      保存设置
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
        ]}
      />
    </div>
  )
}

export default Settings