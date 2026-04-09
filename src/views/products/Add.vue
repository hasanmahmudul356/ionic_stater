<template>
  <ion-page>
    <custom-header :title="pageTitle">
      <template #endContent>
        <ion-button>
          <ion-icon slot="icon-only" :icon="helpCircleOutline" color="medium"></ion-icon>
        </ion-button>
      </template>
    </custom-header>

    <ion-content class="ion-padding">
      <div class="field-group">
        <my-input
            v-model="store.formData.name"
            :label="t('addItem.itemName')"
            :placeholder="t('addItem.itemPlaceholder')"
            validate="required|max:100"
            name="name"
            @change="debouncedCheckName"
        />
        <!-- Duplicate name warning -->
        <div v-if="duplicateNameWarning" class="duplicate-warning" @click="showDuplicateModal('name')">
          <ion-icon :icon="alertCircleOutline" />
          <span>{{ t('addItem.duplicateNameWarning') }}</span>
          <ion-icon :icon="chevronForward" class="view-icon" />
        </div>
      </div>

      <div class="field-group">
        <my-input
            :placeholder="t('addItem.barcodePlaceholder')"
            :label="t('addItem.barcode')"
            :suffix-button="true"
            :suffix-icon="scanOutline"
            :suffix-label="t('common.scan')"
            @suffix-click="scan()"
            v-model="store.formData.barcode"
            name="barcode"
            @change="debouncedCheckBarcode"
        />
        <!-- Duplicate barcode warning -->
        <div v-if="duplicateBarcodeWarning" class="duplicate-warning" @click="showDuplicateModal('barcode')">
          <ion-icon :icon="alertCircleOutline" />
          <span>{{ t('addItem.duplicateBarcodeWarning') }}</span>
          <ion-icon :icon="chevronForward" class="view-icon" />
        </div>
      </div>

      <div class="field-group" @click="openCategoryModal">
        <my-input
            :readonly="true"
            :label="t('addItem.category')"
            :suffix-icon="chevronForward"
            v-model="store.formData.category_name"
            :placeholder="t('addItem.categoryPlaceholder')"
            name="category_name"
        />
      </div>

      <!-- Segment Tabs -->
      <ion-segment v-model="activeTab" class="custom-segment">
        <ion-segment-button value="stock" content-id="stock-content">
          <ion-label>{{ t('addItem.stockPrice') }}</ion-label>
        </ion-segment-button>
        <ion-segment-button value="dates" content-id="dates-content">
          <ion-label>{{ t('addItem.productionDates') }}</ion-label>
        </ion-segment-button>
        <ion-segment-button value="more" content-id="more-content">
          <ion-label>{{ t('addItem.moreInfo') }}</ion-label>
        </ion-segment-button>
      </ion-segment>

      <ion-segment-view class="segment-view">
        <!-- Stock Tab Content -->
        <ion-segment-content id="stock-content">
          <div class="tab-body fade-in">
            <ion-grid class="ion-no-padding">

              <!-- Unit Field -->
              <ion-row>
                <ion-col size="12" @click="openUnitModal">
                  <my-input
                      :readonly="true"
                      :label="t('addItem.unit')"
                      :suffix-icon="chevronDown"
                      v-model="store.formData.unit_name"
                      name="unit_name"
                  />
                </ion-col>
              </ion-row>

              <!-- Stock Field -->
              <ion-row>
                <ion-col size="7" class="ion-padding-top">
                  <my-input
                      type="number"
                      :label="t('addItem.currentStock')"
                      placeholder="0"
                      :disabled="store.formData.has_unlimited === 1"
                      v-model="store.formData.current_stock"
                      name="current_stock"
                      validate="numeric"
                      @change="calculateFromStock"
                  />
                </ion-col>
                <ion-col size="5" class="ion-padding-end ion-padding-top">
                  <div class="unlimited-checkbox-container">
                    <div
                        :class="['unlimited-checkbox', store.formData.has_unlimited === 1 ? 'checked' : '']"
                        @click="toggleUnlimitedStock"
                    >
                      <div class="checkbox-icon">
                        <ion-icon
                            v-if="store.formData.has_unlimited === 1"
                            :icon="checkmarkCircle"
                            class="check-icon"
                        />
                        <div v-else class="empty-box" />
                      </div>
                      <span class="checkbox-label">{{ t('addItem.unlimited') }}</span>
                    </div>
                  </div>
                </ion-col>
              </ion-row>

              <!-- Price Fields -->
              <ion-row class="ion-margin-top">
                <ion-col size="12">
                  <my-input
                      :label="t('addItem.totalPurchasePrice')"
                      type="number"
                      placeholder="0.00"
                      v-model="store.formData.total_purchase_price"
                      name="total_purchase_price"
                      :suffix-label="currency"
                      :suffix-button="true"
                      @change="calculateFromTotalPrice"
                  />
                </ion-col>
                <ion-col size="12">
                  <my-input
                      :label="t('addItem.singlePurchasePrice')"
                      type="number"
                      placeholder="0.00"
                      v-model="store.formData.purchase_price"
                      name="purchase_price"
                      :suffix-label="currency"
                      :suffix-button="true"
                      @change="calculateFromSinglePrice"
                  />
                </ion-col>
                <ion-col size="12" >
                  <my-input
                      type="number"
                      :label="t('addItem.salePrice')"
                      placeholder="0.00"
                      v-model="store.formData.sale_price"
                      name="sale_price"
                      @change="updateAllCalculations"
                      :suffix-label="currency"
                      :suffix-button="true"
                  />
                </ion-col>
              </ion-row>

              <!-- Per Unit Price Display -->
              <ion-row v-if="perUnitPrice > 0" class="ion-margin-top">
                <ion-col size="12">
                  <div class="calculation-card purchase-per-unit">
                    <div class="calculation-icon">
                      <ion-icon :icon="pricetagOutline" />
                    </div>
                    <div class="calculation-content">
                      <span class="calculation-label">{{ t('addItem.perUnitPurchasePrice') }}</span>
                      <span class="calculation-value">{{ currency }}{{ formatPrice(perUnitPrice) }}</span>
                      <span class="calculation-note">/{{ unitName }}</span>
                    </div>
                  </div>
                </ion-col>
              </ion-row>

              <!-- Profit/Loss Display -->
              <ion-row v-if="profitLoss !== null && salePriceNum > 0 && purchasePriceNum > 0" class="ion-margin-top">
                <ion-col size="12">
                  <div class="calculation-card" :class="profitLossClass">
                    <div class="calculation-icon">
                      <ion-icon :icon="profitLossIcon" />
                    </div>
                    <div class="calculation-content">
                      <span class="calculation-label">{{ profitLossLabel }}</span>
                      <span class="calculation-value">{{ currency }}{{ formatPrice(Math.abs(profitLoss)) }}</span>
                      <span class="calculation-note">({{ profitLossPercentage }}%) {{ t('addItem.perUnit') }}</span>
                    </div>
                  </div>
                </ion-col>
              </ion-row>

              <!-- Stock Value Display -->
              <ion-row v-if="stockValue > 0" class="ion-margin-top">
                <ion-col size="12">
                  <div class="calculation-card stock-value">
                    <div class="calculation-icon">
                      <ion-icon :icon="cubeOutline" />
                    </div>
                    <div class="calculation-content">
                      <span class="calculation-label">{{ t('addItem.totalStockValue') }}</span>
                      <span class="calculation-value">{{ currency }}{{ formatPrice(stockValue) }}</span>
                    </div>
                  </div>
                </ion-col>
              </ion-row>

              <!-- Price Info Row -->
              <ion-row v-if="showPriceInfo" class="ion-margin-top">
                <ion-col size="12">
                  <div class="price-info">
                    <ion-icon :icon="informationCircleOutline" />
                    <span>{{ priceInfoMessage }}</span>
                  </div>
                </ion-col>
              </ion-row>

              <!-- Price Validation Hint -->
              <ion-row v-if="store.errors.price_comparison" class="ion-margin-top">
                <ion-col size="12">
                  <div class="validation-hint error">
                    <ion-icon :icon="alertCircleOutline" />
                    {{ store.errors.price_comparison }}
                  </div>
                </ion-col>
              </ion-row>

              <!-- Low Stock Alert -->
              <ion-row v-if="store.formData.has_unlimited !== 1" class="ion-margin-top">
                <ion-col size="12">
                  <div class="low-stock-container">
                    <div class="low-stock-header">
                      <div class="low-stock-title">
                        <ion-icon :icon="alertCircleOutline" class="low-stock-icon" />
                        <span>{{ t('addItem.lowStockAlert') }}</span>
                      </div>
                      <div
                          :class="['toggle-switch', store.formData.low_stock_alert === 1 ? 'active' : '']"
                          @click="toggleLowStockAlert"
                      >
                        <div class="toggle-slider" />
                      </div>
                    </div>

                    <div v-if="store.formData.low_stock_alert === 1" class="low-stock-input-section fade-in">
                      <my-input
                          type="number"
                          :label="t('addItem.alertQuantity')"
                          :placeholder="t('addItem.alertPlaceholder')"
                          v-model="store.formData.low_stock_amount"
                          :helper-text="t('addItem.alertHelper')"
                          name="low_stock_amount"
                      />
                    </div>
                  </div>
                </ion-col>
              </ion-row>

            </ion-grid>
          </div>
        </ion-segment-content>

        <!-- Dates Tab Content - Using MyDatePicker -->
        <ion-segment-content id="dates-content">
          <div class="tab-body fade-in">
            <ion-grid class="ion-no-padding">

              <!-- Date Information Card -->
              <div class="dates-info-card">
                <ion-icon :icon="calendarOutline" class="dates-icon" />
                <span>{{ t('addItem.datesInfo') }}</span>
              </div>

              <!-- Manufacturing Date - Using MyDatePicker -->
              <ion-row>
                <ion-col size="12">
                  <my-date-picker
                      v-model="store.formData.manufacturing_date"
                      :label="t('addItem.manufacturingDate')"
                      :placeholder="t('addItem.selectDate')"
                      name="manufacturing_date"
                      :max="today"
                      :show-quick-select="true"
                      :min-from-today="-3650"
                      :max-from-today="0"
                      @change="validateDates"
                  />
                </ion-col>
              </ion-row>

              <!-- Expiry Date - Using MyDatePicker -->
              <ion-row>
                <ion-col size="12">
                  <my-date-picker
                      v-model="store.formData.expiry_date"
                      :label="t('addItem.expiryDate')"
                      :placeholder="t('addItem.selectDate')"
                      name="expiry_date"
                      :min="store.formData.manufacturing_date || today"
                      :show-quick-select="true"
                      :quick-select-options="expiryQuickOptions"
                      @change="validateDates"
                  />
                </ion-col>
              </ion-row>

              <!-- Date Validation Message -->
              <ion-row v-if="dateValidationMessage" class="ion-margin-top">
                <ion-col size="12">
                  <div class="validation-hint warning">
                    <ion-icon :icon="alertCircleOutline" />
                    {{ dateValidationMessage }}
                  </div>
                </ion-col>
              </ion-row>

              <!-- Expiry Status Display -->
              <ion-row v-if="store.formData.expiry_date" class="ion-margin-top">
                <ion-col size="12">
                  <div class="expiry-status" :class="getExpiryStatusClass">
                    <ion-icon :icon="getExpiryStatusIcon" />
                    <span>{{ getExpiryStatusText }}</span>
                  </div>
                </ion-col>
              </ion-row>

              <!-- Date Note -->
              <ion-row class="ion-margin-top">
                <ion-col size="12">
                  <div class="date-note">
                    <ion-icon :icon="informationCircleOutline" />
                    <span>{{ t('addItem.dateNote') }}</span>
                  </div>
                </ion-col>
              </ion-row>

            </ion-grid>
          </div>
        </ion-segment-content>

        <!-- More Info Tab Content -->
        <ion-segment-content id="more-content">
          <div class="tab-body fade-in">

            <!-- Tax, VAT and Discount Fields -->
            <ion-row class="ion-margin-top">
              <ion-col size="6" class="ion-padding-end">
                <my-input
                    type="number"
                    :label="t('addItem.vat')"
                    placeholder="0.00"
                    v-model="store.formData.vat"
                    name="vat"
                    @change="validateTaxAmount"
                    suffix-label="%"
                    :suffix-button="true"
                >
                  <template #suffix>
                    <span class="percentage-symbol">%</span>
                  </template>
                </my-input>
              </ion-col>
              <ion-col size="6" >
                <my-input
                    type="number"
                    :label="t('addItem.tax')"
                    placeholder="0.00"
                    v-model="store.formData.tax"
                    name="tax"
                    @change="validateTaxAmount"
                    suffix-label="%"
                    :suffix-button="true"
                >
                  <template #suffix>
                    <span class="percentage-symbol">%</span>
                  </template>
                </my-input>
              </ion-col>
            </ion-row>

            <ion-row class="ion-margin-top">
              <ion-col size="6" class="ion-padding-end">
                <my-input
                    type="number"
                    :label="t('addItem.discount')"
                    :placeholder="discountPlaceholder"
                    v-model="store.formData.discount"
                    name="discount"
                    @change="updateDiscountedPrice"
                />
              </ion-col>
              <ion-col size="6">
                <my-select
                    v-model="store.formData.discount_type"
                    :label="t('addItem.discountType')"
                    :options="discountOptions"
                    :placeholder="t('addItem.discountType')"
                    value-key="value"
                    label-key="key"
                    @change="updateDiscountedPrice"
                />
              </ion-col>
            </ion-row>

            <!-- Discounted Price (calculated) -->
            <ion-row v-if="showDiscountedPrice" class="ion-margin-top">
              <ion-col size="12">
                <div class="discounted-price-container">
                  <span class="discounted-price-label">{{ t('addItem.afterDiscount') }}:</span>
                  <span class="discounted-price-value">{{currency}}{{ formattedDiscountedPrice }}</span>
                  <span v-if="discountAmount > 0" class="discount-saved">
                      ({{ t('addItem.youSave') }} {{currency}}{{ formattedDiscountAmount }})
                    </span>
                </div>
              </ion-col>
            </ion-row>

            <!-- Discount Validation Hint -->
            <ion-row v-if="store.errors.discount_exceeds" class="ion-margin-top">
              <ion-col size="12">
                <div class="validation-hint error">
                  <ion-icon :icon="alertCircleOutline" />
                  {{ store.errors.discount_exceeds }}
                </div>
              </ion-col>
            </ion-row>

            <div class="field-group">
              <my-textarea
                  v-model="store.formData.description"
                  :label="t('addItem.description')"
                  :rows="3"
                  :placeholder="t('addItem.descriptionPlaceholder')"
                  name="description"
              />
            </div>

            <!-- Online Sale Checkbox -->
            <div class="online-sale-section">
              <div class="online-sale-header">
                <div class="online-sale-title">
                  <ion-icon :icon="globeOutline" class="online-sale-icon" />
                  <span>{{ t('addItem.onlineSale') }}</span>
                </div>
                <div
                    :class="['toggle-switch', store.formData.online_sale === 1 ? 'active' : '']"
                    @click="toggleOnlineSale"
                >
                  <div class="toggle-slider" />
                </div>
              </div>

              <!-- Image Gallery for Online Sale -->
              <div v-if="store.formData.online_sale === 1" class="online-sale-images fade-in">
                <div class="image-gallery-label">
                  <ion-icon :icon="imagesOutline" />
                  <span>{{ t('addItem.productImages') }} <span class="required-star">*</span></span>
                  <span class="image-counter">({{ productImages.length }}/5)</span>
                </div>

                <div class="image-gallery">
                  <!-- Show existing images -->
                  <div
                      v-for="(image, index) in productImages"
                      :key="index"
                      class="image-item"
                      :class="{ 'cover-image': selectedCoverIndex === index }"
                  >
                    <!-- Individual Image Picker for each image slot -->
                    <my-image-picker
                        :ref="(el) => setImagePickerRef(el, index)"
                        :path="image"
                        @image-selected="(newImage) => onImageSelectedForSlot(newImage, index)"
                        @image-removed="() => onImageRemovedFromSlot(index)"
                        style="display: none;"
                        :save-locally="false"
                    />

                    <img @click.stop="editImage(index)" :src="LFA(image)" :alt="`Product image ${index + 1}`" />

                    <div v-if="selectedCoverIndex === index" class="cover-badge">
                      <span>{{ t('addItem.cover') }}</span>
                    </div>
                  </div>

                  <!-- Empty slots for remaining images (up to 5 total) -->
                  <div
                      v-for="slot in emptySlots"
                      :key="'empty-' + slot"
                      class="image-upload-box"
                      @click="addNewImageToSlot(slot)"
                  >
                    <ion-icon :icon="addOutline" class="upload-icon" />
                    <!-- Hidden Image Picker for empty slot -->
                    <my-image-picker
                        :ref="(el) => setEmptySlotPickerRef(el, slot)"
                        :path="null"
                        @image-selected="(newImage) => onImageSelectedForEmptySlot(newImage, slot)"
                        style="display: none;"
                        :save-locally="false"
                    />
                  </div>
                </div>

                <div v-if="onlineSaleImageError" class="validation-hint error">
                  <ion-icon :icon="alertCircleOutline" />
                  {{ t('addItem.requiredOneImages') }}
                </div>

                <div v-if="productImages.length > 0 && selectedCoverIndex === null" class="validation-hint warning">
                  <ion-icon :icon="alertCircleOutline" />
                  {{ t('addItem.selectCoverImage') }}
                </div>
              </div>
            </div>
            <!-- Advanced Information Section -->
            <div class="advanced-info-section ion-margin-top">
              <div class="section-header">
                <ion-icon :icon="constructOutline" class="section-icon" />
                <span class="section-title">{{ t('addItem.advancedInfo') }}</span>
                <ion-button
                    fill="clear"
                    size="small"
                    class="add-property-btn"
                    @click="addAdvancedProperty"
                >
                  <ion-icon :icon="addOutline" slot="start" />
                  {{ t('addItem.addProperty') }}
                </ion-button>
              </div>

              <!-- Dynamic Properties List -->
              <div v-if="advancedProperties.length > 0" class="properties-container">
                <div
                    v-for="(prop, index) in advancedProperties"
                    :key="index"
                    class="property-item fade-in"
                >
                  <div class="property-row">
                    <div class="property-inputs">
                      <ion-item lines="none" class="flat-input property-key-input">
                        <ion-input
                            v-model="prop.attribute_key"
                            :placeholder="t('addItem.keyPlaceholder')"
                            class="property-field"
                            name="attribute_key"
                        />
                      </ion-item>

                      <span class="property-separator">:</span>

                      <ion-item lines="none" class="flat-input property-value-input">
                        <ion-input
                            v-model="prop.attribute_value"
                            :placeholder="t('addItem.valuePlaceholder')"
                            class="property-field"
                            name="attribute_value"
                        />
                      </ion-item>
                    </div>

                    <ion-button
                        fill="clear"
                        size="small"
                        class="remove-property-btn"
                        @click="removeAdvancedProperty(index)"
                    >
                      <ion-icon :icon="closeOutline" />
                    </ion-button>
                  </div>
                </div>
              </div>

              <!-- Empty State for Properties -->
              <div v-else class="properties-empty-state">
                <p>{{ t('addItem.noProperties') }}</p>
                <ion-button
                    fill="outline"
                    size="small"
                    @click="addAdvancedProperty"
                    class="add-first-property-btn"
                >
                  <ion-icon :icon="addOutline" slot="start" />
                  {{ t('addItem.addFirstProperty') }}
                </ion-button>
              </div>
            </div>

          <div v-if="store.formData.online_sale === 0" class="ion-margin-top">
            <!-- Single Image Picker for Main Image (if needed) -->
            <my-image-picker ref="imagePickerRef" :path="store.formData.image_url" @image-selected="onImageSelected" @image-removed="onImageRemoved" style="display: none;" :save-locally="false"/>

            <my-file-input
                :path="LFA(store.formData.image_url)"
                label="Product Image"
                uploadTitle="Product Photo"
                uploadHint="Click to upload product image"
                :showViewButton="true"
                @click="openImagePicker"
            />
          </div>
          </div>
        </ion-segment-content>
      </ion-segment-view>

      <my-footer>
        <div class="ion-padding">
          <ion-button
              expand="block"
              class="save-button"
              @click="saveItem"
              :disabled="isSaving"
          >
            <ion-spinner v-if="isSaving" slot="start" />
            {{ isSaving ? t('common.saving') : saveButtonText }}
          </ion-button>
        </div>
      </my-footer>

      <!-- Category Modal -->
      <ion-modal
          :is-open="isCategoryModalOpen"
          @didDismiss="closeCategoryModal"
          :initial-breakpoint="0.7"
          :breakpoints="[0.5, 0.7, 0.9]"
          class="category-modal"
      >
        <ion-content>
          <div class="modal-content">
            <div class="handle" />
            <div class="modal-header">
              {{ t('addItem.selectCategory') }}
            </div>
            <div class="modal-body">
              <div class="modal-add-section ion-padding-horizontal">
                <div class="new-category-input">
                  <my-input :label="t('addItem.newCategory')" v-model="newCategoryName" />
                </div>
                <ion-button class="inline-add-btn" @click="addCategory">
                  <ion-icon :icon="addOutline" />
                </ion-button>
              </div>

              <div class="modal-list-title ion-padding-horizontal">
                {{ t('addItem.previousCategories') }}
              </div>

              <div class="category-list-scroll-container">
                <ion-list lines="none" class="modal-list ion-padding-horizontal">
                  <ion-item
                      v-for="cat in categories"
                      :key="cat.uid"
                      class="modal-list-item"
                      button
                      @click="selectCategory(cat)"
                      :class="{'selected-item': store.formData.product_category_uid === cat.uid}"
                  >
                    <ion-icon :icon="folderOutline" slot="start" class="cat-icon" />
                    <ion-label>{{ cat.name }}</ion-label>
                    <ion-icon
                        v-if="store.formData.product_category_uid === cat.uid"
                        :icon="checkmarkCircle"
                        slot="end"
                        class="check-icon"
                    />
                  </ion-item>

                  <div v-if="categories.length === 0" class="empty-categories">
                    <ion-icon :icon="folderOutline" class="empty-icon" />
                    <p>{{ t('addItem.noCategories') }}</p>
                  </div>
                </ion-list>
              </div>
            </div>
          </div>
        </ion-content>
      </ion-modal>

      <!-- Unit Modal -->
      <ion-modal
          :is-open="isUnitModalOpen"
          @didDismiss="closeUnitModal"
          :initial-breakpoint="0.8"
          :breakpoints="[0, 0.8, 1.0]"
      >
        <ion-content>
          <div class="modal-content">
            <div class="handle" />
            <div class="modal-header">
              {{ t('addItem.setUnit') }}
            </div>
            <div class="modal-body ion-padding">
              <div class="unit-helper-card">
                <p class="helper-text">
                  {{ t('addItem.unitHelper') }}
                </p>

                <div class="unit-setup-container">
                  <ion-row class="ion-align-items-center ion-nowrap">

                    <!-- Main Unit -->
                    <ion-col size="5">
                      <my-input  v-model="newMainUnit" :label="t('units.box')" />
                    </ion-col>

                    <!-- Quantity -->
                    <ion-col size="3">
                      <my-input  v-model="unitQty" type="number"  />
                    </ion-col>

                    <!-- Sub Unit -->
                    <ion-col size="4">
                      <my-input  v-model="newSubUnit" :label="t('units.piece')"/>
                    </ion-col>

                  </ion-row>


                  <div class="unit-example">
                    <span class="example-text">{{ t('addItem.example') }}:</span>
                    <span class="example-unit">1 {{ t('units.box') }} = 12 {{ t('units.piece') }}</span>
                  </div>
                </div>

                <ion-button
                    expand="block"
                    mode="ios"
                    class="unit-save-btn"
                    @click="addNewUnit"
                    :disabled="!newMainUnit"
                >
                  {{ t('addItem.unitSave') }}
                </ion-button>
              </div>

              <div class="section-divider">
                {{ t('addItem.commonUnits') }}
              </div>
              <div class="unit-grid">
                <div
                    v-for="u in units"
                    :key="u.uid"
                    :class="['unit-chip', store.formData.unit_uid === u.uid ? 'active-chip' : '']"
                    @click="selectUnit(u)"
                >
                  {{ u.unit_name }}
                  <span v-if="u.sub_unit_name" class="unit-sub-label">
                    (1 = {{ u.sub_unit_qty }} {{ u.sub_unit_name }})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </ion-content>
      </ion-modal>

      <!-- Duplicate Product Modal -->
      <ion-modal
          :is-open="isDuplicateModalOpen"
          @didDismiss="closeDuplicateModal"
          :initial-breakpoint="0.6"
          :breakpoints="[0.4, 0.6, 0.8]"
          class="duplicate-modal"
      >
        <ion-content>
          <div class="modal-content">
            <div class="handle" />
            <div class="modal-header warning-header">
              <ion-icon :icon="alertCircleOutline" class="warning-icon" />
              {{ t('addItem.duplicateFound') }}
            </div>
            <div class="modal-body">
              <p class="duplicate-message">
                {{ duplicateMessage }}
              </p>

              <div v-if="duplicateProduct" class="duplicate-product-details">
                <div class="detail-row">
                  <span class="detail-label">{{ t('addItem.itemName') }}:</span>
                  <span class="detail-value">{{ duplicateProduct.name }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">{{ t('addItem.category') }}:</span>
                  <span class="detail-value">{{ duplicateProduct.category_name || '-' }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">{{ t('addItem.salePrice') }}:</span>
                  <span class="detail-value">{{currency}}{{ duplicateProduct.sale_price || 0 }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">{{ t('addItem.currentStock') }}:</span>
                  <span class="detail-value">{{ duplicateProduct.current_stock || 0 }} {{ duplicateProduct.unit_name || '' }}</span>
                </div>
                <div v-if="duplicateProduct.barcode" class="detail-row">
                  <span class="detail-label">{{ t('addItem.barcode') }}:</span>
                  <span class="detail-value">{{ duplicateProduct.barcode }}</span>
                </div>
              </div>

              <div class="duplicate-actions">
                <ion-button
                    expand="block"
                    fill="outline"
                    @click="closeDuplicateModal"
                >
                  {{ t('common.continue') }}
                </ion-button>
                <ion-button
                    expand="block"
                    @click="viewDuplicateProduct"
                >
                  {{ t('addItem.viewProduct') }}
                </ion-button>
              </div>
            </div>
          </div>
        </ion-content>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter, useRoute } from 'vue-router';
import debounce from 'lodash/debounce';
import { format, parseISO, addMonths, addYears, differenceInDays } from 'date-fns';

import {
  IonPage, IonContent, IonIcon, IonItem, IonLabel, IonInput,
  IonGrid, IonRow, IonCol, IonButton, IonModal, IonList, IonSpinner,
  IonSegment, IonSegmentButton, IonSegmentView, IonSegmentContent, onIonViewWillEnter
} from '@ionic/vue';

import {
  helpCircleOutline,
  chevronForward,
  chevronDown,
  scanOutline,
  checkmarkCircle,
  constructOutline,
  folderOutline,
  addOutline,
  alertCircleOutline,
  closeOutline,
  informationCircleOutline,
  pricetagOutline,
  cubeOutline,
  trendingUpOutline,
  trendingDownOutline,
  removeCircleOutline,
  calendarOutline,
  globeOutline,
  imagesOutline,
  starOutline,
  star,
  cameraOutline
} from 'ionicons/icons';

import {CustomHeader, MyFileInput, MyImagePicker, MyInput, MyTextarea, MyDatePicker} from "@/components/index.js";
import {useAlert, useCapacitor, useFunction, appStore} from "@/lib/index.js";
import MyFooter from "@/components/MyFooter.vue";
import qb from "@/services/index.js";
import MySelect from "@/components/MySelect.vue";

const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const store = appStore();
const { uid, getUserUid, getBusinessUid, LFA, getCurrency, dataSync } = useFunction();
const { scanBarcode } = useCapacitor();
const { toastAlert } = useAlert()

// Currency
const currency = ref('৳');

// Check if editing
const isEditing = computed(() => !!route.params.uid);
const productUid = computed(() => route.params.uid);

// Refs
const openImagePicker = ref(null);
const imagePickerRef = ref(null);
const imagePickerRefs = ref([]); // For existing image slots
const emptySlotPickerRefs = ref([]); // For empty slots
const isSaving = ref(false);
const activeTab = ref('stock');
const isCategoryModalOpen = ref(false);
const isUnitModalOpen = ref(false);
const isDuplicateModalOpen = ref(false);

// Today's date for reference
const today = ref(new Date().toISOString());

// Duplicate checking
const duplicateNameWarning = ref(false);
const duplicateBarcodeWarning = ref(false);
const duplicateProduct = ref(null);
const duplicateType = ref(null);
const duplicateMessage = ref('');

// Category
const newCategoryName = ref('');
const categories = ref([]);

// Unit
const units = ref([]);
const newMainUnit = ref('');
const newSubUnit = ref('');
const unitQty = ref('');

// Advanced Properties
const advancedProperties = ref([]);

// Online Sale Images - Store as array of 5 slots (null for empty)
const productImages = ref([]);
const selectedCoverIndex = ref(null);
const onlineSaleImageError = ref(false);

// Cache for user and business UIDs
const userUid = ref(null);
const businessUid = ref(null);

// Flag to prevent calculation loops
const isCalculating = ref(false);

// Computed property for empty slots
const emptySlots = computed(() => {
  const slots = [];
  for (let i = productImages.value.length; i < 5; i++) {
    slots.push(i);
  }
  return slots;
});

// Expiry quick options
const expiryQuickOptions = computed(() => [
  { label: t('addItem.expiryMonth'), value: 'nextMonth' },
  { label: t('addItem.expiryYear'), value: 'nextYear' }
]);

// ========== COMPUTED PROPERTIES ==========
const pageTitle = computed(() =>
    isEditing.value ? t('addItem.editTitle') : t('addItem.title')
);

const saveButtonText = computed(() =>
    isEditing.value ? t('addItem.updateItem') : t('addItem.saveItem')
);

const isFormValid = computed(() => {
  let baseValid = store.formData.name?.trim() && !Object.keys(store.errors).some(key => store.errors[key]);

  // Check online sale image requirement
  if (store.formData.online_sale === 1) {
    return baseValid && productImages.value.length === 5 && selectedCoverIndex.value !== null;
  }

  return baseValid;
});

// Price calculations
const salePriceNum = computed(() => parseFloat(store.formData.sale_price) || 0);
const purchasePriceNum = computed(() => parseFloat(store.formData.purchase_price) || 0);
const totalPurchasePriceNum = computed(() => parseFloat(store.formData.total_purchase_price) || 0);
const currentStockNum = computed(() => store.formData.has_unlimited === 1 ? 0 : (parseFloat(store.formData.current_stock) || 0));
const discountNum = computed(() => parseFloat(store.formData.discount) || 0);
const discountType = computed(() => store.formData.discount_type || 'percentage');

// Per Unit Price Calculation
const perUnitPrice = computed(() => {
  if (totalPurchasePriceNum.value > 0 && currentStockNum.value > 0) {
    return totalPurchasePriceNum.value / currentStockNum.value;
  }
  return purchasePriceNum.value;
});

// Profit/Loss Calculation
const profitLoss = computed(() => {
  if (salePriceNum.value > 0 && perUnitPrice.value > 0) {
    return salePriceNum.value - perUnitPrice.value;
  }
  return null;
});

const profitLossPercentage = computed(() => {
  if (profitLoss.value !== null && perUnitPrice.value > 0) {
    return ((profitLoss.value / perUnitPrice.value) * 100).toFixed(1);
  }
  return '0';
});

const profitLossClass = computed(() => {
  if (profitLoss.value > 0) return 'profit';
  if (profitLoss.value < 0) return 'loss';
  return 'break-even';
});

const profitLossIcon = computed(() => {
  if (profitLoss.value > 0) return trendingUpOutline;
  if (profitLoss.value < 0) return trendingDownOutline;
  return removeCircleOutline;
});

const profitLossLabel = computed(() => {
  if (profitLoss.value > 0) return t('addItem.profit');
  if (profitLoss.value < 0) return t('addItem.loss');
  return t('addItem.breakEven');
});

// Stock Value Calculation
const stockValue = computed(() => {
  if (totalPurchasePriceNum.value > 0) {
    return totalPurchasePriceNum.value;
  }
  if (purchasePriceNum.value > 0 && currentStockNum.value > 0) {
    return purchasePriceNum.value * currentStockNum.value;
  }
  return 0;
});

// Date validation
const dateValidationMessage = computed(() => {
  if (store.formData.manufacturing_date && store.formData.expiry_date) {
    const manuDate = new Date(store.formData.manufacturing_date);
    const expDate = new Date(store.formData.expiry_date);

    if (expDate < manuDate) {
      return t('addItem.expiryBeforeManufacturing');
    }
  }
  return '';
});

// Expiry Status
const getExpiryStatusClass = computed(() => {
  if (!store.formData.expiry_date) return '';
  const daysUntilExpiry = differenceInDays(parseISO(store.formData.expiry_date), new Date());
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring-soon';
  return 'valid';
});

const getExpiryStatusIcon = computed(() => {
  if (!store.formData.expiry_date) return calendarOutline;
  const daysUntilExpiry = differenceInDays(parseISO(store.formData.expiry_date), new Date());
  if (daysUntilExpiry < 0) return closeOutline;
  if (daysUntilExpiry <= 30) return alertCircleOutline;
  return checkmarkCircle;
});

const getExpiryStatusText = computed(() => {
  if (!store.formData.expiry_date) return '';
  const daysUntilExpiry = differenceInDays(parseISO(store.formData.expiry_date), new Date());
  if (daysUntilExpiry < 0) return t('addItem.expired');
  if (daysUntilExpiry === 0) return t('addItem.expiresToday');
  if (daysUntilExpiry <= 30) return t('addItem.expiresIn', { days: daysUntilExpiry });

  try {
    const formattedDate = format(parseISO(store.formData.expiry_date), 'dd/MM/yyyy');
    return t('addItem.validUntil', { date: formattedDate });
  } catch {
    return t('addItem.valid');
  }
});

const discountedPrice = computed(() => {
  const price = salePriceNum.value;
  const discount = discountNum.value;

  if (price <= 0 || discount <= 0) return price;

  if (discountType.value === 'percentage') {
    return price - (price * discount / 100);
  }
  return Math.max(0, price - discount);
});

const discountAmount = computed(() => salePriceNum.value - discountedPrice.value);

const showDiscountedPrice = computed(() =>
    salePriceNum.value > 0 && discountNum.value > 0 && discountedPrice.value < salePriceNum.value
);

const discountPlaceholder = computed(() =>
    discountType.value === 'percentage'
        ? t('addItem.discountPercentagePlaceholder')
        : t('addItem.discountFixedPlaceholder')
);

const discountOptions = computed(() => [
  { key: t('addItem.percentage'), value: 'percentage' },
  { key: `৳ ${t('addItem.fixed')}`, value: 'fixed' },
]);

// Price info message
const showPriceInfo = computed(() => {
  return purchasePriceNum.value > 0 && currentStockNum.value > 0 && totalPurchasePriceNum.value === 0;
});

const priceInfoMessage = computed(() => {
  if (showPriceInfo.value) {
    const calculatedTotal = purchasePriceNum.value * currentStockNum.value;
    return t('addItem.totalPriceInfo', { amount: formatPrice(calculatedTotal) });
  }
  return '';
});

// Formatted prices
const formattedDiscountedPrice = computed(() => formatPrice(discountedPrice.value));
const formattedDiscountAmount = computed(() => formatPrice(discountAmount.value));

// Unit name
const unitName = computed(() => store.formData.unit_name || t('units.piece'));

// ========== FUNCTIONS ==========
const formatPrice = (price) => {
  if (!price && price !== 0) return '0';
  const numPrice = Number(price);
  if (isNaN(numPrice)) return '0';

  return numPrice.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  });
};


