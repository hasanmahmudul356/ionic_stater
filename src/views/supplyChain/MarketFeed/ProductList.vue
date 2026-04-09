<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <!-- Top Bar with Back Button, Logo and Icons -->
      <ion-toolbar class="top-toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/" class="back-btn"></ion-back-button>
        </ion-buttons>

        <div class="top-bar">
          <div class="logo-area">
            <span class="brand-name">Market<span class="brand-highlight">Place</span></span>
          </div>

          <div class="action-icons">
            <div class="icon-btn" @click="goToWishlist">
              <ion-icon :icon="heartOutline"></ion-icon>
              <ion-badge v-if="wishlistCount > 0" color="danger" class="badge-sm">{{ wishlistCount }}</ion-badge>
            </div>
            <div class="icon-btn" @click="goToCart">
              <ion-icon :icon="cartOutline"></ion-icon>
              <ion-badge color="success" class="badge-sm">{{ cartCount }}</ion-badge>
            </div>
          </div>
        </div>
      </ion-toolbar>

      <!-- Search Bar -->
      <ion-toolbar class="search-toolbar">
        <div class="search-wrapper">
          <ion-icon :icon="searchOutline" class="search-icon"></ion-icon>
          <input
              type="text"
              placeholder="Search for products, brands..."
              class="custom-search"
              v-model="searchQuery"
              @input="filterProducts"
          />
          <div class="filter-btn" @click="toggleFilter">
            <ion-icon :icon="optionsOutline"></ion-icon>
          </div>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Categories -->
      <div>
        <div class="section-header">
          <h2 class="section-title">Categories</h2>
          <button class="see-all-btn" @click="viewAllCategories">See All</button>
        </div>
        <div class="categories-scroll">
          <div
              v-for="cat in categories"
              :key="cat.name"
              class="category-text-item"
              :class="{ 'category-text-active': cat.active }"
              @click="selectCategory(cat)"
          >
            <span>{{ cat.name }}</span>
          </div>
        </div>
      </div>

      <!-- Favorite Products Section (New) -->
      <div v-if="favoriteProducts.length > 0" class="section">
        <div class="section-header">
          <h2 class="section-title">
            <ion-icon :icon="heart" class="favorite-title-icon"></ion-icon>
            Your Favorites
          </h2>
          <button class="see-all-btn" @click="viewAllFavorites">View All</button>
        </div>

        <div class="favorites-scroll">
          <div
              v-for="product in favoriteProducts.slice(0, 5)"
              :key="product.id"
              class="favorite-chip"
              @click="goToProductDetails(product.id)"
          >
            <img :src="product.image" :alt="product.name" class="favorite-chip-image" />
            <span class="favorite-chip-name">{{ product.name }}</span>
            <ion-icon
                :icon="closeCircle"
                class="remove-favorite"
                @click.stop="removeFromWishlist(product.id)"
            ></ion-icon>
          </div>
        </div>
      </div>

      <!-- Best Sale Products -->
      <div class="section">
        <div class="section-header">
          <h2 class="section-title">Best Sale Product</h2>
          <button class="see-all-btn" @click="viewAllProducts">See All</button>
        </div>

        <ion-grid class="ion-no-padding">
          <ion-row>
            <ion-col size="6" v-for="product in filteredProducts" :key="product.id">
              <div class="product-card" @click="goToProductDetails(product.id)">
                <div class="product-media">
                  <img :src="product.image" :alt="product.name" loading="lazy" />
                  <button class="wishlist-btn" @click.stop="toggleWishlist(product)">
                    <ion-icon
                        :icon="product.isWishlisted ? heart : heartOutline"
                        :class="{ 'wishlist-active': product.isWishlisted }"
                    ></ion-icon>
                  </button>
                  <span v-if="product.discount" class="discount-badge">
                    -{{ product.discount }}%
                  </span>
                </div>
                <div class="product-info">
                  <span class="product-category">{{ product.category }}</span>
                  <h3 class="product-name">{{ product.name }}</h3>
                  <div class="product-footer">
                    <span class="product-price">${{ product.price }}</span>
                    <div class="product-rating">
                      <ion-icon :icon="star"></ion-icon>
                      <span>{{ product.rating }}</span>
                    </div>
                  </div>
                  <button class="add-cart-btn" @click.stop="addToCart(product)">
                    <ion-icon :icon="cartOutline"></ion-icon>
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </ion-col>
          </ion-row>
        </ion-grid>
      </div>
    </ion-content>

    <!-- Custom Tab Bar -->
    <div class="custom-tab-bar">
      <div
          class="tab-item"
          :class="{ 'tab-active': activeTab === 'home' }"
          @click="changeTab('home')"
      >
        <ion-icon :icon="activeTab === 'home' ? home : homeOutline"></ion-icon>
        <span>Home</span>
      </div>
      <div
          class="tab-item"
          :class="{ 'tab-active': activeTab === 'favorites' }"
          @click="changeTab('favorites')"
      >
        <ion-icon :icon="activeTab === 'favorites' ? heart : heartOutline"></ion-icon>
        <span>Favorites</span>
        <span v-if="favoriteProducts.length > 0" class="tab-badge">{{ favoriteProducts.length }}</span>
      </div>
      <div class="tab-item scan-tab" @click="scanProduct">
        <div class="scan-button">
          <ion-icon :icon="qrCodeOutline"></ion-icon>
        </div>
      </div>
      <div
          class="tab-item"
          :class="{ 'tab-active': activeTab === 'cart' }"
          @click="changeTab('cart')"
      >
        <ion-icon :icon="activeTab === 'cart' ? cart : cartOutline"></ion-icon>
        <span>Cart</span>
        <span v-if="cartCount > 0" class="tab-badge">{{ cartCount }}</span>
      </div>
      <div
          class="tab-item"
          :class="{ 'tab-active': activeTab === 'profile' }"
          @click="changeTab('profile')"
      >
        <ion-icon :icon="activeTab === 'profile' ? person : personOutline"></ion-icon>
        <span>Profile</span>
      </div>
    </div>

    <my-footer/>
  </ion-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonBadge,
  IonButtons,
  IonBackButton
} from '@ionic/vue'
import { useRouter } from 'vue-router';
import MyFooter from "@/components/MyFooter.vue";
import {
  heartOutline,
  heart,
  cartOutline,
  cart,
  searchOutline,
  optionsOutline,
  star,
  homeOutline,
  home,
  personOutline,
  person,
  qrCodeOutline,
  closeCircle,
  pricetagOutline,
  flashOutline
} from 'ionicons/icons';

