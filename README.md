# LogVista - 日志管理平台

## 项目简介

LogVista 是一款企业级日志管理与分析平台，提供日志采集、存储、检索、分析和告警等全链路日志管理能力。该平台由三个核心组件组成：

- **log-vista**: 前端可视化展示平台
- **log-vista-backend**: 后端服务API
- **log-agent**: 日志采集Agent  项目地址：https://github.com/li-huibin/log_agent.git

## 技术栈

| 组件 | 技术 | 版本 |
|------|------|------|
| 前端框架 | React | 18.2.0 |
| 构建工具 | Vite | 5.0.0 |
| UI组件库 | Ant Design | 5.12.0 |
| 图表库 | Recharts | 2.10.3 |
| 后端框架 | Spring Boot | 3.2.x |
| 数据库 | MySQL | 8.0+ |
| 缓存 | Redis | 7.0+ |
| 日志采集 | Java Agent | 1.0.0 |

## 架构设计

### 整体架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        前端层 (log-vista)                       │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐   │
│  │  Dashboard │ │  Log List  │ │ Statistics │ │  Settings  │   │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     后端服务层 (log-vista-backend)               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────┐ │
│  │ Auth API │ │ Log API  │ │Alert API │ │User API  │ │Sys API│ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └───────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │   MySQL DB   │  │   Redis      │  │  Alert Queue │
    └──────────────┘  └──────────────┘  └──────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      日志采集层 (log-agent)                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐   │
│  │Log4j2拦截器│ │Logback拦截器│ │文件监控    │ │HTTP发送器  │   │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### 核心模块说明

#### 1. 前端模块 (log-vista)

| 模块 | 功能描述 |
|------|----------|
| Dashboard | 日志概览仪表盘，展示关键指标 |
| LogList | 日志列表查询与过滤 |
| LogDetail | 日志详情查看 |
| Statistics | 统计分析与可视化图表 |
| AlertGroups | 告警组管理 |
| Alerts | 告警规则配置 |
| Archive | 日志归档管理 |
| UserManagement | 用户管理 |
| Roles | 角色权限管理 |

#### 2. 后端模块 (log-vista-backend)

| 模块 | 功能描述 |
|------|----------|
| AuthController | 用户认证与JWT令牌管理 |
| LogController | 日志查询与检索API |
| AlertController | 告警规则与通知管理 |
| DashboardController | 仪表盘统计数据 |
| LogSourceController | 日志源管理 |
| SystemSettingController | 系统配置管理 |

#### 3. 日志采集模块 (log-agent)

| 模块 | 功能描述 |
|------|----------|
| Log4j2EventProcessor | Log4j2日志事件处理 |
| LogbackInterceptor | Logback日志拦截 |
| LogFileMonitor | 日志文件监控 |
| BatchSender | 批量发送日志 |
| TraceContext | 分布式追踪上下文 |
| TraceIdGenerator | TraceId生成器 |

## 快速开始

### 环境要求

- Java 21+
- Node.js 18+
- MySQL 8.0+
- Redis 7.0+

### 1. 启动后端服务

```bash
cd log-vista-backend
mvn spring-boot:run
```

后端服务默认运行在 `http://localhost:8080`

### 2. 启动前端服务

```bash
cd log-vista
npm install
npm run dev
```

前端服务默认运行在 `http://localhost:3000`

### 3. 配置日志采集Agent

在目标应用的启动参数中添加：

```bash
-javaagent:log-agent.jar="enabled=true;serverUrl=http://localhost:9000/api/logs;batchSize=50"
```
详细使用说明请参考：https://github.com/li-huibin/log_agent.git

## 项目结构

```
LogVista/
├── log-vista/                    # 前端项目
│   ├── src/
│   │   ├── api/                  # API调用
│   │   ├── components/           # 公共组件
│   │   ├── hooks/                # 自定义Hooks
│   │   ├── pages/                # 页面组件
│   │   └── utils/                # 工具函数
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── log-vista-backend/            # 后端项目
│   ├── src/main/java/com/lhb/logvista/
│   │   ├── controller/           # REST控制器
│   │   ├── service/              # 业务服务
│   │   ├── mapper/               # MyBatis映射
│   │   ├── entity/               # 数据库实体
│   │   ├── dto/                  # 数据传输对象
│   │   ├── config/               # 配置类
│   │   ├── security/             # 安全相关
│   │   └── exception/            # 异常处理
│   ├── src/main/resources/
│   │   ├── mapper/               # MyBatis XML
│   │   └── application.yml       # 应用配置
│   └── pom.xml
└── log-agent/                    # 日志采集Agent
    ├── src/main/java/com/logagent/
    │   ├── collector/            # 日志收集器
    │   ├── transformer/          # 字节码增强
    │   ├── sender/               # 日志发送器
    │   ├── trace/                # 分布式追踪
    │   ├── monitor/              # 文件监控
    │   └── config/               # 配置管理
    └── pom.xml
```

## 功能特性

### 日志采集
- ✅ Log4j2 日志拦截采集
- ✅ Logback 日志拦截采集
- ✅ 日志文件监控采集
- ✅ 分布式TraceId生成
- ✅ SpanId自动生成

### 日志管理
- ✅ 日志实时查询
- ✅ 多条件过滤
- ✅ 日志级别统计
- ✅ 时间范围查询
- ✅ 日志归档管理

### 可视化分析
- ✅ 日志趋势图表
- ✅ 级别分布饼图
- ✅ 来源分布统计
- ✅ 错误率趋势

### 告警系统
- ✅ 告警规则配置
- ✅ 多渠道通知（邮件/短信/Webhook）
- ✅ 告警组管理
- ✅ 告警历史记录

### 系统管理
- ✅ 用户管理
- ✅ 角色权限
- ✅ 菜单管理
- ✅ 系统设置

## API文档

启动后端服务后，访问以下地址查看API文档：

- **Swagger UI**: `http://localhost:8080/doc.html`

## 使用说明

### 登录系统

1. 访问 `http://localhost:3000`
2. 使用默认账号登录（需先配置数据库初始化数据）

### 查询日志

1. 进入日志列表页面
2. 设置查询条件（时间范围、级别、关键词等）
3. 点击查询按钮获取日志列表
4. 点击日志条目查看详情

### 配置告警规则

1. 进入告警规则页面
2. 点击新建告警规则
3. 设置告警条件（级别、关键词、频率等）
4. 配置通知方式

### 查看统计数据

1. 进入仪表盘页面
2. 查看实时统计图表
3. 切换时间范围查看趋势

## 配置说明

### 后端配置 (application.yml)

主要配置项：

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| server.port | 服务端口 | 8080 |
| spring.datasource.url | 数据库连接 | jdbc:mysql://localhost:3306/logvista |
| spring.redis.host | Redis地址 | localhost |
| jwt.secret | JWT密钥 | log-vista-jwt-secret-key |
| alert.monitor.interval | 告警检测间隔 | 10000ms |

### Agent配置 (agent-config.json)

```json
{
  "serverUrl": "http://localhost:8080/api/logs/batch",
  "batchSize": 100,
  "sendInterval": 5000,
  "redisHost": "localhost",
  "redisPort": 6379,
  "logSources": [
    {
      "name": "application",
      "path": "/var/log/*.log"
    }
  ]
}
```

## 许可证

MIT License

## 联系方式

- 作者: lihuibin
- 邮箱: 951755155@qq.com
- 博客: https://blog.lihuibin.top