// Calculate from total purchase price
const calculateFromTotalPrice = () => {
  if (isCalculating.value) return;

  isCalculating.value = true;

  try {
    store.formData.manual_total_purchase = true;

    if (totalPurchasePriceNum.value > 0 && currentStockNum.value > 0 && store.formData.has_unlimited !== 1) {
      store.formData.purchase_price = totalPurchasePriceNum.value / currentStockNum.value;
    }

    updateAllCalculations();
  } finally {
    isCalculating.value = false;
  }
};

// Calculate from single purchase price
const calculateFromSinglePrice = () => {
  if (isCalculating.value) return;

  isCalculating.value = true;

  try {
    if (purchasePriceNum.value > 0 && currentStockNum.value > 0 && store.formData.has_unlimited !== 1) {
      store.formData.total_purchase_price = purchasePriceNum.value * currentStockNum.value;
      store.formData.manual_total_purchase = false;
    }

    updateAllCalculations();
  } finally {
    isCalculating.value = false;
  }
};

// Calculate from stock change
const calculateFromStock = () => {
  if (isCalculating.value) return;

  isCalculating.value = true;

  try {
    if (totalPurchasePriceNum.value > 0 && currentStockNum.value > 0 && store.formData.has_unlimited !== 1) {
      store.formData.purchase_price = totalPurchasePriceNum.value / currentStockNum.value;
    }
    else if (purchasePriceNum.value > 0 && currentStockNum.value > 0 && store.formData.has_unlimited !== 1) {
      if (!store.formData.manual_total_purchase) {
        store.formData.total_purchase_price = purchasePriceNum.value * currentStockNum.value;
      }
    }

    updateAllCalculations();
  } finally {
    isCalculating.value = false;
  }
};

