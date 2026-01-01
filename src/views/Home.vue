<template>
  <div class="home">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="container">
        <div class="header-content">
          <h1 class="logo">家庭煮夫</h1>
          <div class="header-actions">
            <button class="theme-toggle" @click="toggleTheme">
              {{ themeStore.isDark ? '☀️' : '🌙' }}
            </button>
            <router-link to="/cart" class="cart-icon">
              🛒
              <span v-if="cartStore.totalCount > 0" class="cart-badge">{{ cartStore.totalCount }}</span>
            </router-link>
          </div>
        </div>
      </div>
    </header>

    <!-- 一言文案 -->
    <section class="hitokoto-section">
      <div class="container">
        <div class="hitokoto-card card">
          <p class="hitokoto-text">{{ hitokoto }}</p>
          <button class="refresh-btn" @click="loadHitokoto">🔄</button>
        </div>
      </div>
    </section>

    <!-- 主要内容 -->
    <main class="main-content">
      <div class="container">
        <div class="welcome-section">
          <h2 class="welcome-title">欢迎使用家庭煮夫</h2>
          <p class="welcome-desc">阿夏点餐，专属小程序</p>
        </div>

        <div class="quick-actions">
          <router-link to="/menu" class="action-card card">
            <div class="action-icon">🍽️</div>
            <h3>浏览菜单</h3>
            <p>查看所有美味菜品</p>
          </router-link>

          <router-link to="/cart" class="action-card card">
            <div class="action-icon">🛒</div>
            <h3>购物车</h3>
            <p v-if="cartStore.totalCount > 0">{{ cartStore.totalCount }} 件商品</p>
            <p v-else>购物车是空的</p>
          </router-link>
        </div>

        <!-- 热门推荐 -->
        <section class="popular-section" v-if="popularDishes.length > 0">
          <h2 class="section-title">热门推荐</h2>
          <div class="dishes-grid">
            <div 
              v-for="dish in popularDishes" 
              :key="dish.id" 
              class="dish-card card"
              @click="goToDish(dish.id)"
            >
              <div class="dish-image" v-if="dish.image">
                <img :src="dish.image" :alt="dish.name" />
              </div>
              <div class="dish-info">
                <h3 class="dish-name">{{ dish.name }}</h3>
                <p class="dish-desc">{{ dish.description }}</p>
                <div class="dish-meta">
                  <span class="dish-calories">🔥 {{ dish.calories || 0 }} 卡</span>
                  <span class="dish-price">¥{{ dish.price || 0 }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useThemeStore } from '../stores/theme'
import { useCartStore } from '../stores/cart'
import { getHitokoto, getDishes } from '../api'

const router = useRouter()
const themeStore = useThemeStore()
const cartStore = useCartStore()

const hitokoto = ref('今天也要好好吃饭哦~')
const popularDishes = ref([])

const loadHitokoto = async () => {
  hitokoto.value = await getHitokoto()
}

const toggleTheme = () => {
  themeStore.toggleTheme()
}

const goToDish = (id) => {
  router.push(`/dish/${id}`)
}

onMounted(async () => {
  loadHitokoto()
  try {
    const dishes = await getDishes()
    popularDishes.value = dishes.slice(0, 6) // 显示前6个热门菜品
  } catch (error) {
    console.error('加载热门菜品失败:', error)
  }
})
</script>

<style lang="scss" scoped>
.home {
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

  .logo {
    font-size: 24px;
    font-weight: bold;
    color: var(--primary-color);
    margin: 0;
  }

  .header-actions {
    display: flex;
    gap: 16px;
    align-items: center;
  }

  .theme-toggle {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    padding: 8px;
    border-radius: 50%;
    transition: background-color 0.3s ease;

    &:hover {
      background-color: var(--secondary-color);
    }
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

.hitokoto-section {
  padding: 24px 0;
  background: linear-gradient(135deg, var(--primary-color) 0%, #6ab7ff 100%);
  color: white;

  .hitokoto-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);

    .hitokoto-text {
      flex: 1;
      font-size: 18px;
      line-height: 1.6;
      margin: 0;
    }

    .refresh-btn {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: white;
      padding: 8px 12px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 18px;
      margin-left: 16px;
      transition: background-color 0.3s ease;

      &:hover {
        background: rgba(255, 255, 255, 0.3);
      }
    }
  }
}

.main-content {
  padding: 32px 0;
}

.welcome-section {
  text-align: center;
  margin-bottom: 48px;

  .welcome-title {
    font-size: 32px;
    margin-bottom: 12px;
    color: var(--text-primary);
  }

  .welcome-desc {
    font-size: 18px;
    color: var(--text-secondary);
  }
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
  margin-bottom: 48px;

  .action-card {
    text-align: center;
    text-decoration: none;
    color: var(--text-primary);
    transition: transform 0.3s ease;

    &:hover {
      transform: translateY(-4px);
    }

    .action-icon {
      font-size: 48px;
      margin-bottom: 12px;
    }

    h3 {
      margin-bottom: 8px;
      color: var(--text-primary);
    }

    p {
      color: var(--text-secondary);
      margin: 0;
    }
  }
}

.popular-section {
  .section-title {
    font-size: 24px;
    margin-bottom: 24px;
    color: var(--text-primary);
  }

  .dishes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 24px;

    .dish-card {
      cursor: pointer;
      overflow: hidden;

      .dish-image {
        width: 100%;
        height: 200px;
        overflow: hidden;
        margin-bottom: 12px;
        border-radius: 8px;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }

      .dish-info {
        .dish-name {
          font-size: 18px;
          margin-bottom: 8px;
          color: var(--text-primary);
        }

        .dish-desc {
          font-size: 14px;
          color: var(--text-secondary);
          margin-bottom: 12px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .dish-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;

          .dish-calories {
            color: var(--text-secondary);
            font-size: 14px;
          }

          .dish-price {
            color: var(--primary-color);
            font-size: 18px;
            font-weight: bold;
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .welcome-title {
    font-size: 24px;
  }

  .dishes-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 16px;
  }
}
</style>


