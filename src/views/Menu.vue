<template>
  <div class="menu-page">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="container">
        <div class="header-content">
          <button class="back-btn" @click="$router.back()">← 返回</button>
          <h1 class="page-title">菜单</h1>
          <router-link to="/cart" class="cart-icon">
            🛒
            <span v-if="cartStore.totalCount > 0" class="cart-badge">{{ cartStore.totalCount }}</span>
          </router-link>
        </div>
      </div>
    </header>

    <!-- 分类标签 -->
    <section class="categories-section">
      <div class="container">
        <div class="categories-tabs">
          <button 
            v-for="category in categories" 
            :key="category.id"
            :class="['category-tab', { active: selectedCategoryId === category.id }]"
            @click="selectCategory(category.id)"
          >
            {{ category.name }}
          </button>
        </div>
      </div>
    </section>

    <!-- 菜品列表 -->
    <main class="menu-content">
      <div class="container">
        <div v-if="loading" class="loading">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>
        <div v-else-if="dishes.length === 0" class="empty">
          <div class="empty-icon">🍽️</div>
          <p>暂无菜品</p>
        </div>
        <div v-else class="dishes-grid">
          <div 
            v-for="dish in dishes" 
            :key="dish.id" 
            class="dish-card card"
          >
            <!-- 菜品图片 -->
            <div 
              class="dish-image-wrapper"
              @click.stop="previewImage(dish.image, dish.name)"
            >
              <div class="dish-image" :style="{ backgroundImage: `url(${dish.image || getDefaultImage(dish.categoryId)})` }">
                <div class="image-overlay">
                  <span class="zoom-icon">🔍</span>
                </div>
                <div class="dish-badge" v-if="dish.isHot">🔥 热门</div>
              </div>
            </div>

            <!-- 菜品信息 -->
            <div class="dish-content">
              <div class="dish-header">
                <h3 class="dish-name" @click="goToDish(dish.id)">{{ dish.name }}</h3>
                <span class="dish-price">¥{{ dish.price || 0 }}</span>
              </div>
              <p class="dish-description">{{ dish.description }}</p>
              <div class="dish-footer">
                <div class="dish-meta">
                  <span class="dish-calories">🔥 {{ dish.calories || 0 }} 卡</span>
                  <span class="dish-tag" v-if="dish.tag">{{ dish.tag }}</span>
                </div>
                <button 
                  class="btn btn-primary btn-small add-btn"
                  @click.stop="addToCart(dish)"
                >
                  <span class="btn-icon">+</span>
                  加入购物车
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 图片预览 -->
    <ImagePreview
      v-model:visible="previewVisible"
      :image-src="previewImageSrc"
      :image-alt="previewImageAlt"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { getCategories, getDishes } from '../api'
import { useToast } from '../composables/useToast'
import ImagePreview from '../components/ImagePreview.vue'

const router = useRouter()
const cartStore = useCartStore()
const toast = useToast()

const categories = ref([])
const selectedCategoryId = ref(null)
const dishes = ref([])
const loading = ref(false)
const previewVisible = ref(false)
const previewImageSrc = ref('')
const previewImageAlt = ref('')

const getDefaultImage = (categoryId) => {
  // 根据分类返回默认图片URL（可以使用占位图服务）
  const defaultImages = {
    1: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
    2: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400',
    3: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400',
    4: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400',
    5: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400'
  }
  return defaultImages[categoryId] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'
}

const loadCategories = async () => {
  try {
    categories.value = await getCategories()
    if (categories.value.length > 0 && !selectedCategoryId.value) {
      selectedCategoryId.value = categories.value[0].id
    }
  } catch (error) {
    console.error('加载分类失败:', error)
    // 使用默认分类
    categories.value = [
      { id: 1, name: '全部' },
      { id: 2, name: '热菜' },
      { id: 3, name: '凉菜' },
      { id: 4, name: '汤品' },
      { id: 5, name: '主食' }
    ]
    selectedCategoryId.value = 1
  }
}

const loadDishes = async () => {
  loading.value = true
  try {
    const data = await getDishes(selectedCategoryId.value)
    // 为菜品添加默认图片和示例数据
    dishes.value = data.map(dish => ({
      ...dish,
      image: dish.image || getDefaultImage(dish.categoryId || selectedCategoryId.value),
      isHot: dish.isHot || Math.random() > 0.7,
      tag: dish.tag || (dish.calories < 200 ? '低卡' : dish.calories > 500 ? '高能' : null)
    }))
  } catch (error) {
    console.error('加载菜品失败:', error)
    // 使用示例数据
    dishes.value = [
      {
        id: 1,
        name: '红烧肉',
        description: '经典家常菜，肥而不腻，入口即化，配米饭绝配',
        price: 38,
        calories: 450,
        categoryId: 2,
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400',
        isHot: true,
        tag: '高能'
      },
      {
        id: 2,
        name: '凉拌黄瓜',
        description: '清爽开胃，夏日必备，低卡健康',
        price: 12,
        calories: 30,
        categoryId: 3,
        image: 'https://images.unsplash.com/photo-1604977049386-4b1c1b3b3b3b?w=400',
        isHot: false,
        tag: '低卡'
      },
      {
        id: 3,
        name: '番茄鸡蛋汤',
        description: '营养丰富，酸甜可口，老少皆宜',
        price: 18,
        calories: 120,
        categoryId: 4,
        image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400',
        isHot: true,
        tag: null
      },
      {
        id: 4,
        name: '蛋炒饭',
        description: '经典主食，粒粒分明，香气扑鼻',
        price: 22,
        calories: 380,
        categoryId: 5,
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400',
        isHot: false,
        tag: null
      }
    ]
  } finally {
    loading.value = false
  }
}