const router = useRouter();

// State
const activeTab = ref('home');
const searchQuery = ref('');
const showFilter = ref(false);

// Categories data
const categories = ref([
  { name: 'All', active: true },
  { name: 'Shirts', active: false },
  { name: 'Pants', active: false },
  { name: 'Shoes', active: false },
  { name: 'Watches', active: false },
  { name: 'Bags', active: false },
  { name: 'Accessories', active: false },
  { name: 'Electronics', active: false },
]);

// Products with live images
const products = ref([
  {
    id: 1,
    name: "Essential Men's Short-Sleeve Shirt",
    category: "Shirts",
    price: "12.00",
    rating: "4.9",
    reviews: "2.3k",
    discount: 20,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 2,
    name: "Essential Crewneck Sweatshirt",
    category: "Sweatshirts",
    price: "18.00",
    rating: "4.8",
    reviews: "1.2k",
    discount: 15,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 3,
    name: "Patterned Summer Shirt",
    category: "Shirts",
    price: "32.00",
    rating: "4.7",
    reviews: "890",
    discount: 0,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 4,
    name: "Regular Fit Long-Sleeve",
    category: "Shirts",
    price: "22.00",
    rating: "4.9",
    reviews: "1.5k",
    discount: 10,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 5,
    name: "Slim Fit Jeans",
    category: "Pants",
    price: "45.00",
    rating: "4.8",
    reviews: "3.1k",
    discount: 25,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 6,
    name: "Running Shoes",
    category: "Shoes",
    price: "89.00",
    rating: "4.9",
    reviews: "5.2k",
    discount: 30,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 7,
    name: "Classic Leather Watch",
    category: "Watches",
    price: "199.00",
    rating: "4.7",
    reviews: "890",
    discount: 15,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 8,
    name: "Leather Backpack",
    category: "Bags",
    price: "79.00",
    rating: "4.8",
    reviews: "1.2k",
    discount: 10,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 9,
    name: "Wireless Headphones",
    category: "Electronics",
    price: "149.00",
    rating: "4.9",
    reviews: "8.5k",
    discount: 20,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 10,
    name: "Smart Watch",
    category: "Watches",
    price: "249.00",
    rating: "4.8",
    reviews: "2.1k",
    discount: 0,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 11,
    name: "Casual Sneakers",
    category: "Shoes",
    price: "59.00",
    rating: "4.7",
    reviews: "1.8k",
    discount: 15,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400&h=400&fit=crop&auto=format"
  },
  {
    id: 12,
    name: "Denim Jacket",
    category: "Shirts",
    price: "89.00",
    rating: "4.8",
    reviews: "3.4k",
    discount: 25,
    isWishlisted: false,
    image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400&h=400&fit=crop&auto=format"
  }
]);