// Update all calculations
const updateAllCalculations = () => {
  // Triggers computed property updates
};

// Date validation function
const validateDates = () => {
  // This will trigger the computed property update
};

// Debounced functions
const debouncedCheckName = debounce(async () => {
  await checkDuplicateName();
}, 500);

const debouncedCheckBarcode = debounce(async () => {
  await checkDuplicateBarcode();
}, 500);

// Update discounted price
const updateDiscountedPrice = () => {
  validateDiscount();
};

// Validate discount
const validateDiscount = () => {
  const price = salePriceNum.value;
  const discount = discountNum.value;

  if (price <= 0 || discount <= 0) {
    delete store.errors.discount_exceeds;
    return true;
  }

  if (discountType.value === 'percentage' && discount > 100) {
    store.errors.discount_exceeds = t('addItem.discountPercentageExceeds');
    return false;
  }

  if (discountType.value === 'fixed' && discount >= price) {
    store.errors.discount_exceeds = t('addItem.discountExceedsPrice');
    return false;
  }

  delete store.errors.discount_exceeds;
  return true;
};

// ========== ONLINE SALE FUNCTIONS ==========
const toggleOnlineSale = () => {
  store.formData.online_sale = store.formData.online_sale === 1 ? 0 : 1;

  // Reset images when toggling off
  if (store.formData.online_sale === 0) {
    productImages.value = [];
    selectedCoverIndex.value = null;
    onlineSaleImageError.value = false;
    imagePickerRefs.value = [];
    emptySlotPickerRefs.value = [];
  }
};

