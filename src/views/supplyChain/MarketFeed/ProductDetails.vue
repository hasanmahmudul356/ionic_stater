<script setup>
import { ref } from 'vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonIcon,
  IonBadge,
  IonButtons,
  IonBackButton
} from '@ionic/vue'

// Product data with live Unsplash images
const product = ref({
  id: 1,
  name: "Essential Men's Short-Sleeve Shirt",
  category: "Shirts",
  price: "12.00",
  originalPrice: "24.00",
  rating: "4.9",
  reviews: "2.3k",
  discount: 20,
  description: "Premium quality cotton shirt perfect for casual wear. Features a classic fit, breathable fabric, and durable stitching for long-lasting comfort.",
  inStock: true,
  images: [
    "https://media.istockphoto.com/id/2257009245/photo/close-up-of-woman-pointing-at-blank-t-shirt-for-branding-or-logo-design.webp?a=1&b=1&s=612x612&w=0&k=20&c=hUrTeirfHtCaKSDpuzQOpkB_0eVoR0JgN_os9YBkIM0=",
    "https://media.istockphoto.com/id/1301395883/photo/brown-sweatshirt-hanging-on-a-hanger.webp?a=1&b=1&s=612x612&w=0&k=20&c=TQo_v8cYaGVmRI_ahNiKGfAcI82R1-H2p_kcaOyiTjQ=",

    "https://plus.unsplash.com/premium_photo-1678249204340-a76083f364d0?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mzd8fHByb2R1Y3QlMjB0JTIwc2hpcnR8ZW58MHx8MHx8fDA%3D",
    "https://plus.unsplash.com/premium_photo-1678249204340-a76083f364d0?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mzd8fHByb2R1Y3QlMjB0JTIwc2hpcnR8ZW58MHx8MHx8fDA%3D"
  ],
  isWishlisted: false
});

// Related products with live images
const relatedProducts = ref([
  {
    id: 2,
    name: "Casual Linen Shirt",
    price: "18.00",
    image: "https://media.istockphoto.com/id/2257009245/photo/close-up-of-woman-pointing-at-blank-t-shirt-for-branding-or-logo-design.webp?a=1&b=1&s=612x612&w=0&k=20&c=hUrTeirfHtCaKSDpuzQOpkB_0eVoR0JgN_os9YBkIM0="
  },
  {
    id: 3,
    name: "Denim Jacket",
    price: "45.00",
    image: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=300&h=300&fit=crop&auto=format"
  },
  {
    id: 4,
    name: "Slim Fit Chinos",
    price: "35.00",
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=300&h=300&fit=crop&auto=format"
  },
  {
    id: 5,
    name: "Leather Sneakers",
    price: "65.00",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop&auto=format"
  }
]);

// Review data with avatar images
const reviews = ref([
  {
    id: 1,
    name: "John Smith",
    avatar: "https://i.pravatar.cc/150?img=1",
    rating: 5,
    date: "2 days ago",
    comment: "Great quality shirt! The fabric is soft and fits perfectly. Definitely worth the price.",
  },
  {
    id: 2,
    name: "Sarah Johnson",
    avatar: "https://i.pravatar.cc/150?img=2",
    rating: 4,
    date: "5 days ago",
    comment: "Very comfortable and stylish. The material is breathable. Would recommend!",
  },
  {
    id: 3,
    name: "Mike Wilson",
    avatar: "https://i.pravatar.cc/150?img=3",
    rating: 5,
    date: "1 week ago",
    comment: "Excellent fit and finish. The color is exactly as shown in the pictures.",
  }
]);

// State
const selectedImage = ref(0);
const quantity = ref(1);
const showAllReviews = ref(false);

// Methods
const toggleWishlist = () => {
  product.value.isWishlisted = !product.value.isWishlisted;
};

const increaseQuantity = () => {
  quantity.value++;
};

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--;
  }
};

const addToCart = () => {
  console.log('Added to cart:', {
    product: product.value.name,
    quantity: quantity.value
  });
};

const buyNow = () => {
  console.log('Buy now:', {
    product: product.value.name,
    quantity: quantity.value
  });
};

const viewAllReviews = () => {
  showAllReviews.value = !showAllReviews.value;
};
</script>

