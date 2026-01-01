<template>
  <div class="cart-page">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="container">
        <div class="header-content">
          <button class="back-btn" @click="$router.back()">← 返回</button>
          <h1 class="page-title">购物车</h1>
          <div class="placeholder"></div>
        </div>
      </div>
    </header>

    <main class="cart-content">
      <div class="container">
        <div v-if="cartStore.items.length === 0" class="empty-cart">
          <div class="empty-icon">🛒</div>
          <p class="empty-text">购物车是空的</p>
          <router-link to="/menu" class="btn btn-primary">去点餐</router-link>
        </div>

        <div v-else>
          <!-- 购物车列表 -->
          <div class="cart-items">
            <div 
              v-for="item in cartStore.items" 
              :key="item.id" 
              class="cart-item card"
            >
              <div class="item-info">
                <h3 class="item-name">{{ item.name }}</h3>
                <p class="item-desc">{{ item.description }}</p>
                <div class="item-meta">
                  <span class="item-calories">🔥 {{ item.calories || 0 }} 卡</span>
                  <span class="item-price">¥{{ item.price || 0 }}</span>
                </div>
              </div>

              <div class="item-controls">
                <div class="quantity-controls">
                  <button 
                    class="quantity-btn" 
                    @click="decreaseQuantity(item.id)"
                  >
                    -
                  </button>
                  <span class="quantity-value">{{ item.quantity }}</span>
                  <button 
                    class="quantity-btn" 
                    @click="increaseQuantity(item.id)"
                  >
                    +
                  </button>
                </div>
                <button 
                  class="remove-btn" 
                  @click="removeItem(item.id)"
                >
                  删除
                </button>
              </div>
            </div>
          </div>

          <!-- 购物车汇总 -->
          <div class="cart-summary card">
            <div class="summary-row">
              <span class="summary-label">商品总数</span>
              <span class="summary-value">{{ cartStore.totalCount }} 件</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">总金额</span>
              <span class="summary-value total-price">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
            </div>
          </div>

          <!-- 结算按钮 -->
          <button 
            class="btn btn-primary checkout-btn" 
            @click="goToCheckout"
          >
            去结算
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'

const router = useRouter()
const cartStore = useCartStore()

const increaseQuantity = (dishId) => {
  const item = cartStore.items.find(item => item.id === dishId)
  if (item) {
    cartStore.updateQuantity(dishId, item.quantity + 1)
  }
}

const decreaseQuantity = (dishId) => {
  const item = cartStore.items.find(item => item.id === dishId)
  if (item) {
    cartStore.updateQuantity(dishId, item.quantity - 1)
  }
}

const removeItem = (dishId) => {
  if (confirm('确定要删除这个商品吗？')) {
    cartStore.removeItem(dishId)
  }
}

const goToCheckout = () => {
  router.push('/order')
}
</script>

<style lang="scss" scoped>
.cart-page {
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

.cart-content {
  padding: 24px 0;
}

.empty-cart {
  text-align: center;
  padding: 80px 20px;

  .empty-icon {
      font-size: 64px;
      margin-bottom: 16px;
    }

  .empty-text {
    font-size: 18px;
    color: var(--text-secondary);
    margin-bottom: 24px;
  }
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;

  .cart-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;

    .item-info {
      flex: 1;

      .item-name {
        font-size: 18px;
        font-weight: bold;
        margin-bottom: 8px;
        color: var(--text-primary);
      }

      .item-desc {
        font-size: 14px;
        color: var(--text-secondary);
        margin-bottom: 8px;
      }

      .item-meta {
        display: flex;
        gap: 16px;
        font-size: 14px;

        .item-calories {
          color: var(--text-secondary);
        }

        .item-price {
          color: var(--primary-color);
          font-weight: bold;
        }
      }
    }

    .item-controls {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 12px;

      .quantity-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        border: 1px solid var(--border-color);
        border-radius: 8px;
        padding: 4px;

        .quantity-btn {
          width: 32px;
          height: 32px;
          border: none;
          background-color: var(--secondary-color);
          color: var(--text-primary);
          border-radius: 4px;
          cursor: pointer;
          font-size: 18px;
          transition: all 0.3s ease;

          &:hover {
            background-color: var(--primary-color);
            color: white;
          }
        }

        .quantity-value {
          min-width: 40px;
          text-align: center;
          font-weight: bold;
          color: var(--text-primary);
        }
      }

      .remove-btn {
        padding: 6px 12px;
        border: 1px solid var(--border-color);
        background-color: transparent;
        color: var(--text-secondary);
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.3s ease;

        &:hover {
          border-color: #dc3545;
          color: #dc3545;
        }
      }
    }
  }
}

.cart-summary {
  margin-bottom: 24px;

  .summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid var(--border-color);

    &:last-child {
      border-bottom: none;
    }

    .summary-label {
      font-size: 16px;
      color: var(--text-primary);
    }

    .summary-value {
      font-size: 18px;
      font-weight: bold;
      color: var(--text-primary);

      &.total-price {
        font-size: 24px;
        color: var(--primary-color);
      }
    }
  }
}

.checkout-btn {
  width: 100%;
  padding: 16px;
  font-size: 18px;
  font-weight: bold;
}

@media (max-width: 768px) {
  .cart-item {
    flex-direction: column;
    align-items: flex-start;

    .item-controls {
      width: 100%;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>


