# LogVista Backend

日志管理系统后端服务，基于 Spring Boot 构建，提供日志采集、存储、查询、分析和告警功能。

## 技术栈

- **框架**: Spring Boot 3.2.x
- **数据库**: MySQL 8.0+ / SQLite (开发环境)
- **缓存**: Redis 7.0+
- **ORM**: MyBatis 3.5.x
- **API 文档**: Knife4j (Swagger 3.0)
- **认证**: JWT

## 功能特性

### 核心功能
- **日志管理**: 日志采集、存储、查询、分页展示
- **日志分析**: 日志趋势统计、级别分布、来源分布
- **告警系统**: 自定义告警规则、多渠道通知(邮件/Webhook/短信)
- **用户管理**: 用户注册、登录、权限管理
- **系统设置**: 系统配置管理

### 告警功能
- 支持按日志级别、关键词、服务筛选
- 自定义时间窗口和阈值
- 多渠道通知：邮件、Webhook、短信
- 告警去重和频率控制
- 告警历史记录

## 项目结构

```
src/main/java/com/example/logvista/
├── config/          # 配置类
│   ├── AlertConfig.java       # 告警配置
│   ├── AlertMonitorConfig.java # 告警监控配置
│   ├── CorsConfig.java        # CORS配置
│   ├── RedisConfig.java       # Redis配置
│   ├── SecurityConfig.java    # 安全配置
│   └── ...
├── controller/      # 控制器
│   ├── LogController.java     # 日志管理
│   ├── AlertController.java   # 告警触发
│   ├── AlertRuleController.java # 告警规则
│   ├── DashboardController.java # 仪表盘统计
│   ├── UserController.java    # 用户管理
│   └── SystemSettingController.java # 系统设置
├── service/         # 服务层
│   ├── LogService.java        # 日志服务
│   ├── AlertRuleService.java  # 告警规则服务
│   ├── AlertMonitorService.java # 告警监控服务
│   └── impl/                  # 服务实现
├── mapper/          # MyBatis Mapper
├── entity/          # 实体类
├── dto/             # 数据传输对象
├── security/        # 安全相关
└── exception/       # 异常处理
```

## 数据库表结构

| 表名 | 说明 |
|------|------|
| logs | 日志记录表 |
| alert_rules | 告警规则表 |
| alert_history | 告警历史表 |
| users | 用户表 |
| log_sources | 日志来源表 |
| system_settings | 系统设置表 |

## API 接口

### 日志管理
- `GET /api/logs` - 查询日志列表
- `GET /api/logs/{id}` - 获取日志详情
- `POST /api/logs/batch` - 批量创建日志

### 仪表盘统计
- `GET /api/dashboard/stats` - 获取仪表盘统计数据
- `GET /api/dashboard/stats/log-trend` - 日志趋势
- `GET /api/dashboard/stats/error-trend` - 错误率趋势
- `GET /api/dashboard/stats/severity-distribution` - 级别分布
- `GET /api/dashboard/stats/source-distribution` - 来源分布

### 告警管理
- `GET /api/alert-rules` - 获取告警规则列表
- `POST /api/alert-rules` - 创建告警规则
- `PUT /api/alert-rules/{id}` - 更新告警规则
- `DELETE /api/alert-rules/{id}` - 删除告警规则
- `POST /api/alerts/trigger/{ruleId}` - 手动触发告警

### 系统设置
- `GET /api/settings/{category}` - 获取设置
- `PUT /api/settings/{category}` - 保存设置

## 配置说明

在 `application.yml` 中配置：

```yaml
server:
  port: 8080

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/log_vista
    username: admin
    password: password
  redis:
    host: localhost
    port: 6379

alert:
  monitor:
    enabled: true
    interval: 10000
  email:
    enabled: true
    from: alerts@example.com
  webhook:
    enabled: true
    url: https://your-webhook-url.com
  sms:
    enabled: false
    api-url: https://sms-api.example.com
```

## 启动方式

### 开发环境
```bash
cd log-vista-backend
mvn spring-boot:run
```

### 登录账户

系统启动后，默认创建以下测试账户：

| 用户名 | 密码 | 角色 | 邮箱 |
|--------|------|------|------|
| admin | LogVista@2024 | 超级管理员 | admin@example.com |
| user | LogVista@2024 | 普通用户 | user@example.com |

### 生产环境
```bash
mvn clean package
java -jar target/log-vista-backend-1.0.0.jar
```

### 访问地址
- API 服务: http://localhost:8080
- Swagger 文档: http://localhost:8080/doc.html

## 告警通知配置

### 邮件通知
需要配置 SMTP 服务器：
```yaml
spring:
  mail:
    host: smtp.qq.com
    port: 465
    username: your-email@qq.com
    password: your-password
```

### Webhook 通知
配置 Webhook URL：
```yaml
alert:
  webhook:
    url: https://your-webhook-endpoint.com
```

### 短信通知
配置短信 API：
```yaml
alert:
  sms:
    api-url: https://sms-api.example.com/send
    api-key: your-api-key
```