<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="details-header">
        <ion-buttons slot="start">
          <ion-back-button default-href="/" class="back-btn"></ion-back-button>
        </ion-buttons>

        <div class="header-actions" slot="end">
          <div class="icon-btn" @click="toggleWishlist">
            <ion-icon
                :name="product.isWishlisted ? 'heart' : 'heart-outline'"
                :class="{ 'wishlist-active': product.isWishlisted }"
            ></ion-icon>
          </div>
          <div class="icon-btn">
            <ion-icon name="share-social-outline"></ion-icon>
          </div>
          <div class="icon-btn">
            <ion-icon name="cart-outline"></ion-icon>
            <ion-badge color="success" class="badge-sm">2</ion-badge>
          </div>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Product Images Gallery -->
      <div class="gallery-section">
        <div class="main-image">
          <img :src="product.images[selectedImage]" :alt="product.name" />
          <span v-if="product.discount" class="discount-badge-large">
            -{{ product.discount }}%
          </span>
        </div>

        <div class="thumbnail-scroll">
          <div
              v-for="(img, index) in product.images"
              :key="index"
              class="thumbnail"
              :class="{ 'thumbnail-active': selectedImage === index }"
              @click="selectedImage = index"
          >
            <img :src="img" :alt="`${product.name} ${index + 1}`" />
          </div>
        </div>
      </div>

      <!-- Product Info -->
      <div class="product-info-section">
        <div class="brand-row">
          <span class="brand-name">Urban Style</span>
          <div class="rating-badge">
            <ion-icon name="star"></ion-icon>
            <span>{{ product.rating }} ({{ product.reviews }})</span>
          </div>
        </div>

        <h1 class="product-title">{{ product.name }}</h1>

        <div class="price-section">
          <div class="current-price">${{ product.price }}</div>
          <div class="original-price" v-if="product.discount">${{ product.originalPrice }}</div>
          <div class="saved-amount" v-if="product.discount">Save ${{ (parseFloat(product.originalPrice) - parseFloat(product.price)).toFixed(2) }}</div>
        </div>

        <div class="stock-status" :class="{ 'in-stock': product.inStock }">
          <ion-icon :name="product.inStock ? 'checkmark-circle' : 'close-circle'"></ion-icon>
          <span>{{ product.inStock ? 'In Stock' : 'Out of Stock' }}</span>
        </div>

        <p class="product-description">{{ product.description }}</p>
      </div>


      <!-- Delivery Info - Enhanced Design -->
      <div class="delivery-section">
        <div class="delivery-item">
          <div class="delivery-icon">
            <ion-icon name="cube-outline"></ion-icon>
          </div>
          <div>
            <h4>Free Delivery</h4>
            <p>On orders over $50</p>
          </div>
        </div>
        <div class="delivery-item">
          <div class="delivery-icon">
            <ion-icon name="refresh-circle-outline"></ion-icon>
          </div>
          <div>
            <h4>Easy Returns</h4>
            <p>30 days return policy</p>
          </div>
        </div>
        <div class="delivery-item">
          <div class="delivery-icon">
            <ion-icon name="shield-checkmark-outline"></ion-icon>
          </div>
          <div>
            <h4>Secure Payment</h4>
            <p>100% secure transactions</p>
          </div>
        </div>
      </div>

      <!-- Action Buttons - Enhanced Design -->
      <div class="action-buttons">
        <button class="add-to-cart-btn" @click="addToCart">
          <ion-icon name="cart-outline"></ion-icon>
          Add to Cart
        </button>
        <button class="buy-now-btn" @click="buyNow">
          Buy Now
        </button>
      </div>

      <!-- Customer Reviews - Simplified & Enhanced -->
      <div class="reviews-section">
        <div class="reviews-header" @click="viewAllReviews">
          <h3>Customer Reviews</h3>
          <div class="reviews-header-right">
            <div class="rating-summary-mini">
              <span class="rating-number">{{ product.rating }}</span>
              <ion-icon name="star"></ion-icon>
            </div>
            <span class="view-all-link">
              {{ showAllReviews ? 'Show Less' : 'View All' }}
              <ion-icon :name="showAllReviews ? 'chevron-up-outline' : 'chevron-forward-outline'"></ion-icon>
            </span>
          </div>
        </div>

        <!-- Sample Reviews -->
        <div class="sample-reviews">
          <div v-for="review in (showAllReviews ? reviews : reviews.slice(0, 2))" :key="review.id" class="review-card">
            <div class="reviewer">
              <img :src="review.avatar" :alt="review.name" />
              <div>
                <h4>{{ review.name }}</h4>
                <div class="review-stars">
                  <ion-icon v-for="n in 5" :key="n" name="star" :class="{ 'star-filled': n <= review.rating }"></ion-icon>
                </div>
              </div>
              <span class="review-date">{{ review.date }}</span>
            </div>
            <p class="review-text">{{ review.comment }}</p>
          </div>
        </div>
      </div>

      <!-- You May Also Like - Enhanced Design -->
      <div class="section">
        <div class="section-header">
          <h2 class="section-title">You May Also Like</h2>
          <button class="see-all-btn">See All</button>
        </div>

        <div class="related-scroll">
          <div v-for="item in relatedProducts" :key="item.id" class="related-card">
            <img :src="item.image" :alt="item.name" loading="lazy" />
            <div class="related-info">
              <h4>{{ item.name }}</h4>
              <span class="related-price">${{ item.price }}</span>
            </div>
            <button class="quick-add-btn" @click.stop="addToCart(item)">
              <ion-icon name="add-outline"></ion-icon>
            </button>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<style scoped>