const setImagePickerRef = (el, index) => {
  if (el) {
    imagePickerRefs.value[index] = el;
  }
};

const setEmptySlotPickerRef = (el, slot) => {
  if (el) {
    emptySlotPickerRefs.value[slot] = el;
  }
};

const onImageSelectedForSlot = async (imagePath, index) => {
  if (imagePath && productImages.value[index]) {
    // Replace existing image
    productImages.value[index] = imagePath;
    await toastAlert('success', t('addItem.imageUpdated'));
  }
};

const onImageSelectedForEmptySlot = async (imagePath, slot) => {
  if (imagePath && productImages.value.length < 5) {
    // Add new image to the slot
    productImages.value.push(imagePath);
    onlineSaleImageError.value = false;
    await toastAlert('success', t('addItem.imageAdded'));

    // If this is the first image, set it as cover automatically
    if (productImages.value.length === 1 && selectedCoverIndex.value === null) {
      selectedCoverIndex.value = 0;
      store.formData.image_url = productImages.value[0];
    }
  } else if (productImages.value.length >= 5) {
    await toastAlert('warning', t('addItem.maxFiveImages'));
  }
};

const onImageRemovedFromSlot = async (index) => {
  if (index !== undefined && productImages.value[index]) {
    // Remove the image from array
    productImages.value.splice(index, 1);

    // Reset cover selection if removed image was cover
    if (selectedCoverIndex.value === index) {
      selectedCoverIndex.value = null;
      // If there are remaining images, set the first as cover
      if (productImages.value.length > 0) {
        selectedCoverIndex.value = 0;
        store.formData.image_url = productImages.value[0];
      } else {
        store.formData.image_url = null;
      }
    } else if (selectedCoverIndex.value > index) {
      // Adjust cover index if cover was after removed image
      selectedCoverIndex.value--;
    }

    // Clean up references
    imagePickerRefs.value[index] = null;

    await toastAlert('success', t('addItem.imageRemoved'));
  }
};

