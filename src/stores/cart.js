import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const items = ref([])

  const addItem = (dish) => {
    const existingItem = items.value.find(item => item.id === dish.id)
    if (existingItem) {
      existingItem.quantity += 1
    } else {
      items.value.push({
        ...dish,
        quantity: 1
      })
    }
  }

  const removeItem = (dishId) => {
    const index = items.value.findIndex(item => item.id === dishId)
    if (index > -1) {
      items.value.splice(index, 1)
    }
  }

  const updateQuantity = (dishId, quantity) => {
    const item = items.value.find(item => item.id === dishId)
    if (item) {
      if (quantity <= 0) {
        removeItem(dishId)
      } else {
        item.quantity = quantity
      }
    }
  }

  const clearCart = () => {
    items.value = []
  }

  const totalCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const totalPrice = computed(() => {
    return items.value.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0)
  })

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalCount,
    totalPrice
  }
})


