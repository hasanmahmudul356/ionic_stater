<script setup lang="ts">

import Sales_invoice from "@/components/print/Sales_invoice.vue";
import {useFunction} from "@/lib";

const {print} = useFunction()
const printt = ()=>{
  print('inv')
}
</script>

<template>
<div class="inv">
  <ion-button class="ion-margin-top" @click="printt">Print</ion-button>
  <div>
    <sales_invoice
        div-id="inv"
        :customer="{ name: 'Jarir', phone: '01812345678' }"
        :sales_items="[
    { name: 'Pen', qty: 2, price: 10 },
    { name: 'Book', qty: 1, price: 50 }
  ]"
        :invoice="{
    number: '12345',
    date: '21-03-2026',
    discount: 10,
    shop_name: 'Z Shop'
  }"
        :payment="{
    method: 'Bkash',
    paid: 50
  }"
    />
  </div>
</div>
</template>

<style scoped>

</style>