const removeImage = (index) => {
  onImageRemovedFromSlot(index);
};

const selectCoverImage = (index) => {
  selectedCoverIndex.value = index;
  store.formData.image_url = productImages.value[index];
  toastAlert('success', t('addItem.coverImageSelected'));
};

const addNewImageToSlot = (slot) => {
  if (productImages.value.length >= 5) {
    toastAlert('warning', t('addItem.maxFiveImages'));
    return;
  }

  if (emptySlotPickerRefs.value[slot]) {
    emptySlotPickerRefs.value[slot].selectImage();
  }
};

const editImage = (index) => {
  if (imagePickerRefs.value[index]) {
    imagePickerRefs.value[index].selectImage();
  }
};

// ========== DATA LOADING ==========
const loadUserAndBusiness = async () => {
  userUid.value = await getUserUid();
  businessUid.value = await getBusinessUid();
  currency.value = await getCurrency();
};

// ========== DUPLICATE CHECKING ==========
const checkDuplicateName = async () => {
  const name = store.formData.name?.trim();
  if (!name) {
    duplicateNameWarning.value = false;
    return;
  }

  try {
    let query = qb
        .table('products')
        .where('name', name)
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value);

    if (isEditing.value) {
      query = query.where('uid', '!=', productUid.value);
    }

    const existing = await query.first();
    duplicateNameWarning.value = !!existing;
    if (existing) {
      duplicateProduct.value = existing;
      duplicateType.value = 'name';
    }
  } catch (error) {
    console.error('Error checking duplicate name:', error);
  }
};

const checkDuplicateBarcode = async (showModal = false) => {
  const barcode = store.formData.barcode?.trim();

  store.errors.barcode = '';
  duplicateProduct.value = null;
  duplicateType.value = null;
  if (!barcode) {
    duplicateBarcodeWarning.value = false;
    return;
  }

  try {
    let query = qb
        .table('products')
        .where('barcode', barcode)
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value);

    if (isEditing.value) {
      query = query.where('uid', '!=', productUid.value);
    }

    const existing = await query.first();
    duplicateBarcodeWarning.value = !!existing;

    if (existing) {
      duplicateProduct.value = existing;
      duplicateType.value = 'barcode';
      if (showModal) showDuplicateModal('barcode');
    } else {
      duplicateProduct.value = null;
      duplicateType.value = null;
    }
  } catch (error) {
    console.error('Error checking duplicate barcode:', error);
  }
};

// ========== MODAL FUNCTIONS ==========
const showDuplicateModal = (type) => {
  duplicateType.value = type;
  duplicateMessage.value = type === 'name'
      ? t('addItem.duplicateNameMessage')
      : t('addItem.duplicateBarcodeMessage');
  isDuplicateModalOpen.value = true;
};

const closeDuplicateModal = () => {
  isDuplicateModalOpen.value = false;
};

const viewDuplicateProduct = () => {
  if (duplicateProduct.value) {
    closeDuplicateModal();
    router.push(`/products_details/${duplicateProduct.value.uid}`);
  }
};

// ========== CATEGORY FUNCTIONS ==========
const openCategoryModal = () => {
  isCategoryModalOpen.value = true;
};

const closeCategoryModal = () => {
  isCategoryModalOpen.value = false;
  newCategoryName.value = '';
};

const loadCategories = async () => {
  try {
    categories.value = await qb
        .table('product_categories')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .where('status',1)
        .orderBy('created_at', 'desc')
        .get();
  } catch (error) {
    console.error('Error loading categories:', error);
  }
};

const addCategory = async () => {
  if (!newCategoryName.value.trim()) return;

  try {
    const categoryData = {
      uid: uid(),
      user_uid: userUid.value,
      business_uid: businessUid.value,
      name: newCategoryName.value.trim(),
      description: '',
      status: 1,
    };

    const result = await qb.table('product_categories').insert(categoryData);
    dataSync({tableName: 'product_categories',data: categoryData})
    if (result.success) {
      categories.value.unshift(categoryData);
      selectCategory(categoryData);
      toastAlert('success', t('addItem.categoryAdded'));
    }
  } catch (error) {
    console.error('Error adding category:', error);
    toastAlert('error', t('common.error'));
  }
};

const selectCategory = (cat) => {
  store.formData.product_category_uid = cat.uid;
  store.formData.category_name = cat.name;
  closeCategoryModal();
};

// ========== UNIT FUNCTIONS ==========
const openUnitModal = () => {
  isUnitModalOpen.value = true;
};

const closeUnitModal = () => {
  isUnitModalOpen.value = false;
  newMainUnit.value = '';
  newSubUnit.value = '';
  unitQty.value = '';
};

const loadUnits = async () => {
  try {
    if (!userUid.value || !businessUid.value) {
      console.log('UID not ready');
      return;
    }

    const data = await qb.table('product_units')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .where('status',1)
        .get();
    units.value = data;

  } catch (error) {
    console.error('Error loading units:', error);
    units.value = [];
  }
};

const addNewUnit = async () => {
  if (!newMainUnit.value.trim()) return;

  try {
    const unitUid = uid();
    let displayName = newMainUnit.value.trim();

    if (newSubUnit.value && unitQty.value) {
      displayName = `${displayName} (${unitQty.value} ${newSubUnit.value})`;
    }

    const unitData = {
      uid: unitUid,
      user_uid: userUid.value,
      business_uid: businessUid.value,
      unit_name: displayName,
      status: 1,
      sub_unit_name: newSubUnit.value.trim() || null,
      sub_unit_qty: unitQty.value ? parseFloat(unitQty.value) : null,
    };

    const result = await qb.table('product_units').insert(unitData);
    dataSync({tableName: 'product_units', data: unitData})
    if (result.success) {
      units.value.unshift(unitData);
      selectUnit(unitData);
      toastAlert('success', t('addItem.unitAdded'));
    }
  } catch (error) {
    console.error('Error adding unit:', error);
    toastAlert('error', t('common.error'));
  }
};

const selectUnit = (u) => {
  store.formData.unit_uid = u.uid;
  store.formData.unit_name = u.unit_name;
  closeUnitModal();
};

// ========== STOCK FUNCTIONS ==========
const toggleUnlimitedStock = () => {
  if (store.formData.has_unlimited === 1) {
    store.formData.has_unlimited = 0;
    store.formData.current_stock = 0;
  } else {
    store.formData.has_unlimited = 1;
    store.formData.current_stock = null;
    store.formData.low_stock_alert = 0;
    store.formData.low_stock_amount = null;

    store.formData.total_purchase_price = null;
    store.formData.purchase_price = null;
  }

  calculateFromStock();
};

const toggleLowStockAlert = () => {
  store.formData.low_stock_alert = store.formData.low_stock_alert === 1 ? 0 : 1;
  if (store.formData.low_stock_alert === 0) {
    store.formData.low_stock_amount = null;
  }
};

// ========== ADVANCED PROPERTIES ==========
const addAdvancedProperty = () => {
  advancedProperties.value.push({
    attribute_key: '',
    attribute_value: ''
  });
};

const removeAdvancedProperty = (index) => {
  advancedProperties.value.splice(index, 1);
};

// ========== BARCODE SCAN ==========
const scan = async () => {
  try {
    const barcode = await scanBarcode();
    if (barcode) {
      store.formData.barcode = barcode;
      await checkDuplicateBarcode(true);
    }
  } catch (error) {
    console.error('Error scanning barcode:', error);
    toastAlert('error', t('common.error'));
  }
};

// ========== IMAGE FUNCTIONS ==========
const onImageSelected = async (relativePath) => {
  try {
    store.formData.image_url = relativePath;
    await toastAlert('success', t('messages.photo_updated'));
  } catch(e) {
    console.error('Error setting image:', e);
  }
};

const onImageRemoved = async (success) => {
  if (!success) {
    await toastAlert('error', t('messages.remove_failed'));
    return;
  }
  store.formData.image_url = null;
  await toastAlert('success', t('messages.photo_removed'));
};

