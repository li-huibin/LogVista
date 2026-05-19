import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Space, Row, Col, Divider } from 'antd';
import { UserOutlined, MailOutlined, DatabaseOutlined, GroupOutlined, SaveOutlined, EditOutlined, MobileOutlined } from '@ant-design/icons';
import { api } from '../api';
import dayjs from 'dayjs';

const avatarColors = [
  'bg-purple-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-indigo-500',
  'bg-red-500',
  'bg-teal-500',
];

const getAvatarColor = (name) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarColors[Math.abs(hash) % avatarColors.length];
};

function Profile() {
  const [form] = Form.useForm();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);

  const userId = 1;

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await api.users.getProfile(userId);
      setProfile(data);
      form.setFieldsValue({
        email: data.email || '',
        phone: data.phone || '',
        department: data.department || '',
        position: data.position || '',
      });
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const handleSubmit = async (values) => {
    try {
      await api.users.updateProfile(userId, values);
      setEditing(false);
      loadProfile();
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  if (!profile) {
    return <div className="flex items-center justify-center h-64">加载中...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="mb-6">
        <div className="flex items-center gap-6">
          <div className={`w-32 h-32 ${getAvatarColor(profile.username)} rounded-full flex items-center justify-center`}>
            <span className="text-white text-4xl font-medium">
              {profile.username ? profile.username.charAt(0).toUpperCase() : 'A'}
            </span>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800">
              {profile.username}
            </h2>
            <p className="text-gray-500 mt-1">
              <MailOutlined className="mr-1" />
              {profile.email}
            </p>
            <p className="text-gray-400 text-sm mt-2">
              加入时间：{dayjs(profile.createdAt).format('YYYY年MM月DD日')}
            </p>
          </div>
          {!editing && (
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => setEditing(true)}
            >
              编辑资料
            </Button>
          )}
        </div>
      </Card>

      <Card title="基本信息">
        {editing ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            className="space-y-4"
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="手机号"
                  name="phone"
                >
                  <Input placeholder="请输入手机号" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="邮箱"
                  name="email"
                >
                  <Input placeholder="请输入邮箱" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="职位"
                  name="position"
                >
                  <Input placeholder="请输入职位" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="部门"
                  name="department"
                >
                  <Input placeholder="请输入部门" />
                </Form.Item>
              </Col>
            </Row>
            <div className="flex justify-end gap-3">
              <Button onClick={() => setEditing(false)}>取消</Button>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                保存
              </Button>
            </div>
          </Form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500 flex items-center">
                <UserOutlined className="mr-2" />
                用户名
              </span>
              <span className="font-medium">{profile.username}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500 flex items-center">
                <MailOutlined className="mr-2" />
                邮箱
              </span>
              <span className="font-medium">{profile.email}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500 flex items-center">
                <MobileOutlined className="mr-2" />
                手机号
              </span>
              <span className="font-medium">{profile.phone || '-'}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500 flex items-center">
                <GroupOutlined className="mr-2" />
                部门
              </span>
              <span className="font-medium">{profile.department || '-'}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-500 flex items-center">
                <DatabaseOutlined className="mr-2" />
                职位
              </span>
              <span className="font-medium">{profile.position || '-'}</span>
            </div>
          </div>
        )}
      </Card>

      <Card title="账户信息" className="mt-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">账户状态</span>
            <span className={`font-medium ${profile.status === 'ACTIVE' ? 'text-green-500' : 'text-red-500'}`}>
              {profile.status === 'ACTIVE' ? '正常' : '禁用'}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">角色</span>
            <span className="font-medium">{profile.role === 'ADMIN' ? '管理员' : '普通用户'}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">创建时间</span>
            <span className="font-medium">{dayjs(profile.createdAt).format('YYYY-MM-DD HH:mm:ss')}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-gray-500">最后更新</span>
            <span className="font-medium">{dayjs(profile.updatedAt).format('YYYY-MM-DD HH:mm:ss')}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default Profile;