# LogVista Frontend

日志管理系统前端页面，基于 React + Ant Design 构建，提供日志查看、分析、告警管理等功能。

## 技术栈

- **框架**: React 18
- **构建工具**: Vite 6.5.0
- **UI 组件库**: Ant Design 5.12.x
- **图表库**: Recharts
- **状态管理**: React Hooks
- **路由**: React Router
- **样式**: TailwindCSS 3
- **HTTP 客户端**: Axios

## 功能特性

### 核心功能
- **仪表盘**: 日志统计概览、趋势图表、实时数据
- **日志列表**: 分页展示、多条件筛选、关键词搜索
- **日志详情**: 完整日志信息展示、堆栈信息查看
- **告警管理**: 告警规则配置、告警历史记录
- **统计分析**: 日志级别分布、来源分布、错误率分析
- **系统设置**: 通用设置、通知设置、数据管理、安全设置

### 页面结构

| 页面 | 路径 | 说明 |
|------|------|------|
| 仪表盘 | `/dashboard` | 日志统计概览、趋势图表 |
| 日志列表 | `/logs` | 日志查询、筛选、分页 |
| 日志详情 | `/logs/{id}` | 日志详细信息 |
| 日志来源 | `/sources` | 日志来源管理 |
| 统计分析 | `/statistics` | 日志统计分析 |
| 告警管理 | `/alerts` | 告警规则、历史记录 |
| 用户管理 | `/users` | 用户列表、权限管理 |
| 系统设置 | `/settings` | 系统配置管理 |

## 项目结构

```
src/
├── api/             # API 接口定义
│   └── index.js     # 所有后端接口封装
├── components/      # 公共组件
│   ├── charts/      # 图表组件
│   │   ├── LogTrendChart.jsx      # 日志趋势图
│   │   ├── ErrorTrendChart.jsx    # 错误率趋势图
│   │   ├── SeverityPieChart.jsx   # 级别分布图
│   │   └── SourceDistributionChart.jsx # 来源分布图
│   └── MainLayout.jsx # 主布局组件
├── pages/           # 页面组件
│   ├── Dashboard.jsx      # 仪表盘
│   ├── LogList.jsx        # 日志列表
│   ├── LogDetail.jsx      # 日志详情
│   ├── LogSources.jsx     # 日志来源
│   ├── Statistics.jsx     # 统计分析
│   ├── Alerts.jsx         # 告警管理
│   ├── UserManagement.jsx # 用户管理
│   └── Settings.jsx       # 系统设置
├── utils/           # 工具函数
│   └── dateFormatter.js   # 日期格式化
├── App.jsx          # 根组件
├── main.jsx         # 入口文件
└── index.css        # 全局样式
```

## 快速开始

### 安装依赖
```bash
cd log-vista
npm install
```

### 开发模式
```bash
npm run dev
```

### 生产构建
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 配置说明

### API 地址配置

在 `src/api/index.js` 中配置后端 API 地址：

```javascript
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
```

### 环境变量

创建 `.env` 文件：

```env
VITE_API_URL=http://localhost:8080/api
```

## 页面功能说明

### 仪表盘
- 日志统计卡片（总数、错误数、警告数、今日新增）
- 日志趋势图（支持今日/昨日/近7天/近30天）
- 错误率趋势图
- 日志级别分布饼图
- 日志来源分布排行
- 最新日志列表

### 日志列表
- 多条件筛选（服务、级别、时间范围）
- 关键词搜索
- 分页展示
- 快速查看详情
- 日志级别颜色标识

### 日志详情
- 日志基本信息展示
- 详细信息和堆栈信息
- 横向/纵向滚动支持
- 相关日志关联查看

### 告警管理
- 告警规则列表
- 规则创建/编辑/删除
- 通知渠道配置（邮件、Webhook、短信）
- 告警历史记录查看

### 系统设置
- 通用设置（系统名称、描述、logo）
- 通知设置（邮件配置、收件人）
- 数据管理（日志保留天数、自动清理）
- 安全设置（IP白名单、登录限制）

## 技术亮点

- **响应式设计**: 适配不同屏幕尺寸
- **实时数据**: 支持自动刷新获取最新数据
- **图表可视化**: 丰富的数据展示方式
- **性能优化**: 使用 React Hooks 进行状态管理
- **错误处理**: 完善的错误捕获和提示

## 登录账户

系统默认创建以下测试账户：

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | LogVista@2024 | 超级管理员 |
| user | LogVista@2024 | 普通用户 |

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 许可证

MIT License