// ========== VALIDATION ==========
const validateForm = async () => {
  const errors = {};

  if (!store.formData.name?.trim()) {
    errors.name = t('addItem.nameRequired');
  }

  if (store.formData.barcode) {
    let query = qb
        .table('products')
        .where('barcode', store.formData.barcode.trim())
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value);

    if (isEditing.value) {
      query = query.where('uid', '!=', productUid.value);
    }

    const existing = await query.first();
    if (existing) errors.barcode = t('addItem.barcodeExists');
  }

  if (!store.formData.unit_uid) {
    errors.unit_uid = t('addItem.unitRequired');
  }

  // Validate online sale images
  if (store.formData.online_sale === 1) {
    if (productImages.value.length === 0) {
      onlineSaleImageError.value = true;
      errors.online_sale_images = t('addItem.requiredOneImages');
    } else if (selectedCoverIndex.value === null) {
      errors.cover_image = t('addItem.selectCoverImage');
    } else {
      onlineSaleImageError.value = false;
    }
  }

  const tax = parseFloat(store.formData.tax) || 0;
  const vat = parseFloat(store.formData.vat) || 0;

  if (tax < 0 || tax > 100) errors.tax = t('addItem.taxRangeError');
  if (vat < 0 || vat > 100) errors.vat = t('addItem.vatRangeError');

  store.errors = errors;
  return Object.keys(errors).length === 0;
};

const validateTaxAmount = () => {
  const tax = parseFloat(store.formData.tax) || 0;
  const vat = parseFloat(store.formData.vat) || 0;

  store.errors.tax = ''
  store.errors.vat = ''

  if (tax < 0 || tax > 100) store.errors.tax = t('addItem.taxRangeError');
  if (vat < 0 || vat > 100) store.errors.vat = t('addItem.vatRangeError');
}

// ========== LOAD PRODUCT DATA ==========
const loadProductData = async () => {
  if (!isEditing.value) return;

  try {
    const product = await qb
        .table('products')
        .where('uid', productUid.value)
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .first();

    if (!product) {
      toastAlert('error', t('addItem.productNotFound'));
      router.back();
      return;
    }

    Object.assign(store.formData, product);
    store.formData.discount_type ||= 'percentage';

    if (product.total_purchase_price) {
      store.formData.manual_total_purchase = true;
    }

    if (product.product_category_uid) {
      const category = await qb.table('product_categories').where('uid', product.product_category_uid).first();
      if (category) store.formData.category_name = category.name;
    }

    if (product.unit_uid) {
      const unit = await qb.table('product_units').where('uid', product.unit_uid).first();
      if (unit) store.formData.unit_name = unit.unit_name;
    }

    // Load advanced properties from product_attributes JSON field
    if (product.product_attributes) {
      try {
        advancedProperties.value = JSON.parse(product.product_attributes) || [];
      } catch (e) {
        console.error('Error parsing product attributes:', e);
        advancedProperties.value = [];
      }
    } else {
      advancedProperties.value = [];
    }

    // Load online sale images
    if (product.images) {
      try {
        const imagesArray = JSON.parse(product.images) || [];
        productImages.value = imagesArray;
        // Find cover image index
        if (product.image_url && productImages.value.length > 0) {
          const coverIndex = productImages.value.findIndex(img => img === product.image_url);
          if (coverIndex !== -1) {
            selectedCoverIndex.value = coverIndex;
          }
        }
      } catch (e) {
        console.error('Error parsing product images:', e);
        productImages.value = [];
      }
    }

  } catch (error) {
    console.error('Error loading product:', error);
    toastAlert('error', t('common.error'));
  }
};

// ========== SAVE PRODUCT ==========
const saveItem = async () => {
  if (!await validateForm()) return;

  isSaving.value = true;

  try {
    const productId = isEditing.value ? productUid.value : uid();

    let finalTotalPurchasePrice = store.formData.total_purchase_price;
    let finalPurchasePrice = store.formData.purchase_price;

    if (store.formData.has_unlimited !== 1) {
      if (finalTotalPurchasePrice && finalTotalPurchasePrice > 0) {
        // Keep as is
      }
      else if (finalPurchasePrice && finalPurchasePrice > 0 && currentStockNum.value > 0) {
        finalTotalPurchasePrice = finalPurchasePrice * currentStockNum.value;
      }
      else {
        finalTotalPurchasePrice = 0;
        finalPurchasePrice = 0;
      }
    } else {
      finalTotalPurchasePrice = null;
      finalPurchasePrice = null;
    }

    // Filter and prepare advanced properties - only keep those with both key and value
    const validProperties = advancedProperties.value.filter(
        prop => prop.attribute_key?.trim() && prop.attribute_value?.trim()
    );

    const productData = {
      uid: productId,
      user_uid: userUid.value,
      business_uid: businessUid.value,
      product_category_uid: store.formData.product_category_uid || null,
      unit_uid: store.formData.unit_uid || null,
      name: store.formData.name.trim(),
      barcode: store.formData.barcode || null,
      description: store.formData.description || '',
      current_stock: store.formData.has_unlimited === 1 ? null : (store.formData.current_stock || 0),
      has_unlimited: store.formData.has_unlimited,
      low_stock_alert: store.formData.low_stock_alert,
      low_stock_amount: store.formData.low_stock_alert === 1 ? (store.formData.low_stock_amount || 0) : null,
      sale_price: salePriceNum.value,
      purchase_price: finalPurchasePrice,
      total_purchase_price: finalTotalPurchasePrice,
      // Store advanced properties as JSON string
      product_attributes: validProperties.length > 0 ? JSON.stringify(validProperties) : null,
      // Store product images for online sale
      images: store.formData.online_sale === 1 && productImages.value.length > 0 ? JSON.stringify(productImages.value) : null,
      // Cover image is the selected image from the gallery
      image_url: store.formData.online_sale === 1 && selectedCoverIndex.value !== null ? productImages.value[selectedCoverIndex.value] : store.formData.image_url,
      tax: parseFloat(store.formData.tax) || 0,
      vat: parseFloat(store.formData.vat) || 0,
      discount: discountNum.value,
      discount_type: discountType.value,
      status: store.formData.status || 1,
      manufacturing_date: store.formData.manufacturing_date || null,
      expiry_date: store.formData.expiry_date || null,
      online_sale: store.formData.online_sale || 0
    };

    const result = isEditing.value
        ? await qb.table('products').where('uid', productId).update(productData)
        : await qb.table('products').insert(productData);

    if (!result.success) throw new Error('Failed to save product');

    store.formData.manual_total_purchase = false;
    store.formData = {};
    store.errors = {}

    await toastAlert('success', isEditing.value ? t('addItem.updateSuccess') : t('addItem.saveSuccess'));

    // Sync with backend if needed
    await dataSync({tableName:'products', data: productData });

    router.back();

  } catch (error) {
    console.error('Error saving product:', error);
    toastAlert('error', t('common.error'));
  } finally {
    isSaving.value = false;
  }
};

// ========== WATCHERS ==========
watch([salePriceNum, discountNum, discountType], () => {
  updateDiscountedPrice();
}, { immediate: true });

watch([purchasePriceNum, totalPurchasePriceNum, currentStockNum, salePriceNum], () => {
  // Triggers computed property updates
}, { immediate: true });

watch(() => store.formData.has_unlimited, (newVal) => {
  if (newVal === 1) {
    store.formData.manual_total_purchase = false;
  }
});

// Watch for date changes to validate
watch(() => [store.formData.manufacturing_date, store.formData.expiry_date], () => {
  validateDates();
}, { deep: true });

// ========== ON MOUNTED ==========
onIonViewWillEnter(async () => {
  await loadUserAndBusiness()
  await loadCategories()
  await loadUnits()

  if (isEditing.value) {
    await loadProductData();
  } else {
    store.formData.discount_type = 'percentage';
    store.formData.manual_total_purchase = false;
    store.formData.online_sale = 0;
    if (units.value.length > 0 && !store.formData.unit_uid) {
      selectUnit(units.value[0]);
    }
  }
});
</script>

<style scoped>
/* Add new styles for online sale section */
.online-sale-section {
  background: var(--card-background);
  border-radius: var(--radius-lg);
  padding: 16px;
  border: 1px solid var(--card-border);
}

.online-sale-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.online-sale-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--ion-color-primary);
}

.online-sale-icon {
  font-size: 20px;
  color: var(--ion-color-primary);
}

.image-gallery-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 500;
  color: var(--ion-text-color);
}

.required-star {
  color: var(--ion-color-danger);
  margin-left: 2px;
}

.image-counter {
  margin-left: auto;
  font-size: 12px;
  color: var(--ion-color-medium);
}

.image-gallery {
  display: grid;
  grid-template-columns: repeat(5, 1fr); /* 1 line e 5 ta */
  gap: 12px;
  margin-bottom: 12px;
}

.image-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid transparent;
  transition: all 0.2s ease;
}

.image-item.cover-image {
  border-color: var(--ion-color-primary);
  box-shadow: 0 0 0 2px rgba(var(--ion-color-primary-rgb), 0.3);
}

.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.image-item:hover .image-overlay {
  opacity: 1;
}

.overlay-buttons {
  display: flex;
  gap: 12px;
}

.overlay-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.overlay-btn.edit-btn {
  background: var(--ion-color-tertiary);
  color: white;
}


.overlay-btn:hover {
  transform: scale(1.1);
}

.overlay-btn ion-icon {
  font-size: 18px;
}

.cover-badge {
  position: absolute;
  bottom: 8px;
  left: 8px;
  background: var(--ion-color-primary);
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 7px;
  display: flex;
  align-items: center;
  gap: 4px;
  z-index: 2;
}

.cover-badge ion-icon {
  font-size: 12px;
}

.image-upload-box {
  aspect-ratio: 1;
  border: 2px dashed var(--card-border);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: var(--ion-input-bg);
  position: relative;
}

.image-upload-box:hover {
  border-color: var(--ion-color-primary);
  background: color-mix(in srgb, var(--ion-color-primary) 5%, transparent);
}

.image-upload-box .upload-icon {
  font-size: 24px;
  color: var(--ion-color-medium);
}

.image-upload-box span {
  font-size: 12px;
  color: var(--ion-color-medium);
}

/* All other existing styles remain exactly the same */
.validation-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
}

