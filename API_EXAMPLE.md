# 后端API接口说明

本文档说明前端应用需要调用的后端API接口规范。

## 基础配置

- Base URL: `http://localhost:3001/api` (可在环境变量中配置)
- 请求格式: JSON
- 响应格式: JSON

## 接口列表

### 1. 获取分类列表

**请求**
```
GET /api/categories
```

**响应**
```json
[
  {
    "id": 1,
    "name": "热菜"
  },
  {
    "id": 2,
    "name": "凉菜"
  },
  {
    "id": 3,
    "name": "汤品"
  }
]
```

### 2. 获取菜品列表

**请求**
```
GET /api/dishes?categoryId=1
```

**查询参数**
- `categoryId` (可选): 分类ID，不传则返回所有菜品

**响应**
```json
[
  {
    "id": 1,
    "name": "红烧肉",
    "description": "经典家常菜，肥而不腻",
    "price": 38,
    "calories": 450,
    "categoryId": 1,
    "image": "https://example.com/image.jpg"
  },
  {
    "id": 2,
    "name": "凉拌黄瓜",
    "description": "清爽开胃，夏日必备",
    "price": 12,
    "calories": 30,
    "categoryId": 2
  }
]
```

### 3. 获取菜品详情

**请求**
```
GET /api/dishes/:id
```

**响应**
```json
{
  "id": 1,
  "name": "红烧肉",
  "description": "经典家常菜，肥而不腻，入口即化",
  "price": 38,
  "calories": 450,
  "categoryId": 1,
  "image": "https://example.com/image.jpg"
}
```

### 4. 创建订单

**请求**
```
POST /api/orders
Content-Type: application/json
```

**请求体**
```json
{
  "items": [
    {
      "id": 1,
      "name": "红烧肉",
      "price": 38,
      "calories": 450,
      "quantity": 2
    }
  ],
  "totalPrice": 76,
  "totalCount": 2,
  "notes": "少放盐",
  "orderId": "ORD1234567890",
  "orderTime": "2024-01-01 12:00:00"
}
```

**响应**
```json
{
  "id": 1,
  "orderId": "ORD1234567890",
  "status": "pending",
  "createdAt": "2024-01-01T12:00:00Z"
}
```

### 5. 发送微信订阅消息

**请求**
```
POST /api/orders/:id/notify
```

**响应**
```json
{
  "success": true,
  "message": "通知发送成功"
}
```

## 错误响应格式

所有接口在出错时应返回以下格式：

```json
{
  "error": "错误信息",
  "code": "ERROR_CODE"
}
```

HTTP状态码应设置为相应的错误码（400, 404, 500等）。

## 微信订阅消息配置

微信订阅消息需要在后端配置以下信息：

1. 小程序AppID和AppSecret
2. 订阅消息模板ID
3. 用户OpenID（需要用户授权）

订阅消息模板示例：
- 模板标题：新订单通知
- 模板内容：
  - 订单编号：{{orderId}}
  - 订单金额：{{totalPrice}}元
  - 下单时间：{{orderTime}}
  - 备注信息：{{notes}}

## 数据库设计建议

### categories 表
- id (主键)
- name (分类名称)
- sort (排序)

### dishes 表
- id (主键)
- name (菜品名称)
- description (描述)
- price (价格)
- calories (卡路里)
- categoryId (分类ID)
- image (图片URL)
- createdAt (创建时间)
- updatedAt (更新时间)

### orders 表
- id (主键)
- orderId (订单编号)
- items (订单商品，JSON格式)
- totalPrice (总价)
- totalCount (总数量)
- notes (备注)
- status (订单状态)
- createdAt (创建时间)
- updatedAt (更新时间)