// Cart items
const cartItems = ref([]);

// Computed
const filteredProducts = computed(() => {
  let filtered = products.value;

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
    );
  }

  // Filter by selected category
  const activeCategory = categories.value.find(c => c.active);
  if (activeCategory && activeCategory.name !== 'All') {
    filtered = filtered.filter(p => p.category === activeCategory.name);
  }

  return filtered;
});

const favoriteProducts = computed(() => {
  return products.value.filter(p => p.isWishlisted);
});

const wishlistCount = computed(() => favoriteProducts.value.length);

const cartCount = computed(() => cartItems.value.length);

// Methods
const toggleWishlist = (product) => {
  product.isWishlisted = !product.isWishlisted;

  // Show feedback
  if (product.isWishlisted) {
    // You could add a toast notification here
    console.log('Added to wishlist:', product.name);
  }
};

const removeFromWishlist = (productId) => {
  const product = products.value.find(p => p.id === productId);
  if (product) {
    product.isWishlisted = false;
  }
};

const addToCart = (product) => {
  cartItems.value.push(product);
  console.log('Added to cart:', product.name);

  // You could add animation or toast here
};

const goToProductDetails = (productId) => {
  router.push(`/marketplace/product_details/${productId}`);
};

const goToWishlist = () => {
  activeTab.value = 'favorites';
  // Navigate to wishlist page or scroll to favorites
};

const goToCart = () => {
  activeTab.value = 'cart';
  router.push('/cart');
};

const selectCategory = (selectedCat) => {
  categories.value.forEach(cat => {
    cat.active = cat.name === selectedCat.name;
  });
};

const viewAllCategories = () => {
  console.log('View all categories');
};

const viewAllFavorites = () => {
  activeTab.value = 'favorites';
};

const viewAllProducts = () => {
  console.log('View all products');
};

const filterProducts = () => {
  // Filtering is handled by computed property
};

const toggleFilter = () => {
  showFilter.value = !showFilter.value;
};

// Tab functions
const changeTab = (tab) => {
  activeTab.value = tab;

  switch(tab) {
    case 'home':
      router.push('/');
      break;
    case 'favorites':
      // Scroll to favorites or navigate
      break;
    case 'cart':
      router.push('/cart');
      break;
    case 'profile':
      router.push('/profile');
      break;
  }
};

const scanProduct = () => {
  router.push('/scan');
};

// Load wishlist from storage
onMounted(() => {
  // You could load saved wishlist from localStorage
  const savedWishlist = localStorage.getItem('wishlist');
  if (savedWishlist) {
    try {
      const wishlistIds = JSON.parse(savedWishlist);
      products.value.forEach(p => {
        if (wishlistIds.includes(p.id)) {
          p.isWishlisted = true;
        }
      });
    } catch (e) {
      console.error('Failed to load wishlist');
    }
  }
});
</script>

<style scoped>
/* Using theme variables from your global.css */

/* Top Toolbar */
.top-toolbar {
  --background: var(--ion-background-color);
  --padding-start: var(--space-sm);
  --padding-end: var(--space-lg);
  --padding-top: var(--space-md);
  --padding-bottom: var(--space-xs);
}

.back-btn {
  --color: var(--ion-text-color);
  font-size: 24px;
  --icon-font-size: 24px;
  margin-left: 4px;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.logo-area {
  display: flex;
  align-items: center;
  margin-left: 8px;
}

.brand-name {
  font-size: 22px;
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
}

.brand-highlight {
  color: var(--ion-color-primary);
  margin-left: 2px;
}

.action-icons {
  display: flex;
  gap: var(--space-sm);
}

.icon-btn {
  position: relative;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--button-background);
  border-radius: var(--radius-lg);
  font-size: 22px;
  color: var(--icon-color);
  border: 1px solid var(--card-border);
  transition: var(--transition-fast);
  cursor: pointer;
}

.icon-btn:hover {
  background: var(--customer-item-hover);
  transform: translateY(-2px);
}