.validation-hint.error {
  background: color-mix(in srgb, var(--ion-color-danger) 10%, transparent);
  color: var(--ion-color-danger);
  border: 1px solid color-mix(in srgb, var(--ion-color-danger) 30%, transparent);
}

.validation-hint.success {
  background: color-mix(in srgb, var(--ion-color-success) 10%, transparent);
  color: var(--ion-color-success);
  border: 1px solid color-mix(in srgb, var(--ion-color-success) 30%, transparent);
}

.validation-hint.warning {
  background: color-mix(in srgb, var(--ion-color-warning) 10%, transparent);
  color: var(--ion-color-warning);
  border: 1px solid color-mix(in srgb, var(--ion-color-warning) 30%, transparent);
}

.validation-hint ion-icon {
  font-size: 18px;
}

/* Calculation Card Styles */
.calculation-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  background: var(--card-background);
  border: 1px solid var(--card-border);
  box-shadow: 0 2px 8px var(--card-shadow);
  transition: transform 0.2s ease;
}

.calculation-card:hover {
  transform: translateY(-2px);
}

.calculation-card.purchase-per-unit {
  background: linear-gradient(135deg, rgba(var(--ion-color-tertiary-rgb), 0.1), rgba(var(--ion-color-primary-rgb), 0.05));
  border-color: var(--ion-color-tertiary);
}

.calculation-card.profit {
  background: linear-gradient(135deg, rgba(var(--ion-color-success-rgb), 0.1), rgba(var(--ion-color-primary-rgb), 0.05));
  border-color: var(--ion-color-success);
}

.calculation-card.loss {
  background: linear-gradient(135deg, rgba(var(--ion-color-danger-rgb), 0.1), rgba(var(--ion-color-primary-rgb), 0.05));
  border-color: var(--ion-color-danger);
}

.calculation-card.break-even {
  background: linear-gradient(135deg, rgba(var(--ion-color-warning-rgb), 0.1), rgba(var(--ion-color-primary-rgb), 0.05));
  border-color: var(--ion-color-warning);
}

.calculation-card.stock-value {
  background: linear-gradient(135deg, rgba(var(--ion-color-primary-rgb), 0.1), rgba(var(--ion-color-secondary-rgb), 0.05));
  border-color: var(--ion-color-primary);
}

.calculation-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.calculation-icon ion-icon {
  font-size: 20px;
  color: var(--ion-color-primary);
}

.calculation-card.purchase-per-unit .calculation-icon {
  background: rgba(var(--ion-color-tertiary-rgb), 0.15);
}

.calculation-card.purchase-per-unit .calculation-icon ion-icon {
  color: var(--ion-color-tertiary);
}

.calculation-card.profit .calculation-icon {
  background: rgba(var(--ion-color-success-rgb), 0.15);
}

.calculation-card.profit .calculation-icon ion-icon {
  color: var(--ion-color-success);
}

.calculation-card.loss .calculation-icon {
  background: rgba(var(--ion-color-danger-rgb), 0.15);
}

.calculation-card.loss .calculation-icon ion-icon {
  color: var(--ion-color-danger);
}

.calculation-card.break-even .calculation-icon {
  background: rgba(var(--ion-color-warning-rgb), 0.15);
}

.calculation-card.break-even .calculation-icon ion-icon {
  color: var(--ion-color-warning);
}

.calculation-card.stock-value .calculation-icon {
  background: rgba(var(--ion-color-primary-rgb), 0.15);
}

.calculation-card.stock-value .calculation-icon ion-icon {
  color: var(--ion-color-primary);
}

.calculation-content {
  flex: 1;
}

.calculation-label {
  display: block;
  font-size: 12px;
  color: var(--icon-color);
  margin-bottom: 2px;
}

.calculation-value {
  display: inline-block;
  font-size: 16px;
  font-weight: 700;
  color: var(--ion-text-color);
  margin-right: 4px;
}

.calculation-note {
  display: inline-block;
  font-size: 11px;
  color: var(--icon-color);
}

.calculation-card.profit .calculation-value {
  color: var(--ion-color-success);
}

.calculation-card.loss .calculation-value {
  color: var(--ion-color-danger);
}

.calculation-card.break-even .calculation-value {
  color: var(--ion-color-warning);
}

/* Price info styles */
.price-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: color-mix(in srgb, var(--ion-color-primary) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--ion-color-primary) 30%, transparent);
  border-radius: 8px;
  color: var(--ion-color-primary);
  font-size: 13px;
}

.price-info ion-icon {
  font-size: 18px;
}

/* Discounted price display */
.discounted-price-container {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: color-mix(in srgb, var(--ion-color-success) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--ion-color-success) 30%, transparent);
  border-radius: 12px;
  color: var(--ion-color-success);
  font-size: 14px;
  flex-wrap: wrap;
}

.discounted-price-label {
  font-weight: 600;
  color: var(--ion-color-success);
}

.discounted-price-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--ion-color-success);
}

.discount-saved {
  font-size: 12px;
  color: var(--ion-color-medium);
  margin-left: auto;
}

/* Duplicate warning styles */
.duplicate-warning {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin-top: 4px;
  background: color-mix(in srgb, var(--ion-color-warning) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--ion-color-warning) 30%, transparent);
  border-radius: 8px;
  color: var(--ion-color-warning);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.duplicate-warning:hover {
  background: color-mix(in srgb, var(--ion-color-warning) 15%, transparent);
}

.duplicate-warning .view-icon {
  margin-left: auto;
  font-size: 16px;
}

/* Date Section Styles */
.dates-info-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, rgba(var(--ion-color-primary-rgb), 0.1), rgba(var(--ion-color-secondary-rgb), 0.05));
  border-radius: 12px;
  margin-bottom: 20px;
  border: 1px solid rgba(var(--ion-color-primary-rgb), 0.2);
}

.dates-info-card ion-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
}

.dates-info-card span {
  font-size: 14px;
  font-weight: 500;
  color: var(--ion-text-color);
}

.expiry-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
}

.expiry-status.expired {
  background: color-mix(in srgb, var(--ion-color-danger) 10%, transparent);
  color: var(--ion-color-danger);
  border: 1px solid color-mix(in srgb, var(--ion-color-danger) 30%, transparent);
}

.expiry-status.expiring-soon {
  background: color-mix(in srgb, var(--ion-color-warning) 10%, transparent);
  color: var(--ion-color-warning);
  border: 1px solid color-mix(in srgb, var(--ion-color-warning) 30%, transparent);
}

.expiry-status.valid {
  background: color-mix(in srgb, var(--ion-color-success) 10%, transparent);
  color: var(--ion-color-success);
  border: 1px solid color-mix(in srgb, var(--ion-color-success) 30%, transparent);
}

.expiry-status ion-icon {
  font-size: 20px;
}

.date-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: var(--card-background);
  border-radius: 8px;
  color: var(--icon-color);
  font-size: 12px;
  border: 1px dashed var(--card-border);
}

.date-note ion-icon {
  font-size: 16px;
  color: var(--ion-color-primary);
}

/* Percentage symbol */
.percentage-symbol {
  color: var(--ion-color-medium);
  font-weight: 500;
  padding: 0 8px;
}

/* Duplicate modal styles */
.duplicate-modal .warning-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--ion-color-warning);
}

.duplicate-modal .warning-icon {
  font-size: 24px;
}

.duplicate-message {
  text-align: center;
  color: var(--ion-text-color);
  font-size: 16px;
  margin: 16px 0 24px;
  padding: 0 16px;
  line-height: 1.5;
}

.duplicate-product-details {
  background: var(--ion-item-background);
  border-radius: 12px;
  padding: 16px;
  margin: 0 16px 24px;
  border: 1px solid var(--ion-border-color);
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed var(--ion-border-color);
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  color: var(--ion-color-medium);
  font-size: 14px;
}

.detail-value {
  color: var(--ion-text-color);
  font-weight: 600;
  font-size: 14px;
}

.duplicate-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 16px 24px;
}

.duplicate-actions ion-button {
  margin: 0;
  --border-radius: 10px;
  height: 48px;
}

/* All other existing styles remain exactly the same */
.field-group { margin-bottom: 16px; margin-top: 25px; }

/* Segment Styles */
.custom-segment {
  margin-bottom: 10px;
  --background: var(--ion-card-background);
  border-radius: 10px;
  padding: 4px;
}

.custom-segment::part(button) {
  min-height: 44px;
  font-size: 14px;
  font-weight: 500;
  color: var(--ion-text-color);
  --indicator-height: 0;
}

.custom-segment::part(button-checked) {
  background: var(--ion-color-primary);
  color: white;
  border-radius: 8px;
  font-weight: 600;
}

.segment-view {
  margin-bottom: 20px;
}

.tab-body {
  padding: 4px 0;
}

.unlimited-checkbox-container {
  display: flex;
  align-items: flex-end;
}

.unlimited-checkbox {
  display: flex;
  align-items: center;
  gap: 3px;
  cursor: pointer;
  padding: 16px;
  border-radius: 8px;
  transition: all 0.2s ease;
  user-select: none;
}

.unlimited-checkbox:hover {
  background: color-mix(in srgb, var(--ion-color-primary) 5%, transparent);
}

.unlimited-checkbox.checked {
  background: color-mix(in srgb, var(--ion-color-primary) 10%, transparent);
}

.checkbox-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.check-icon {
  color: var(--ion-color-primary);
  font-size: 24px;
}

.empty-box {
  width: 20px;
  height: 20px;
  border: 2px solid var(--ion-color-medium);
  border-radius: 4px;
  transition: all 0.2s ease;
}

.unlimited-checkbox:hover .empty-box {
  border-color: var(--ion-color-primary);
}

.unlimited-checkbox.checked .empty-box {
  background: var(--ion-color-primary);
  border-color: var(--ion-color-primary);
}

.checkbox-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ion-text-color);
  white-space: nowrap;
}

.unlimited-checkbox.checked .checkbox-label {
  color: var(--ion-color-primary);
}

