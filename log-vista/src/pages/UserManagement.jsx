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
  Switch,
  message,
  Badge,
  Popconfirm,
  Avatar,
  Spin,
  Empty,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  UserOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../api'
import { useSystemSettings } from '../hooks/useSystemSettings.jsx'
import { useMenuName } from '../hooks/useMenuName'

function UserManagement() {
  const { settings } = useSystemSettings()
  const { menuName } = useMenuName()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [error, setError] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.users.list()
      setUsers(result)
    } catch (error) {
      console.error('Failed to load users:', error)
      setError('无法加载用户数据，请检查后端服务是否正常运行')
      setUsers([])
    }
    setLoading(false)
  }

  const handleAddUser = () => {
    setEditingUser(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEditUser = (record) => {
    setEditingUser(record)
    form.setFieldsValue({
      ...record,
      password: '',
    })
    setModalVisible(true)
  }

  const handleDeleteUser = async (id) => {
    try {
      await api.users.delete(id)
      setUsers((prev) => prev.filter((u) => u.id !== id))
      message.success('用户已删除')
    } catch (error) {
      console.error('Failed to delete user:', error)
      message.error('删除失败')
    }
  }

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try {
      await api.users.updateStatus(id, newStatus)
      setUsers((prev) =>
        prev.map((u) =>
          u.id === id ? { ...u, status: newStatus } : u
        )
      )
      message.success('用户状态已更新')
    } catch (error) {
      console.error('Failed to update user status:', error)
      message.error('更新失败')
    }
  }

  const handleSubmitUser = async () => {
    form.validateFields().then(async (values) => {
      try {
        if (editingUser) {
          const updateData = { ...values }
          if (!updateData.password) {
            delete updateData.password
          }
          await api.users.update(editingUser.id, updateData)
          setUsers((prev) =>
            prev.map((u) => (u.id === editingUser.id ? { ...u, ...values } : u))
          )
          message.success('用户信息已更新')
        } else {
          await api.users.create(values)
          message.success('用户已创建')
        }
        setModalVisible(false)
        form.resetFields()
        loadData()
      } catch (error) {
        console.error('Failed to save user:', error)
        message.error('保存失败')
      }
    })
  }

  const getRoleBadge = (role) => {
    const roleMap = {
      ADMIN: <Tag color="red">管理员</Tag>,
      OPERATOR: <Tag color="blue">运维</Tag>,
      VIEWER: <Tag color="green">查看者</Tag>,
      admin: <Tag color="red">管理员</Tag>,
      operator: <Tag color="blue">运维</Tag>,
      viewer: <Tag color="green">查看者</Tag>,
    }
    return roleMap[role] || role
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      ACTIVE: <Badge status="success" text="活跃" />,
      INACTIVE: <Badge status="default" text="未激活" />,
      active: <Badge status="success" text="活跃" />,
      inactive: <Badge status="default" text="未激活" />,
    }
    return statusMap[status] || status
  }

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const columns = [
    {
      title: '用户',
      key: 'user',
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Avatar
            style={{ backgroundColor: record.status === 'ACTIVE' || record.status === 'active' ? '#1890ff' : '#d9d9d9' }}
          >
            {getInitials(record.username || record.name)}
          </Avatar>
          <div>
            <div className="font-medium text-gray-800">{record.username || record.name}</div>
            <div className="text-xs text-gray-500">{record.email}</div>
          </div>
        </div>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role) => getRoleBadge(role),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => getStatusBadge(status),
    },
    {
      title: '最后登录',
      dataIndex: 'lastLogin',
      key: 'lastLogin',
      width: 160,
      render: (text) => (
        <span className="text-sm text-gray-500">
          {text ? dayjs(text).format('YYYY-MM-DD HH:mm') : '从未登录'}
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
            icon={<EditOutlined />}
            onClick={() => handleEditUser(record)}
          />
          <Popconfirm
            title="确定要删除此用户吗？"
            onConfirm={() => handleDeleteUser(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const permissionMatrix = [
    { permission: '查看日志', admin: true, operator: true, viewer: true },
    { permission: '搜索日志', admin: true, operator: true, viewer: true },
    { permission: '导出日志', admin: true, operator: true, viewer: false },
    { permission: '管理告警', admin: true, operator: true, viewer: false },
    { permission: '查看统计', admin: true, operator: true, viewer: true },
    { permission: '管理日志源', admin: true, operator: false, viewer: false },
    { permission: '系统设置', admin: true, operator: false, viewer: false },
    { permission: '用户管理', admin: true, operator: false, viewer: false },
  ]

  const permissionColumns = [
    {
      title: '权限',
      dataIndex: 'permission',
      key: 'permission',
    },
    {
      title: '管理员',
      dataIndex: 'admin',
      key: 'admin',
      width: 100,
      render: (val) => (val ? <Tag color="green">是</Tag> : <Tag color="red">否</Tag>),
    },
    {
      title: '运维',
      dataIndex: 'operator',
      key: 'operator',
      width: 100,
      render: (val) => (val ? <Tag color="green">是</Tag> : <Tag color="red">否</Tag>),
    },
    {
      title: '查看者',
      dataIndex: 'viewer',
      key: 'viewer',
      width: 100,
      render: (val) => (val ? <Tag color="green">是</Tag> : <Tag color="red">否</Tag>),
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
            <UserOutlined className="text-red-500" />
            <span className="text-red-600">{error}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{menuName || '用户管理'}</h1>
          <p className="text-gray-500 text-sm mt-1">
            管理系统用户账户和权限
          </p>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadData}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddUser}
          >
            添加用户
          </Button>
        </Space>
      </div>

      <Card className="!rounded-xl !shadow-sm mb-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Badge status="success" />
            <span className="text-sm text-gray-600">
              {users.filter((u) => u.status === 'ACTIVE' || u.status === 'active').length} 活跃用户
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge status="default" />
            <span className="text-sm text-gray-600">
              {users.filter((u) => u.status === 'INACTIVE' || u.status === 'inactive').length} 未激活
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Tag color="red">管理员</Tag>
            <span className="text-sm text-gray-600">
              {users.filter((u) => u.role === 'ADMIN' || u.role === 'admin').length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Tag color="blue">运维</Tag>
            <span className="text-sm text-gray-600">
              {users.filter((u) => u.role === 'OPERATOR' || u.role === 'operator').length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Tag color="green">查看者</Tag>
            <span className="text-sm text-gray-600">
              {users.filter((u) => u.role === 'VIEWER' || u.role === 'viewer').length}
            </span>
          </div>
        </div>
      </Card>

      <Card className="!rounded-xl !shadow-sm mb-6">
        {users.length > 0 ? (
          <Table
            columns={columns}
            dataSource={users}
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

      <Card title="权限矩阵" className="!rounded-xl !shadow-sm">
        <Table
          columns={permissionColumns}
          dataSource={permissionMatrix}
          rowKey="permission"
          pagination={false}
          scroll={{ x: true }}
        />
      </Card>

      <Modal
        title={editingUser ? '编辑用户' : '添加用户'}
        open={modalVisible}
        onOk={handleSubmitUser}
        onCancel={() => setModalVisible(false)}
        okText={editingUser ? '保存' : '创建'}
        cancelText="取消"
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          className="mt-4"
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="输入用户名" />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱地址' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input placeholder="user@company.com" />
          </Form.Item>

          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择用户角色' }]}
          >
            <Select placeholder="选择用户角色">
              <Select.Option value="ADMIN">
                <Tag color="red">管理员</Tag>
              </Select.Option>
              <Select.Option value="OPERATOR">
                <Tag color="blue">运维</Tag>
              </Select.Option>
              <Select.Option value="VIEWER">
                <Tag color="green">查看者</Tag>
              </Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="password"
            label={editingUser ? '新密码（留空保持不变）' : '密码'}
            rules={[
              { required: !editingUser, message: '请输入密码' },
              { min: 6, message: '密码长度至少为6位' },
            ]}
          >
            <Input.Password placeholder="输入密码" />
          </Form.Item>

          {editingUser && (
            <Form.Item name="status" label="状态" valuePropName="checked">
              <Switch checkedChildren="激活" unCheckedChildren="禁用" />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  )
}

export default UserManagement
