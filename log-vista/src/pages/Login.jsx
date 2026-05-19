import React, { useState } from 'react';
import { Card, Form, Input, Button, message, Tabs } from 'antd';
import { LockOutlined, UserOutlined, MailOutlined, UserAddOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useSystemSettings } from '../hooks/useSystemSettings';
import Logo from '../components/Logo';

function Login({ onLogin }) {
  const navigate = useNavigate();
  const { settings } = useSystemSettings();
  const [activeTab, setActiveTab] = useState('login');
  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      const data = await api.auth.login(values);
      localStorage.setItem('token', data.token);
      if (data.user && data.user.id) {
        localStorage.setItem('userId', data.user.id.toString());
      }
      message.success('登录成功');
      if (onLogin) {
        onLogin();
      }
      navigate('/dashboard');
    } catch (error) {
      message.error(error.message || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values) => {
    setLoading(true);
    try {
      await api.auth.register(values);
      message.success('注册成功，请登录');
      setActiveTab('login');
      registerForm.resetFields();
    } catch (error) {
      message.error(error.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    {
      key: 'login',
      label: (
        <span className="flex items-center gap-2">
          <UserOutlined />
          登录
        </span>
      ),
    },
    {
      key: 'register',
      label: (
        <span className="flex items-center gap-2">
          <UserAddOutlined />
          注册
        </span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <Logo size="xl" showText={true} text={settings.systemName || 'LogVista'} className="mx-auto mb-4" />
          <p className="text-gray-500 mt-2">日志监控系统</p>
        </div>

        <Card className="shadow-lg rounded-2xl border-none">
          <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabs} className="mb-6" />

          {activeTab === 'login' ? (
            <Form
              form={loginForm}
              layout="vertical"
              onFinish={handleLogin}
              className="space-y-6"
            >
              <Form.Item
                name="username"
                label="用户名"
                rules={[
                  { required: true, message: '请输入用户名' },
                  { min: 3, message: '用户名至少需要3个字符' },
                ]}
              >
                <Input
                  prefix={<UserOutlined className="text-gray-400" />}
                  placeholder="请输入用户名"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="密码"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, message: '密码至少需要6个字符' },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined className="text-gray-400" />}
                  placeholder="请输入密码"
                  size="large"
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={loading}
                  className="w-full h-12 text-base"
                >
                  登录
                </Button>
              </Form.Item>
            </Form>
          ) : (
            <Form
              form={registerForm}
              layout="vertical"
              onFinish={handleRegister}
              className="space-y-6"
            >
              <Form.Item
                name="username"
                label="用户名"
                rules={[
                  { required: true, message: '请输入用户名' },
                  { min: 3, message: '用户名至少需要3个字符' },
                ]}
              >
                <Input
                  prefix={<UserOutlined className="text-gray-400" />}
                  placeholder="请输入用户名"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="email"
                label="邮箱"
                rules={[
                  { required: true, message: '请输入邮箱' },
                  { type: 'email', message: '请输入有效的邮箱地址' },
                ]}
              >
                <Input
                  prefix={<MailOutlined className="text-gray-400" />}
                  placeholder="请输入邮箱"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="密码"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 6, message: '密码至少需要6个字符' },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined className="text-gray-400" />}
                  placeholder="请输入密码"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="确认密码"
                dependencies={['password']}
                rules={[
                  { required: true, message: '请确认密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('两次输入的密码不一致'));
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined className="text-gray-400" />}
                  placeholder="请再次输入密码"
                  size="large"
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={loading}
                  className="w-full h-12 text-base"
                >
                  注册
                </Button>
              </Form.Item>
            </Form>
          )}
        </Card>

        <div className="text-center mt-6 text-gray-400 text-sm">
          <p>© 2024 LogVista. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
