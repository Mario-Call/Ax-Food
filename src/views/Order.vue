<template>
  <div class="order-page">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="container">
        <div class="header-content">
          <button class="back-btn" @click="$router.back()">← 返回</button>
          <h1 class="page-title">提交订单</h1>
          <div class="placeholder"></div>
        </div>
      </div>
    </header>

    <main class="order-content">
      <div class="container">
        <div v-if="cartStore.items.length === 0" class="empty-order">
          <p>购物车是空的，无法提交订单</p>
          <router-link to="/menu" class="btn btn-primary">去点餐</router-link>
        </div>

        <div v-else>
          <!-- 订单商品列表 -->
          <div class="order-items card">
            <h3 class="section-title">订单商品</h3>
            <div class="items-list">
              <div 
                v-for="item in cartStore.items" 
                :key="item.id" 
                class="order-item"
              >
                <span class="item-name">{{ item.name }}</span>
                <span class="item-quantity">x{{ item.quantity }}</span>
                <span class="item-price">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
              </div>
            </div>
            <div class="order-total">
              <span class="total-label">合计：</span>
              <span class="total-price">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
            </div>
          </div>

          <!-- 备注信息 -->
          <div class="order-notes card">
            <h3 class="section-title">备注信息</h3>
            <textarea 
              v-model="notes" 
              placeholder="请输入备注信息（选填）"
              class="notes-input"
              rows="4"
            ></textarea>
          </div>

          <!-- 订单信息汇总 -->
          <div class="order-summary card">
            <h3 class="section-title">订单信息</h3>
            <div class="summary-info">
              <div class="info-row">
                <span class="info-label">订单编号</span>
                <span class="info-value">{{ orderId }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">下单时间</span>
                <span class="info-value">{{ orderTime }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">商品数量</span>
                <span class="info-value">{{ cartStore.totalCount }} 件</span>
              </div>
              <div class="info-row">
                <span class="info-label">订单金额</span>
                <span class="info-value total">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <!-- 提交按钮 -->
          <button 
            class="btn btn-primary submit-btn" 
            @click="submitOrder"
            :disabled="submitting"
          >
            {{ submitting ? '提交中...' : '提交订单' }}
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { createOrder, sendWechatNotification } from '../api'

const router = useRouter()
const cartStore = useCartStore()

const notes = ref('')
const submitting = ref(false)
const orderId = ref('')
const orderTime = ref('')

const generateOrderId = () => {
  return 'ORD' + Date.now().toString(36).toUpperCase()
}

const formatTime = () => {
  const now = new Date()
  return now.toLocaleString('zh-CN')
}

const submitOrder = async () => {
  if (submitting.value) return

  submitting.value = true
  try {
    const orderData = {
      items: cartStore.items,
      totalPrice: cartStore.totalPrice,
      totalCount: cartStore.totalCount,
      notes: notes.value,
      orderId: orderId.value,
      orderTime: orderTime.value
    }

    // 提交订单
    const result = await createOrder(orderData)
    
    // 发送微信订阅消息通知
    try {
      await sendWechatNotification(result.id || orderId.value)
    } catch (error) {
      console.error('发送微信通知失败:', error)
      // 通知失败不影响订单提交
    }

    alert('订单提交成功！')
    
    // 清空购物车
    cartStore.clearCart()
    
    // 返回首页
    router.push('/')
  } catch (error) {
    console.error('提交订单失败:', error)
    alert('订单提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  orderId.value = generateOrderId()
  orderTime.value = formatTime()
})
</script>

<style lang="scss" scoped>
.order-page {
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

    .placeholder {
      width: 40px;
    }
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
}

.order-content {
  padding: 24px 0;
}

.empty-order {
  text-align: center;
  padding: 80px 20px;

  p {
    font-size: 18px;
    color: var(--text-secondary);
    margin-bottom: 24px;
  }
}

.order-items,
.order-notes,
.order-summary {
  margin-bottom: 24px;

  .section-title {
    font-size: 18px;
    font-weight: bold;
    margin-bottom: 16px;
    color: var(--text-primary);
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border-color);
  }
}

.order-items {
  .items-list {
    margin-bottom: 16px;

    .order-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid var(--border-color);

      &:last-child {
        border-bottom: none;
      }

      .item-name {
        flex: 1;
        color: var(--text-primary);
      }

      .item-quantity {
        color: var(--text-secondary);
        margin: 0 16px;
      }

      .item-price {
        color: var(--primary-color);
        font-weight: bold;
        min-width: 80px;
        text-align: right;
      }
    }
  }

  .order-total {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 16px;
    border-top: 2px solid var(--border-color);

    .total-label {
      font-size: 18px;
      font-weight: bold;
      color: var(--text-primary);
    }

    .total-price {
      font-size: 24px;
      font-weight: bold;
      color: var(--primary-color);
    }
  }
}

.order-notes {
  .notes-input {
    width: 100%;
    padding: 12px;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background-color: var(--bg-color);
    color: var(--text-primary);
    font-size: 14px;
    font-family: inherit;
    resize: vertical;
    transition: border-color 0.3s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-color);
    }

    &::placeholder {
      color: var(--text-secondary);
    }
  }
}

.order-summary {
  .summary-info {
    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid var(--border-color);

      &:last-child {
        border-bottom: none;
      }

      .info-label {
        font-size: 14px;
        color: var(--text-secondary);
      }

      .info-value {
        font-size: 16px;
        color: var(--text-primary);
        font-weight: 500;

        &.total {
          font-size: 20px;
          font-weight: bold;
          color: var(--primary-color);
        }
      }
    }
  }
}

.submit-btn {
  width: 100%;
  padding: 16px;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 24px;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}
</style>