const selectCategory = (categoryId) => {
  selectedCategoryId.value = categoryId
}

const goToDish = (dishId) => {
  router.push(`/dish/${dishId}`)
}

const addToCart = (dish) => {
  cartStore.addItem(dish)
  toast.success(`已添加 ${dish.name} 到购物车`)
}

const previewImage = (imageSrc, imageAlt) => {
  if (imageSrc) {
    previewImageSrc.value = imageSrc
    previewImageAlt.value = imageAlt
    previewVisible.value = true
  }
}

watch(selectedCategoryId, () => {
  loadDishes()
})

onMounted(async () => {
  await loadCategories()
  await loadDishes()
})
</script>

<style lang="scss" scoped>
.menu-page {
  min-height: 100vh;
}

.header {
  background-color: var(--bg-color);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 16px 0;
  backdrop-filter: blur(10px);
  background: rgba(var(--bg-color-rgb, 255, 255, 255), 0.9);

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
    padding: 8px 12px;
    border-radius: 8px;
    transition: background-color 0.3s ease;

    &:hover {
      background-color: var(--secondary-color);
    }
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
    transition: transform 0.3s ease;

    &:hover {
      transform: scale(1.1);
    }

    .cart-badge {
      position: absolute;
      top: -8px;
      right: -8px;
      background: linear-gradient(135deg, var(--primary-color), #6ab7ff);
      color: white;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: bold;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }
  }
}

.categories-section {
  background-color: var(--bg-color);
  padding: 16px 0;
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 60px;
  z-index: 99;
  backdrop-filter: blur(10px);
  background: rgba(var(--bg-color-rgb, 255, 255, 255), 0.95);

  .categories-tabs {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    padding-bottom: 8px;
    scroll-behavior: smooth;

    &::-webkit-scrollbar {
      height: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--primary-color);
      border-radius: 2px;
    }

    .category-tab {
      padding: 10px 24px;
      border: 2px solid var(--border-color);
      border-radius: 24px;
      background-color: var(--secondary-color);
      color: var(--text-primary);
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      font-size: 14px;
      font-weight: 500;

      &:hover {
        border-color: var(--primary-color);
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      }

      &.active {
        background: linear-gradient(135deg, var(--primary-color), #6ab7ff);
        color: white;
        border-color: transparent;
        box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);
      }
    }
  }
}

.menu-content {
  padding: 24px 0;
}

.loading {
  text-align: center;
  padding: 80px 20px;

  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 4px solid var(--border-color);
    border-top-color: var(--primary-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 16px;
  }

  p {
    color: var(--text-secondary);
    font-size: 16px;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty {
  text-align: center;
  padding: 80px 20px;

  .empty-icon {
    font-size: 64px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  p {
    color: var(--text-secondary);
    font-size: 16px;
  }
}

.dishes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;

  .dish-card {
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: default;

    &:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
    }

    .dish-image-wrapper {
      position: relative;
      width: 100%;
      height: 220px;
      overflow: hidden;
      border-radius: 12px 12px 0 0;
      cursor: pointer;
      margin-bottom: 0;

      .dish-image {
        width: 100%;
        height: 100%;
        background-size: cover;
        background-position: center;
        transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;

        .image-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;

          .zoom-icon {
            font-size: 32px;
            opacity: 0;
            transform: scale(0.8);
            transition: all 0.3s ease;
            filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
          }
        }

        .dish-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          background: linear-gradient(135deg, #ff6b6b, #ee5a6f);
          color: white;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: bold;
          box-shadow: 0 2px 8px rgba(255, 107, 107, 0.3);
        }
      }

      &:hover .dish-image {
        transform: scale(1.1);
      }

      &:hover .image-overlay {
        background: rgba(0, 0, 0, 0.3);
      }

      &:hover .zoom-icon {
        opacity: 1;
        transform: scale(1);
      }
    }

    .dish-content {
      padding: 20px;

      .dish-header {
        display: flex;
        justify-content: space-between;
        align-items: start;
        margin-bottom: 12px;

        .dish-name {
          font-size: 20px;
          font-weight: bold;
          color: var(--text-primary);
          margin: 0;
          cursor: pointer;
          transition: color 0.3s ease;
          flex: 1;

          &:hover {
            color: var(--primary-color);
          }
        }

        .dish-price {
          font-size: 24px;
          font-weight: bold;
          color: var(--primary-color);
          white-space: nowrap;
          margin-left: 12px;
        }
      }

      .dish-description {
        font-size: 14px;
        color: var(--text-secondary);
        margin-bottom: 16px;
        line-height: 1.6;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .dish-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;

        .dish-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;

          .dish-calories {
            font-size: 14px;
            color: var(--text-secondary);
          }

          .dish-tag {
            padding: 4px 10px;
            background: linear-gradient(135deg, #52c41a, #73d13d);
            color: white;
            border-radius: 12px;
            font-size: 12px;
            font-weight: bold;
          }
        }

        .add-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;

          .btn-icon {
            font-size: 18px;
            font-weight: bold;
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .dishes-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 16px;

    .dish-card {
      .dish-image-wrapper {
        height: 160px;
      }

      .dish-content {
        padding: 12px;

        .dish-header {
          .dish-name {
            font-size: 16px;
          }

          .dish-price {
            font-size: 20px;
          }
        }

        .dish-footer {
          flex-direction: column;
          align-items: stretch;

          .add-btn {
            width: 100%;
            justify-content: center;
          }
        }
      }
    }
  }
}
</style>
