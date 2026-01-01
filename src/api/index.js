import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
  timeout: 10000
})

// 一言API
export const getHitokoto = async () => {
  try {
    const response = await axios.get('https://v1.hitokoto.cn/?c=d&c=i&c=k')
    return response.data.hitokoto || '今天也要好好吃饭哦~'
  } catch (error) {
    return '今天也要好好吃饭哦~'
  }
}

// 菜品相关API
export const getCategories = async () => {
  const response = await api.get('/categories')
  return response.data
}

export const getDishes = async (categoryId = null) => {
  const params = categoryId ? { categoryId } : {}
  const response = await api.get('/dishes', { params })
  return response.data
}

export const getDishById = async (id) => {
  const response = await api.get(`/dishes/${id}`)
  return response.data
}

// AI建议API
export const getAISuggestion = async (dishName, apiKey) => {
  if (!apiKey) {
    throw new Error('请先配置AI API Key')
  }
  
  try {
    // 优先尝试通过后端API调用（如果后端支持）
    try {
      const response = await api.post('/ai/suggestion', {
        dishName,
        apiKey
      })
      return response.data.suggestion || response.data
    } catch (backendError) {
      // 如果后端不支持，则直接调用OpenAI API
      console.log('后端AI接口不可用，使用直接调用方式')
    }
    
    // 直接调用OpenAI API（需要前端配置CORS或使用代理）
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: '你是一位营养师和美食专家，请提供关于菜品的建议和健康建议。'
        },
        {
          role: 'user',
          content: `请提供关于"${dishName}"这道菜的建议和健康建议，包括：1. 菜品特点 2. 营养价值 3. 健康建议 4. 适合人群`
        }
      ],
      max_tokens: 500
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    })
    
    return response.data.choices[0].message.content
  } catch (error) {
    console.error('AI建议获取失败:', error)
    throw new Error('获取AI建议失败，请检查API Key是否正确或网络连接')
  }
}

// 订单相关API
export const createOrder = async (orderData) => {
  const response = await api.post('/orders', orderData)
  return response.data
}

// 微信订阅消息
export const sendWechatNotification = async (orderId) => {
  const response = await api.post(`/orders/${orderId}/notify`)
  return response.data
}

export default api