/* Low Stock Alert Styles */
.low-stock-container {
  background: color-mix(in srgb, var(--ion-color-warning) 8%, transparent);
  border: 1px solid color-mix(in srgb, var(--ion-color-warning) 20%, transparent);
  border-radius: var(--radius-lg);
  padding: 16px;
  margin-bottom: 16px;
}

.low-stock-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.low-stock-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--ion-color-warning);
}

.low-stock-icon {
  font-size: 20px;
  color: var(--ion-color-warning);
}

.toggle-switch {
  width: 52px;
  height: 28px;
  background: var(--ion-color-medium);
  border-radius: 100px;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
}

.toggle-switch.active {
  background: var(--ion-color-primary);
}

.toggle-slider {
  width: 24px;
  height: 24px;
  background: white;
  border-radius: 50%;
  position: absolute;
  top: 2px;
  left: 2px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
}

.toggle-switch.active .toggle-slider {
  left: 26px;
}

.low-stock-input-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid color-mix(in srgb, var(--ion-color-warning) 20%, transparent);
}

/* Advanced Information Section Styles */
.advanced-info-section {
  background: var(--card-background);
  border-radius: var(--radius-lg);
  padding: 10px;
  margin-bottom: 15px;
  border: 1px solid var(--modal-border);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--modal-border);
}

.section-icon {
  font-size: 20px;
  color: var(--ion-color-primary);
}

.section-title {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--ion-text-color);
  flex: 1;
}

.add-property-btn {
  --color: var(--ion-color-primary);
  margin: 0;
  font-size: var(--font-size-sm);
}

.properties-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.property-item {
  background: color-mix(in srgb, var(--ion-input-bg) 60%, transparent);
  border-radius: var(--radius-md);
  border: 1px solid var(--modal-border);
}

.property-row {
  display: flex;
  align-items: center;
}

.property-inputs {
  display: flex;
  align-items: center;
  flex: 1;
}

.property-key-input,
.property-value-input {
  flex: 1;
  min-height: 45px;
  --padding-start: 12px;
  --border-radius: 5px;
  border-radius: 5px;
}

.property-key-input {
  background: var(--ion-item-background);
}

.property-value-input {
  background: var(--ion-item-background);
}

.property-separator {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--ion-color-primary);
  padding: 0 4px;
}

.property-field {
  font-size: var(--font-size-sm);
  --padding-start: 0;
}

.remove-property-btn {
  --color: var(--ion-color-danger);
  margin: 0;
  padding: 0;
  min-width: 40px;
}

.properties-empty-state {
  text-align: center;
  background: color-mix(in srgb, var(--ion-input-bg) 40%, transparent);
  border-radius: var(--radius-md);
}

.empty-state-icon {
  font-size: 48px;
  color: var(--medium-color);
  margin-bottom: 12px;
  opacity: 0.5;
}

.properties-empty-state p {
  color: var(--medium-color);
  margin-bottom: 16px;
  font-size: var(--font-size-sm);
}

.add-first-property-btn {
  --border-color: var(--ion-color-primary);
  --color: var(--ion-color-primary);
}

/* Modal Elements */
.category-modal {
  --background: transparent;
}

.modal-content {
  background: var(--modal-background);
  color: var(--modal-text);
  border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.modal-header {
  text-align: center;
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  padding: 10px 0;
  border-bottom: 1px solid var(--modal-border);
  margin-bottom: 15px;
  margin-top: 15px;
  color: var(--modal-title);
  flex-shrink: 0;
}

.modal-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-add-section {
  display: flex;
  gap: 15px;
  padding: 0 var(--space-lg);
  margin-bottom: var(--space-xl);
  flex-shrink: 0;
  margin-top: 7px;
}

.inline-add-btn {
  height: 54px;
  --border-radius: 20%;
  width: 54px;
  margin: 0;
  --background: var(--ion-color-primary);
}

.modal-list-title {
  padding: 0 var(--space-xl);
  font-size: var(--font-size-xs);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: var(--space-sm);
  color: var(--medium-color);
  flex-shrink: 0;
}

.category-list-scroll-container {
  flex: 1;
  overflow-y: auto;
  padding-bottom: var(--space-lg);
  min-height: 200px;
}

.category-list-scroll-container::-webkit-scrollbar {
  width: 4px;
}

.category-list-scroll-container::-webkit-scrollbar-track {
  background: transparent;
}

.category-list-scroll-container::-webkit-scrollbar-thumb {
  background: var(--ion-color-medium);
  border-radius: 10px;
}

.category-list-scroll-container::-webkit-scrollbar-thumb:hover {
  background: var(--ion-color-primary);
}

.modal-list {
  background: transparent;
  padding-top: 0;
  padding-bottom: var(--space-xl);
}

.modal-list ion-item {
  --background: transparent;
  --color: var(--modal-text);
  transition: all 0.2s ease;
  margin-bottom: 4px;
  border-radius: var(--radius-lg);
}

.modal-list-item {
  background: color-mix(in srgb, var(--ion-input-bg) 50%, transparent);
  margin: 4px 0;
  border-radius: var(--radius-lg);
  --padding-start: 16px;
  --padding-end: 16px;
  --inner-padding-end: 8px;
}

.modal-list-item:hover {
  background: color-mix(in srgb, var(--ion-color-primary) 10%, transparent);
  transform: translateY(-1px);
}

.cat-icon {
  margin-right: 12px;
  color: var(--icon-color);
}

.check-icon {
  color: var(--ion-color-primary);
  font-size: 20px;
}

.selected-item {
  background: color-mix(in srgb, var(--ion-color-primary) 15%, transparent) !important;
  border-left: 3px solid var(--ion-color-primary);
}

.empty-categories {
  text-align: center;
  padding: 40px 20px;
  color: var(--medium-color);
}

.empty-icon {
  font-size: 48px;
  color: var(--icon-color);
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-categories p {
  font-size: var(--font-size-md);
  margin: 0;
}

.unit-helper-card {
  background: var(--card-background);
  padding: var(--space-sm);
  border-radius: var(--radius-lg);
  margin: 0 0 var(--space-xl);
  border: 1px solid var(--modal-border);
}

.helper-text {
  font-size: var(--font-size-sm);
  margin-bottom: var(--space-lg);
  line-height: 1.4;
  color: var(--medium-color);
}

.unit-setup-container {
  margin-bottom: var(--space-lg);
}

.unit-input-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 10px;
}

@media (min-width: 350px) {
  .unit-input-row {
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
  }
}

.unit-input {
  flex: 1;
  min-width: 0;
}

.unit-input-field {
  text-align: center;
  font-weight: 500;
}

.unit-sub-row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex: 1;
}

@media (min-width: 350px) {
  .unit-sub-row {
    flex: 0 0 auto;
    width: auto;
  }
}

.equal-sign {
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-xxl);
  color: var(--action-primary);
  text-align: center;
  min-width: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 45px;
}

.quantity-input {
  width: 70px;
  min-width: 70px;
}

.unit-example {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: -3px;
  padding: 8px 12px;
  background: var(--ion-item-background);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
}

.example-text {
  color: var(--stat-label-color);
  font-weight: 500;
}

.example-unit {
  color: var(--action-primary);
  font-weight: 600;
}

.unit-save-btn {
  font-weight: var(--font-weight-bold);
  height: 45px;
  --background: rgba(255, 107, 53, 0.15);
  --color: var(--action-primary);
  margin-top: var(--space-md);
}

.light .unit-save-btn {
  --background: rgba(239, 179, 89, 0.15);
}

.unit-save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.section-divider {
  padding: 0;
  font-size: var(--font-size-sm);
  margin: var(--space-lg) 0 var(--space-md);
  color: var(--medium-color);
  font-weight: 500;
}

.unit-grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.unit-chip {
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  background: var(--ion-input-bg);
  border: 1px solid var(--modal-border);
  color: var(--ion-text-color);
  cursor: pointer;
  transition: all var(--transition-fast) var(--animation-easing-default);
  flex: 1;
  min-width: 80px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (min-width: 380px) {
  .unit-chip {
    padding: var(--space-sm) var(--space-lg);
    min-width: 90px;
  }
}

.unit-chip.active-chip {
  border-color: var(--action-primary);
  color: var(--action-primary);
  background: rgba(255, 107, 53, 0.05);
}

.unit-sub-label {
  display: block;
  font-size: 10px;
  color: var(--medium-color);
  margin-top: 2px;
}

.save-button {
  --border-radius: var(--radius-lg);
  height: 58px;
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-lg);
  margin-top: var(--space-sm);
  --background: var(--ion-color-primary);
}

.fade-in {
  animation: fadeIn var(--animation-duration-medium) var(--animation-easing-default);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 320px) {
  .unit-input-row {
    gap: 8px;
  }

  .unit-sub-row {
    flex: 1;
    width: 100%;
    justify-content: space-between;
  }

  .quantity-input {
    width: 60px;
    min-width: 60px;
  }

  .unit-chip {
    min-width: 70px;
    padding: 8px 12px;
    font-size: 13px;
  }

  .category-list-scroll-container {
    min-height: 150px;
  }

  .checkbox-label {
    font-size: 11px;
  }

  .unlimited-checkbox {
    padding: 8px 6px;
    gap: 6px;
  }

  .property-inputs {
    flex-direction: column;
    align-items: stretch;
  }

  .property-separator {
    display: none;
  }

  .property-row {
    flex-wrap: wrap;
  }
}

@supports (-webkit-overflow-scrolling: touch) {
  .category-list-scroll-container {
    -webkit-overflow-scrolling: touch;
  }
}

@media (max-width: 360px) {
  .unlimited-checkbox {
    flex-direction: column;
    gap: 4px;
    text-align: center;
  }

  .checkbox-label {
    font-size: 10px;
  }

  .section-header {
    flex-wrap: wrap;
  }

  .add-property-btn {
    margin-left: auto;
  }

  .discounted-price-container {
    flex-direction: column;
    align-items: flex-start;
  }

  .discount-saved {
    margin-left: 0;
  }
}
</style>