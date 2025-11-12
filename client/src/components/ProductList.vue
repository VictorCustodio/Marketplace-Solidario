<template>
  <div class="list">
    <div class="grid cols-2 cols-3-responsive">
      <ProductCard v-for="p in produtos" :key="p.id" :produto="p" />
    </div>
    <p v-if="!loading && produtos.length===0" class="empty">Nenhum item encontrado.</p>
    <button v-if="hasMore && !loading" @click="$emit('load-more')" class="load">Carregar mais</button>
    <p v-if="loading">Carregando...</p>
  </div>
</template>
<script setup>
import ProductCard from './ProductCard.vue';

defineProps({ produtos: Array, loading: Boolean, hasMore: Boolean });
</script>
<style scoped>
.list { display:flex; flex-direction:column; gap:1rem; }
.grid { width:100%; }
@media (min-width:960px){ .cols-3-responsive { display:grid; grid-template-columns: repeat(3, 1fr); gap:1rem; } }
.load { background: var(--color-primary); color: var(--on-primary); padding:0.65rem 1.1rem; border-radius:8px; border:none; cursor:pointer; }
.empty { text-align:center; color: var(--color-muted); }
</style>
