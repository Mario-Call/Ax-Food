<template>
  <div class="dish-detail-page">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="container">
        <div class="header-content">
          <button class="back-btn" @click="$router.back()">← 返回</button>
          <h1 class="page-title">菜品详情</h1>
          <router-link to="/cart" class="cart-icon">
            🛒
            <span v-if="cartStore.totalCount > 0" class="cart-badge">{{ cartStore.totalCount }}</span>
          </router-link>
        </div>
      </div>
    </header>

    <main class="detail-content" v-if="dish">
      <div class="container">
        <!-- 菜品图片 -->
        <div class="dish-image-section" v-if="dish.image">
          <img :src="dish.image" :alt="dish.name" />
        </div>

        <!-- 菜品信息 -->
        <div class="dish-info card">
          <h2 class="dish-name">{{ dish.name }}</h2>
          <p class="dish-description">{{ dish.description }}</p>
          
          <div class="dish-meta">
            <div class="meta-item">
              <span class="meta-label">价格</span>
              <span class="meta-value price">¥{{ dish.price || 0 }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">热量</span>
              <span class="meta-value calories">🔥 {{ dish.calories || 0 }} 卡路里</span>
            </div>
          </div>

          <!-- 数量选择 -->
          <div class="quantity-section">
            <label>数量：</label>
            <div class="quantity-controls">
              <button class="quantity-btn" @click="decreaseQuantity">-</button>
              <input 
                type="number" 
                v-model.number="quantity" 
                min="1" 
                class="quantity-input"
              />
              <button class="quantity-btn" @click="increaseQuantity">+</button>
            </div>
          </div>

          <!-- 添加到购物车 -->
          <button class="btn btn-primary add-to-cart-btn" @click="addToCart">
            加入购物车
          </button>
        </div>

        <!-- AI建议区域 -->
        <div class="ai-suggestion-section card">
          <div class="section-header">
            <h3>AI健康建议</h3>
            <button class="config-btn" @click="showConfig = !showConfig">
              ⚙️ 配置
            </button>
          </div>

          <!-- API Key配置 -->
          <div v-if="showConfig" class="config-panel">
            <input 
              type="text" 
              v-model="apiKey" 
              placeholder="请输入AI API Key"
              class="api-key-input"
            />
            <button class="btn btn-primary btn-small" @click="saveApiKey">
              保存
            </button>
          </div>

          <!-- AI建议内容 -->
          <div v-if="loadingAI" class="ai-loading">AI正在思考中...</div>
          <div v-else-if="aiSuggestion" class="ai-content">
            <div class="ai-text" v-html="formatAISuggestion(aiSuggestion)"></div>
            <button class="btn btn-secondary btn-small" @click="loadAISuggestion">
              刷新建议
            </button>
          </div>
          <div v-else class="ai-placeholder">
            <p>点击下方按钮获取AI健康建议</p>
            <button class="btn btn-primary" @click="loadAISuggestion">
              获取AI建议
            </button>
          </div>
        </div>
      </div>
    </main>

    <div v-else class="loading">加载中...</div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { getDishById, getAISuggestion } from '../api'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const dish = ref(null)
const quantity = ref(1)
const showConfig = ref(false)
const apiKey = ref(localStorage.getItem('ai_api_key') || '')
const aiSuggestion = ref('')
const loadingAI = ref(false)

const loadDish = async () => {
  try {
    dish.value = await getDishById(route.params.id)
  } catch (error) {
    console.error('加载菜品失败:', error)
    // 使用示例数据
    dish.value = {
      id: parseInt(route.params.id),
      name: '红烧肉',
      description: '经典家常菜，肥而不腻，入口即化',
      price: 38,
      calories: 450,
      categoryId: 2
    }
  }
}

const increaseQuantity = () => {
  quantity.value++
}

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

const addToCart = () => {
  for (let i = 0; i < quantity.value; i++) {
    cartStore.addItem(dish.value)
  }
  alert(`已添加 ${quantity.value} 份 ${dish.value.name} 到购物车`)
  quantity.value = 1
}

const saveApiKey = () => {
  localStorage.setItem('ai_api_key', apiKey.value)
  alert('API Key已保存')
  showConfig.value = false
}

const loadAISuggestion = async () => {
  if (!apiKey.value) {
    alert('请先配置AI API Key')
    showConfig.value = true
    return
  }

  loadingAI.value = true
  try {
    aiSuggestion.value = await getAISuggestion(dish.value.name, apiKey.value)
  } catch (error) {
    console.error('获取AI建议失败:', error)
    // 使用示例建议
    aiSuggestion.value = `关于"${dish.value.name}"的健康建议：

1. 菜品特点：
${dish.value.name}是一道经典的家常菜，口感丰富，营养均衡。

2. 营养价值：
- 富含蛋白质和多种维生素
- 热量：${dish.value.calories}卡路里/份
- 适合适量食用

3. 健康建议：
- 建议搭配蔬菜一起食用，营养更均衡
- 控制食用量，避免过量摄入
- 适合作为正餐的主菜

4. 适合人群：
- 一般人群均可食用
- 注意控制热量摄入的人群建议适量食用`
  } finally {
    loadingAI.value = false
  }
}

const formatAISuggestion = (text) => {
  // 简单的格式化，将换行转换为<br>
  return text.replace(/\n/g, '<br>')
}

onMounted(() => {
  loadDish()
})
</script>

<style lang="scss" scoped>
.dish-detail-page {
  min-height: 100vh;
}

.header {
  background-color: var(--bg-color);
  box-shadow: var(--shadow);
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 16px 0;

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .back-btn {
    background: none;
    border: none;
    font-size: 16px;
    color: var(--text-primary);
    cursor: pointer;
    padding: 8px;
  }

  .page-title {
    font-size: 20px;
    font-weight: bold;
    margin: 0;
    color: var(--text-primary);
  }

  .cart-icon {
    position: relative;
    font-size: 24px;
    text-decoration: none;
    color: var(--text-primary);

    .cart-badge {
      position: absolute;
      top: -8px;
      right: -8px;
      background-color: var(--primary-color);
      color: white;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: bold;
    }
  }
}

.detail-content {
  padding: 24px 0;
}

.dish-image-section {
  width: 100%;
  height: 300px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
  background-color: var(--secondary-color);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.dish-info {
  margin-bottom: 24px;

  .dish-name {
    font-size: 28px;
    margin-bottom: 12px;
    color: var(--text-primary);
  }

  .dish-description {
    font-size: 16px;
    color: var(--text-secondary);
    margin-bottom: 24px;
    line-height: 1.6;
  }

  .dish-meta {
    display: flex;
    gap: 32px;
    margin-bottom: 24px;
    padding-bottom: 24px;
    border-bottom: 1px solid var(--border-color);

    .meta-item {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .meta-label {
        font-size: 14px;
        color: var(--text-secondary);
      }

      .meta-value {
        font-size: 20px;
        font-weight: bold;

        &.price {
          color: var(--primary-color);
        }

        &.calories {
          color: var(--text-primary);
        }
      }
    }
  }

  .quantity-section {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;

    label {
      font-size: 16px;
      color: var(--text-primary);
    }

    .quantity-controls {
      display: flex;
      align-items: center;
      gap: 8px;

      .quantity-btn {
        width: 36px;
        height: 36px;
        border: 1px solid var(--border-color);
        background-color: var(--bg-color);
        color: var(--text-primary);
        border-radius: 8px;
        cursor: pointer;
        font-size: 18px;
        transition: all 0.3s ease;

        &:hover {
          background-color: var(--secondary-color);
          border-color: var(--primary-color);
        }
      }

      .quantity-input {
        width: 60px;
        height: 36px;
        text-align: center;
        border: 1px solid var(--border-color);
        border-radius: 8px;
        background-color: var(--bg-color);
        color: var(--text-primary);
        font-size: 16px;
      }
    }
  }

  .add-to-cart-btn {
    width: 100%;
    padding: 16px;
    font-size: 18px;
  }
}

.ai-suggestion-section {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    h3 {
      font-size: 20px;
      color: var(--text-primary);
      margin: 0;
    }

    .config-btn {
      background: none;
      border: none;
      font-size: 18px;
      cursor: pointer;
      padding: 8px;
      color: var(--text-secondary);
      transition: color 0.3s ease;

      &:hover {
        color: var(--primary-color);
      }
    }
  }

  .config-panel {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
    padding: 16px;
    background-color: var(--secondary-color);
    border-radius: 8px;

    .api-key-input {
      flex: 1;
      padding: 12px;
      border: 1px solid var(--border-color);
      border-radius: 8px;
      background-color: var(--bg-color);
      color: var(--text-primary);
      font-size: 14px;
    }
  }

  .ai-loading {
    text-align: center;
    padding: 24px;
    color: var(--text-secondary);
  }

  .ai-content {
    .ai-text {
      padding: 16px;
      background-color: var(--secondary-color);
      border-radius: 8px;
      margin-bottom: 16px;
      line-height: 1.8;
      color: var(--text-primary);
      white-space: pre-wrap;
    }
  }

  .ai-placeholder {
    text-align: center;
    padding: 24px;

    p {
      margin-bottom: 16px;
      color: var(--text-secondary);
    }
  }
}

.loading {
  text-align: center;
  padding: 48px;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .dish-image-section {
    height: 200px;
  }

  .dish-meta {
    flex-direction: column;
    gap: 16px;
  }
}
</style>