/* Details Header */
.details-header {
  --background: var(--ion-background-color);
  --padding-start: var(--space-sm);
  --padding-end: var(--space-sm);
  --padding-top: var(--space-xs);
  --padding-bottom: var(--space-xs);
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.back-btn {
  --color: var(--ion-text-color);
  font-size: 24px;
}

.header-actions {
  display: flex;
  gap: var(--space-xs);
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

.wishlist-active {
  color: var(--danger-color);
}

/* Gallery Section */
.gallery-section {
  margin-bottom: var(--space-xl);
}

.main-image {
  position: relative;
  aspect-ratio: 1;
  background: var(--search-background);
  border-radius: var(--radius-xl);
  overflow: hidden;
  margin-bottom: var(--space-md);
  border: 1px solid var(--card-border);
  box-shadow: var(--shadow-md);
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.discount-badge-large {
  position: absolute;
  top: var(--space-lg);
  left: var(--space-lg);
  background: var(--danger-color);
  color: white;
  padding: 8px 16px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  z-index: 2;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

.thumbnail-scroll {
  display: flex;
  gap: var(--space-sm);
  overflow-x: auto;
  padding: var(--space-xs) 0;
  scrollbar-width: none;
}

.thumbnail-scroll::-webkit-scrollbar {
  display: none;
}

.thumbnail {
  min-width: 80px;
  height: 80px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 2px solid transparent;
  transition: var(--transition-fast);
  cursor: pointer;
  background: var(--search-background);
}

.thumbnail:hover {
  transform: translateY(-2px);
}

.thumbnail-active {
  border-color: var(--ion-color-primary);
  transform: scale(1.05);
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Product Info Section */
.product-info-section {
  margin-bottom: var(--space-xl);
  background: var(--card-background);
  padding: var(--space-lg);
  border-radius: var(--radius-xl);
  border: 1px solid var(--card-border);
}

.brand-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
}

.brand-name {
  font-size: var(--font-size-sm);
  color: var(--ion-color-primary);
  font-weight: var(--font-weight-semibold);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.rating-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--search-background);
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  color: var(--ion-text-color);
}

.rating-badge ion-icon {
  color: var(--warning-color);
  font-size: 14px;
}

.product-title {
  font-size: 24px;
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
  margin: 0 0 var(--space-sm);
  line-height: 1.3;
}

.price-section {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-sm);
  flex-wrap: wrap;
}

.current-price {
  font-size: 32px;
  font-weight: var(--font-weight-bold);
  color: var(--ion-color-primary);
}

.original-price {
  font-size: var(--font-size-lg);
  color: var(--ion-text-color);
  opacity: 0.5;
  text-decoration: line-through;
}

.saved-amount {
  font-size: var(--font-size-sm);
  color: var(--success-color);
  font-weight: var(--font-weight-medium);
  background: var(--search-background);
  padding: 4px 12px;
  border-radius: var(--radius-full);
}

.stock-status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--font-size-sm);
  color: var(--danger-color);
  margin-bottom: var(--space-md);
  padding: 6px 12px;
  background: var(--search-background);
  border-radius: var(--radius-full);
}

.stock-status.in-stock {
  color: var(--success-color);
}

.stock-status ion-icon {
  font-size: 18px;
}

.product-description {
  font-size: var(--font-size-md);
  color: var(--ion-text-color);
  opacity: 0.8;
  line-height: 1.6;
  margin: 0;
}
/* Delivery Section */
.delivery-section {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  margin-bottom: var(--space-xl);
  border: 1px solid var(--card-border);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

.delivery-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm);
  background: var(--search-background);
  border-radius: var(--radius-lg);
}