.badge-sm {
  position: absolute;
  top: 6px;
  right: 6px;
  font-size: 8px;
  --padding-top: 2px;
  --padding-bottom: 2px;
  --padding-start: 4px;
  --padding-end: 4px;
  border-radius: 10px;
  min-width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Search Toolbar */
.search-toolbar {
  --background: var(--ion-background-color);
  --padding-start: var(--space-lg);
  --padding-end: var(--space-lg);
  --padding-bottom: var(--space-md);
}

.search-wrapper {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  background: var(--search-background);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-xl);
  border: 1px solid var(--search-border);
  transition: var(--transition-medium);
}

.search-wrapper:focus-within {
  border-color: var(--ion-color-primary);
  box-shadow: 0 0 0 3px rgba(45, 213, 91, 0.1);
}

.search-icon {
  font-size: 20px;
  color: var(--search-placeholder);
}

.custom-search {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--search-text);
  font-size: var(--font-size-md);
}

.custom-search::placeholder {
  color: var(--search-placeholder);
}

.filter-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--button-background);
  border-radius: var(--radius-md);
  color: var(--icon-color);
  cursor: pointer;
  transition: var(--transition-fast);
}

.filter-btn:hover {
  background: var(--customer-item-hover);
}

/* Section Styles */
.section {
  margin-bottom: var(--space-xl);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-md);
}

.section-title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
  margin: 0;
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 30px;
  height: 3px;
  background: var(--ion-color-primary);
  border-radius: var(--radius-full);
}

.favorite-title-icon {
  color: var(--danger-color);
  font-size: 24px;
}

.see-all-btn {
  background: var(--search-background);
  border: 1px solid var(--card-border);
  color: var(--ion-color-primary);
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: var(--transition-fast);
}

.see-all-btn:hover {
  background: var(--customer-item-hover);
  transform: scale(1.05);
}

/* Categories */
.categories-scroll {
  display: flex;
  gap: var(--space-sm);
  overflow-x: auto;
  padding: var(--space-xs) 0 var(--space-md);
  scrollbar-width: none;
}

.categories-scroll::-webkit-scrollbar {
  display: none;
}

.category-text-item {
  background: var(--search-background);
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-full);
  border: 1px solid var(--card-border);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
  white-space: nowrap;
  cursor: pointer;
  transition: var(--transition-fast);
}

.category-text-item:hover {
  transform: translateY(-2px);
  border-color: var(--ion-color-primary);
}

.category-text-active {
  background: var(--ion-color-primary);
  color: white;
  border-color: var(--ion-color-primary);
}

/* Favorites Scroll */
.favorites-scroll {
  display: flex;
  gap: var(--space-sm);
  overflow-x: auto;
  padding: var(--space-xs) 0 var(--space-md);
  scrollbar-width: none;
}

.favorites-scroll::-webkit-scrollbar {
  display: none;
}

.favorite-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--search-background);
  padding: 4px 12px 4px 4px;
  border-radius: var(--radius-full);
  border: 1px solid var(--card-border);
  cursor: pointer;
  transition: var(--transition-fast);
  position: relative;
  flex-shrink: 0;
}

.favorite-chip:hover {
  transform: translateY(-2px);
  border-color: var(--ion-color-primary);
  box-shadow: var(--shadow-md);
}

.favorite-chip-image {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.favorite-chip-name {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
  white-space: nowrap;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.remove-favorite {
  font-size: 16px;
  color: var(--ion-color-medium);
  transition: var(--transition-fast);
}

.remove-favorite:hover {
  color: var(--danger-color);
  transform: scale(1.1);
}

/* Product Card */
.product-card {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  overflow: hidden;
  border: 1px solid var(--card-border);
  transition: var(--transition-medium);
  display: flex;
  flex-direction: column;
  margin: 4px;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--ion-color-primary);
}

.product-media {
  position: relative;
  aspect-ratio: 1;
  background: var(--search-background);
  overflow: hidden;
}

.product-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-medium);
}

.product-card:hover .product-media img {
  transform: scale(1.1);
}

.wishlist-btn {
  position: absolute;
  top: var(--space-sm);
  right: var(--space-sm);
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-full);
  color: var(--icon-color);
  cursor: pointer;
  transition: var(--transition-fast);
  z-index: 2;
  backdrop-filter: blur(4px);
}

.wishlist-btn:hover {
  transform: scale(1.1);
  background: var(--customer-item-hover);
}

