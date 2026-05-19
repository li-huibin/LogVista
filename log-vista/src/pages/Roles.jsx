import React, { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  Checkbox,
  Tree,
  Space,
  Badge,
  Empty,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  KeyOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { api } from '../api'
import { useSystemSettings } from '../hooks/useSystemSettings.jsx'
import { useMenuName } from '../hooks/useMenuName'

function Roles() {
  const { settings } = useSystemSettings()
  const { menuName } = useMenuName()
  const [roles, setRoles] = useState([])
  const [menus, setMenus] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [menuModalVisible, setMenuModalVisible] = useState(false)
  const [editingRole, setEditingRole] = useState(null)
  const [selectedRoleId, setSelectedRoleId] = useState(null)
  const [selectedMenuIds, setSelectedMenuIds] = useState([])
  const [form] = Form.useForm()

  const loadRoles = async () => {
    try {
      const data = await api.roles.list()
      setRoles(data)
    } catch (error) {
      console.error('Failed to load roles:', error)
      message.error('加载角色失败')
    }
  }

  const loadMenus = async () => {
    try {
      const data = await api.menus.list()
      setMenus(data)
    } catch (error) {
      console.error('Failed to load menus:', error)
    }
  }

  useEffect(() => {
    loadRoles()
    loadMenus()
  }, [])

  const handleAdd = () => {
    setEditingRole(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (role) => {
    setEditingRole(role)
    form.setFieldsValue(role)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      await api.roles.delete(id)
      message.success('删除成功')
      loadRoles()
    } catch (error) {
      console.error('Failed to delete role:', error)
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = form.getFieldsValue()
      if (editingRole) {
        await api.roles.update(editingRole.id, values)
        message.success('更新成功')
      } else {
        await api.roles.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      loadRoles()
    } catch (error) {
      console.error('Failed to save role:', error)
      message.error('保存失败')
    }
  }

  const handleMenuAssign = async (role) => {
    setSelectedRoleId(role.id)
    try {
      const roleMenus = await api.roles.getMenus(role.id)
      setSelectedMenuIds(roleMenus.map((m) => m.id))
    } catch (error) {
      setSelectedMenuIds([])
    }
    setMenuModalVisible(true)
  }

  const handleMenuSave = async () => {
    try {
      await api.roles.assignMenus(selectedRoleId, selectedMenuIds)
      message.success('菜单权限分配成功')
      setMenuModalVisible(false)
    } catch (error) {
      console.error('Failed to assign menus:', error)
      message.error('分配失败')
    }
  }

  const buildTreeData = (parentId = 0) => {
    return menus
      .filter((menu) => menu.parentId === parentId)
      .map((menu) => ({
        title: menu.name,
        key: menu.id,
        value: menu.id,
        children: buildTreeData(menu.id),
      }))
  }

  const columns = [
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
      render: (text) => (
        <div className="flex items-center gap-2">
          <KeyOutlined className="text-purple-500" />
          <span className="font-semibold">{text}</span>
        </div>
      ),
    },
    {
      title: '角色编码',
      dataIndex: 'code',
      key: 'code',
      width: 120,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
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
      width: 180,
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
          <Button
            type="text"
            size="small"
            onClick={() => handleMenuAssign(record)}
          >
            配置菜单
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
          <h1 className="text-2xl font-bold text-gray-800">{menuName || '角色管理'}</h1>
          <p className="text-gray-500 text-sm mt-1">
            管理系统角色和权限
          </p>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadRoles}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            新增角色
          </Button>
        </Space>
      </div>

      <Card className="!rounded-xl !shadow-sm mb-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Badge status="success" />
            <span className="text-sm text-gray-600">
              {roles.filter((r) => r.status === 'ACTIVE').length} 启用
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge status="default" />
            <span className="text-sm text-gray-600">
              {roles.filter((r) => r.status !== 'ACTIVE').length} 禁用
            </span>
          </div>
          <div className="ml-auto text-sm text-gray-500">
            共 {roles.length} 个角色
          </div>
        </div>
      </Card>

      <Card className="!rounded-xl !shadow-sm">
        {roles.length > 0 ? (
          <Table
            columns={columns}
            dataSource={roles}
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
        title={editingRole ? '编辑角色' : '新增角色'}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="角色名称"
            name="name"
            rules={[{ required: true, message: '请输入角色名称' }]}
          >
            <Input placeholder="请输入角色名称" />
          </Form.Item>

          <Form.Item
            label="角色编码"
            name="code"
            rules={[{ required: true, message: '请输入角色编码' }]}
          >
            <Input placeholder="请输入角色编码" />
          </Form.Item>

          <Form.Item label="描述" name="description">
            <Input.TextArea placeholder="请输入描述" rows={3} />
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
        </Form>
      </Modal>

      <Modal
        title="配置菜单权限"
        visible={menuModalVisible}
        onCancel={() => setMenuModalVisible(false)}
        onOk={handleMenuSave}
        width={600}
      >
        <div className="max-h-96 overflow-auto">
          <Tree
            checkable
            treeData={buildTreeData()}
            checkedKeys={selectedMenuIds}
            onCheck={(checkedKeys) => setSelectedMenuIds(checkedKeys)}
          />
        </div>
      </Modal>
    </div>
  )
}

export default Roles