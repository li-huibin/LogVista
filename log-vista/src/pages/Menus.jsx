import React, { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  message,
  Popconfirm,
  TreeSelect,
  Tag,
  Space,
  Badge,
  Empty,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FolderOutlined,
  FileTextOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { api } from '../api'
import { useSystemSettings } from '../hooks/useSystemSettings.jsx'
import { useMenuName } from '../hooks/useMenuName'

const HTTP_METHODS = [
  { value: 'GET', label: 'GET' },
  { value: 'POST', label: 'POST' },
  { value: 'PUT', label: 'PUT' },
  { value: 'DELETE', label: 'DELETE' },
]

function Menus() {
  const { settings } = useSystemSettings()
  const { menuName } = useMenuName()
  const [menus, setMenus] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingMenu, setEditingMenu] = useState(null)
  const [form] = Form.useForm()
  const [menuType, setMenuType] = useState('MENU')

  const loadMenus = async () => {
    try {
      const data = await api.menus.list()
      setMenus(data)
    } catch (error) {
      console.error('Failed to load menus:', error)
      message.error('加载菜单失败')
    }
  }

  useEffect(() => {
    loadMenus()
  }, [])

  const handleAdd = () => {
    setEditingMenu(null)
    setMenuType('MENU')
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (menu) => {
    setEditingMenu(menu)
    setMenuType(menu.type || 'MENU')
    form.setFieldsValue(menu)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      await api.menus.delete(id)
      message.success('删除成功')
      loadMenus()
    } catch (error) {
      console.error('Failed to delete menu:', error)
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = form.getFieldsValue()
      if (editingMenu) {
        await api.menus.update(editingMenu.id, values)
        message.success('更新成功')
      } else {
        await api.menus.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      loadMenus()
    } catch (error) {
      console.error('Failed to save menu:', error)
      message.error('保存失败')
    }
  }

  const getParentMenuOptions = () => {
    const options = [{ value: 0, label: '根菜单' }]
    menus.forEach((menu) => {
      if (menu.type === 'MENU' && (!editingMenu || menu.id !== editingMenu.id)) {
        options.push({
          value: menu.id,
          label: menu.name,
        })
      }
    })
    return options
  }

  const getPathDisplay = (menu) => {
    if (menu.type === 'BUTTON' && menu.httpMethod && menu.apiPath) {
      return (
        <span className="font-mono text-sm">
          <Tag color="blue">{menu.httpMethod}</Tag>
          <span className="ml-1">{menu.apiPath}</span>
        </span>
      )
    }
    return menu.path || '-'
  }

  const columns = [
    {
      title: '菜单名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      render: (text, record) => (
        <div className="flex items-center gap-2">
          {record.type === 'MENU' ? (
            <FolderOutlined className="text-blue-500" />
          ) : (
            <FileTextOutlined className="text-gray-400" />
          )}
          <span className={record.parentId === 0 ? 'font-semibold' : ''}>{text}</span>
        </div>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => (
        <span className={`px-2 py-1 rounded text-xs ${
          type === 'MENU' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'
        }`}>
          {type === 'MENU' ? '菜单' : '按钮'}
        </span>
      ),
    },
    {
      title: '路由路径/接口',
      dataIndex: 'path',
      key: 'path',
      width: 400,
      render: (_, record) => getPathDisplay(record),
    },
    {
      title: '图标',
      dataIndex: 'icon',
      key: 'icon',
      width: 120,
    },
    {
      title: '权限标识',
      dataIndex: 'permission',
      key: 'permission',
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => (
        <span className={`px-2 py-1 rounded text-xs ${
          status === 'ACTIVE' ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-500'
        }`}>
          {status === 'ACTIVE' ? '启用' : '禁用'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除？"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ]

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{menuName || '菜单配置'}</h1>
          <p className="text-gray-500 text-sm mt-1">
            管理系统菜单和权限配置
          </p>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadMenus}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            新增菜单
          </Button>
        </Space>
      </div>

      <Card className="!rounded-xl !shadow-sm mb-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Badge status="success" />
            <span className="text-sm text-gray-600">
              {menus.filter((m) => m.status === 'ACTIVE').length} 启用
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge status="default" />
            <span className="text-sm text-gray-600">
              {menus.filter((m) => m.status !== 'ACTIVE').length} 禁用
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Tag color="blue">菜单</Tag>
            <span className="text-sm text-gray-600">
              {menus.filter((m) => m.type === 'MENU').length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Tag color="gray">按钮</Tag>
            <span className="text-sm text-gray-600">
              {menus.filter((m) => m.type !== 'MENU').length}
            </span>
          </div>
          <div className="ml-auto text-sm text-gray-500">
            共 {menus.length} 个菜单
          </div>
        </div>
      </Card>

      <Card className="!rounded-xl !shadow-sm">
        {menus.length > 0 ? (
          <Table
            columns={columns}
            dataSource={menus}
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
        title={editingMenu ? '编辑菜单' : '新增菜单'}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="菜单名称"
            name="name"
            rules={[{ required: true, message: '请输入菜单名称' }]}
          >
            <Input placeholder="请输入菜单名称" />
          </Form.Item>

          <Form.Item label="父菜单" name="parentId">
            <Select
              placeholder="选择父菜单"
              options={getParentMenuOptions()}
              allowClear
            />
          </Form.Item>

          <Form.Item label="类型" name="type">
            <Select
              placeholder="选择类型"
              options={[
                { value: 'MENU', label: '菜单' },
                { value: 'BUTTON', label: '按钮' },
              ]}
              defaultValue="MENU"
              onChange={(value) => setMenuType(value)}
            />
          </Form.Item>

          {menuType === 'MENU' ? (
            <Form.Item label="路由路径" name="path">
              <Input placeholder="请输入路由路径，如 /dashboard" />
            </Form.Item>
          ) : (
            <>
              <Form.Item label="HTTP请求类型" name="httpMethod">
                <Select
                  placeholder="选择HTTP请求类型"
                  options={HTTP_METHODS}
                />
              </Form.Item>
              <Form.Item label="API接口地址" name="apiPath">
                <Input placeholder="请输入API接口地址，如 /api/users" />
              </Form.Item>
            </>
          )}

          <Form.Item label="图标" name="icon">
            <Input placeholder="请输入图标名称，如 DashboardOutlined" />
          </Form.Item>

          <Form.Item label="组件路径" name="component">
            <Input placeholder="请输入组件路径" />
          </Form.Item>

          <Form.Item label="权限标识" name="permission">
            <Input placeholder="请输入权限标识，如 system:menu:view" />
          </Form.Item>

          <Form.Item label="排序号" name="sortOrder">
            <InputNumber min={0} defaultValue={0} />
          </Form.Item>

          <Form.Item label="状态" name="status">
            <Select
              placeholder="选择状态"
              options={[
                { value: 'ACTIVE', label: '启用' },
                { value: 'INACTIVE', label: '禁用' },
              ]}
              defaultValue="ACTIVE"
            />
          </Form.Item>

          <Form.Item label="描述" name="description">
            <Input.TextArea placeholder="请输入描述" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Menus