.wishlist-active {
  color: var(--danger-color);
  animation: pop 0.3s ease;
}

@keyframes pop {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

.discount-badge {
  position: absolute;
  top: var(--space-sm);
  left: var(--space-sm);
  background: var(--danger-color);
  color: white;
  padding: 4px 8px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
  z-index: 2;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

.product-info {
  padding: var(--space-md);
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-category {
  font-size: var(--font-size-xs);
  color: var(--ion-text-color);
  opacity: 0.6;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.product-name {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0 0 var(--space-sm);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 36px;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
}

.product-price {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--ion-color-primary);
}

.product-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--search-background);
  padding: 4px 8px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  color: var(--ion-text-color);
}

.product-rating ion-icon {
  color: var(--warning-color);
  font-size: 12px;
}

.add-cart-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-xs);
  background: var(--search-background);
  border: 1px solid var(--card-border);
  color: var(--ion-text-color);
  padding: var(--space-sm);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: var(--transition-fast);
  margin-top: auto;
}

.add-cart-btn:hover {
  background: var(--ion-color-primary);
  color: white;
  border-color: var(--ion-color-primary);
  transform: translateY(-2px);
}

.add-cart-btn:active {
  transform: translateY(0);
}

/* Custom Tab Bar */
.custom-tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--card-background);
  backdrop-filter: blur(10px);
  border-top: 1px solid var(--card-border);
  padding: 8px 12px;
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 1000;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
  height: 70px;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: var(--ion-color-medium);
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  padding: 6px 12px;
  border-radius: var(--radius-xl);
}

.tab-item ion-icon {
  font-size: 24px;
  transition: all 0.3s ease;
}

.tab-item span {
  font-size: 12px;
  font-weight: 500;
}

.tab-item:hover {
  color: var(--ion-color-primary);
  transform: translateY(-2px);
}

.tab-active {
  color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.tab-active ion-icon {
  transform: scale(1.1);
}

.tab-badge {
  position: absolute;
  top: 0;
  right: 4px;
  background: var(--ion-color-danger);
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: var(--radius-full);
  min-width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: badgePulse 2s infinite;
}

@keyframes badgePulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

/* Scan Tab */
.scan-tab {
  transform: translateY(-16px);
}

.scan-button {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, var(--ion-color-primary), var(--ion-color-secondary));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 15px rgba(var(--ion-color-primary-rgb), 0.4);
  transition: all 0.3s ease;
  border: 4px solid var(--card-background);
}

.scan-button ion-icon {
  font-size: 28px;
}

.scan-tab:hover .scan-button {
  transform: rotate(90deg) scale(1.1);
  box-shadow: 0 6px 20px rgba(var(--ion-color-primary-rgb), 0.6);
}

/* Utility Classes */
.ion-padding {
  --padding-start: var(--space-lg);
  --padding-end: var(--space-lg);
  --padding-top: var(--space-md);
  --padding-bottom: calc(70px + var(--space-lg)); /* Space for tab bar */
}

/* Responsive */
@media (max-width: 360px) {
  .brand-name {
    font-size: 18px;
  }

  .icon-btn {
    width: 38px;
    height: 38px;
    font-size: 20px;
  }

  .product-name {
    font-size: var(--font-size-sm);
  }

  .product-price {
    font-size: var(--font-size-md);
  }

  .tab-item ion-icon {
    font-size: 22px;
  }

  .tab-item span {
    font-size: 10px;
  }

  .scan-button {
    width: 48px;
    height: 48px;
  }

  .scan-button ion-icon {
    font-size: 24px;
  }
}

/* Tablet */
@media (min-width: 768px) {
  .custom-tab-bar {
    max-width: 600px;
    left: 50%;
    transform: translateX(-50%);
    border-radius: 40px 40px 0 0;
    bottom: 0;
    box-shadow: 0 -4px 30px rgba(0, 0, 0, 0.2);
  }

  .scan-button {
    width: 64px;
    height: 64px;
  }

  .scan-button ion-icon {
    font-size: 32px;
  }
}

/* Dark mode adjustments */
@media (prefers-color-scheme: dark) {
  .custom-tab-bar {
    background: rgba(var(--ion-card-background), 0.9);
  }

  .tab-active {
    background: rgba(255, 255, 255, 0.1);
  }
}

/* Add bottom padding for content */
ion-content::part(scroll) {
  padding-bottom: 70px;
}
</style>