.delivery-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ion-color-primary);
  border-radius: var(--radius-full);
  color: white;
  font-size: 20px;
}

.delivery-item h4 {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0 0 2px;
}

.delivery-item p {
  font-size: var(--font-size-xs);
  color: var(--ion-text-color);
  opacity: 0.7;
  margin: 0;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.add-to-cart-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  background: transparent;
  border: 2px solid var(--ion-color-primary);
  color: var(--ion-color-primary);
  padding: var(--space-md);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: var(--transition-fast);
}

.add-to-cart-btn:hover {
  background: var(--search-background);
  transform: translateY(-2px);
}

.buy-now-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ion-color-primary);
  border: none;
  color: white;
  padding: var(--space-md);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: var(--transition-fast);
}

.buy-now-btn:hover {
  background: #1e8b4c;
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

/* Reviews Section */
.reviews-section {
  margin-bottom: var(--space-xl);
  background: var(--card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  border: 1px solid var(--card-border);
}

.reviews-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
  cursor: pointer;
}

.reviews-header h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0;
}

.reviews-header-right {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.rating-summary-mini {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--search-background);
  padding: 6px 12px;
  border-radius: var(--radius-full);
}

.rating-number {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
}

.rating-summary-mini ion-icon {
  color: var(--warning-color);
  font-size: 16px;
}

.view-all-link {
  color: var(--ion-color-primary);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Sample Reviews */
.sample-reviews {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.review-card {
  background: var(--search-background);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  transition: var(--transition-fast);
}

.review-card:hover {
  transform: translateX(4px);
}

.reviewer {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-sm);
}

.reviewer img {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-full);
  object-fit: cover;
  border: 2px solid var(--ion-color-primary);
}

.reviewer h4 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0 0 2px;
}

.review-stars {
  display: flex;
  gap: 2px;
}

.review-stars ion-icon {
  color: var(--card-border);
  font-size: 14px;
}

.review-stars .star-filled {
  color: var(--warning-color);
}

.review-date {
  margin-left: auto;
  font-size: var(--font-size-xs);
  color: var(--ion-text-color);
  opacity: 0.5;
}

.review-text {
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
  opacity: 0.8;
  line-height: 1.5;
  margin: 0;
}

/* Related Products */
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
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 40px;
  height: 3px;
  background: var(--ion-color-primary);
  border-radius: var(--radius-full);
}

.see-all-btn {
  background: transparent;
  border: 1px solid var(--ion-color-primary);
  color: var(--ion-color-primary);
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: var(--transition-fast);
}

.see-all-btn:hover {
  background: var(--ion-color-primary);
  color: white;
  transform: scale(1.05);
}

.related-scroll {
  display: flex;
  gap: var(--space-md);
  overflow-x: auto;
  padding: var(--space-xs) 0 var(--space-md);
  scrollbar-width: none;
}

.related-scroll::-webkit-scrollbar {
  display: none;
}

.related-card {
  min-width: 140px;
  background: var(--card-background);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--card-border);
  transition: var(--transition-fast);
  cursor: pointer;
  position: relative;
}

.related-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--ion-color-primary);
}

.related-card img {
  width: 100%;
  height: 140px;
  object-fit: cover;
}

.related-info {
  padding: var(--space-sm);
}

.related-info h4 {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.related-price {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-bold);
  color: var(--ion-color-primary);
}

.quick-add-btn {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ion-color-primary);
  border: none;
  border-radius: var(--radius-full);
  color: white;
  cursor: pointer;
  transition: var(--transition-fast);
  opacity: 0;
  transform: translateY(10px);
}

.related-card:hover .quick-add-btn {
  opacity: 1;
  transform: translateY(0);
}

.quick-add-btn:hover {
  background: #1e8b4c;
  transform: scale(1.1);
}

/* Utility Classes */
.ion-padding {
  --padding-start: var(--space-lg);
  --padding-end: var(--space-lg);
  --padding-top: var(--space-md);
  --padding-bottom: var(--space-lg);
}

/* Responsive */
@media (max-width: 360px) {
  .product-title {
    font-size: 20px;
  }

  .current-price {
    font-size: 24px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .delivery-section {
    grid-template-columns: 1fr;
  }
}

@media (min-width: 768px) {
  .delivery-section {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>