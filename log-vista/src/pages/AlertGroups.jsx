import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  message,
  Popconfirm,
  Card,
  Tag,
  Space,
  Badge,
  Empty,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, MailOutlined, GroupOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../api';
import { useSystemSettings } from '../hooks/useSystemSettings.jsx';
import { useMenuName } from '../hooks/useMenuName';

const AlertGroups = () => {
  const { settings } = useSystemSettings();
  const { menuName } = useMenuName();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEmailModalVisible, setIsEmailModalVisible] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [currentGroupId, setCurrentGroupId] = useState(null);
  const [emails, setEmails] = useState([]);
  const [form] = Form.useForm();
  const [emailForm] = Form.useForm();

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const data = await api.alertGroups.list();
      setGroups(data);
    } catch (error) {
      message.error('获取告警组列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmails = async (groupId) => {
    try {
      const data = await api.alertGroups.getEmails(groupId);
      setEmails(data);
    } catch (error) {
      message.error('获取邮件列表失败');
    }
  };

  const showCreateModal = () => {
    setEditingGroup(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const showEditModal = (group) => {
    setEditingGroup(group);
    form.setFieldsValue({
      name: group.name,
      description: group.description,
    });
    setIsModalVisible(true);
  };

  const showEmailModal = (groupId) => {
    setCurrentGroupId(groupId);
    fetchEmails(groupId);
    emailForm.resetFields();
    setIsEmailModalVisible(true);
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingGroup) {
        await api.alertGroups.update(editingGroup.id, values);
        message.success('更新成功');
      } else {
        await api.alertGroups.create(values);
        message.success('创建成功');
      }
      setIsModalVisible(false);
      fetchGroups();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.alertGroups.delete(id);
      message.success('删除成功');
      fetchGroups();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleAddEmail = async () => {
    try {
      const values = await emailForm.validateFields();
      await api.alertGroups.addEmail(currentGroupId, values.email);
      message.success('添加成功');
      fetchEmails(currentGroupId);
      emailForm.resetFields();
    } catch (error) {
      message.error('添加失败');
    }
  };

  const handleRemoveEmail = async (emailId) => {
    try {
      await api.alertGroups.removeEmail(emailId);
      message.success('移除成功');
      fetchEmails(currentGroupId);
    } catch (error) {
      message.error('移除失败');
    }
  };

  const columns = [
    {
      title: '告警组名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text) => <span className="font-medium">{text}</span>,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      width: 300,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={status === 'ACTIVE' ? 'green' : 'default'}>
          {status === 'ACTIVE' ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '邮件数量',
      dataIndex: 'emailCount',
      key: 'emailCount',
      width: 100,
      render: (count) => <span className="text-gray-600">{count || 0}</span>,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (time) => {
        if (!time) return '-';
        return new Date(time).toLocaleString('zh-CN');
      },
    },
    {
      title: '操作',
      key: 'actions',
      width: 250,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            ghost
            size="small"
            icon={<MailOutlined />}
            onClick={() => showEmailModal(record.id)}
          >
            邮件配置
          </Button>
          <Button
            type="primary"
            ghost
            size="small"
            icon={<EditOutlined />}
            onClick={() => showEditModal(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除这个告警组吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              danger
              ghost
              size="small"
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const emailColumns = [
    {
      title: '邮箱地址',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (time) => {
        if (!time) return '-';
        return new Date(time).toLocaleString('zh-CN');
      },
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <Popconfirm
          title="确定移除这个邮箱吗？"
          onConfirm={() => handleRemoveEmail(record.id)}
          okText="确定"
          cancelText="取消"
        >
          <Button danger ghost size="small">
            移除
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{menuName || '告警组管理'}</h1>
          <p className="text-gray-500 text-sm mt-1">管理告警通知组</p>
        </div>
        <div className="flex items-center gap-2">
          <Button icon={<ReloadOutlined />} onClick={fetchGroups}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={showCreateModal}>
            新建告警组
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Badge status="success" />
              <span className="text-sm text-gray-600">
                <span className="font-medium text-green-600">{groups.filter(g => g.status === 'ACTIVE').length}</span> 启用
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge status="default" />
              <span className="text-sm text-gray-600">
                <span className="font-medium text-gray-500">{groups.filter(g => g.status !== 'ACTIVE').length}</span> 禁用
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            共 <span className="font-medium text-gray-700">{groups.length}</span> 个告警组
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        {groups.length > 0 ? (
          <Table
            columns={columns}
            dataSource={groups.map((g) => ({
              ...g,
              emailCount: g.emailCount || 0,
            }))}
            loading={loading}
            rowKey="id"
            bordered={false}
            pagination={{
              showSizeChanger: true,
              showTotal: (total, range) => `显示 ${range[0]}-${range[1]} 条，共 ${total} 条`,
              pageSizeOptions: ['10', '20', '50', '100'],
            }}
            scroll={{ x: 1200 }}
          />
        ) : (
          <Empty />
        )}
      </div>

      <Modal
        title={editingGroup ? '编辑告警组' : '新建告警组'}
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={() => setIsModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="告警组名称"
            rules={[{ required: true, message: '请输入告警组名称' }]}
          >
            <Input placeholder="请输入告警组名称" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="请输入描述" rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="邮件配置"
        visible={isEmailModalVisible}
        onCancel={() => setIsEmailModalVisible(false)}
        footer={null}
        width={700}
      >
        <div className="mb-4">
          <Form form={emailForm} layout="inline" className="flex gap-2">
            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱地址' },
                { type: 'email', message: '请输入有效的邮箱地址' },
              ]}
            >
              <Input placeholder="请输入邮箱地址" style={{ width: 300 }} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" onClick={handleAddEmail}>
                添加邮箱
              </Button>
            </Form.Item>
          </Form>
        </div>
        <Table
          columns={emailColumns}
          dataSource={emails}
          rowKey="id"
          bordered={false}
          pagination={false}
          scroll={{ y: 300 }}
        />
      </Modal>
    </div>
  );
};

export default AlertGroups;