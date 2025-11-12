<template>
  <section>
    <ProductFilter :categorias="categorias" :initial="categoriaId" @apply="onFilter" />
    <ProductList :produtos="produtos" :loading="loading" :hasMore="page<totalPages" @load-more="loadMore" />
  </section>
</template>
<script setup>
import { onMounted, ref } from 'vue';
import ProductList from '../components/ProductList.vue';
import ProductFilter from '../components/ProductFilter.vue';

const API = import.meta.env.VITE_API_URL;
const page = ref(1);
const totalPages = ref(1);
const produtos = ref([]);
const loading = ref(false);
const categorias = ref([]);
const categoriaId = ref('');

async function fetchCategorias(){
  const r = await fetch(`${API}/categorias`);
  const j = await r.json();
  categorias.value = j.categorias || [];
}
async function fetchProdutos(reset=false){
  loading.value = true;
  const params = new URLSearchParams({ page: String(page.value), limit: '12' });
  if (categoriaId.value) params.set('categoriaId', categoriaId.value);
  const r = await fetch(`${API}/produtos?${params.toString()}`);
  const j = await r.json();
  totalPages.value = j.totalPages || 1;
  produtos.value = reset ? (j.produtos||[]) : produtos.value.concat(j.produtos||[]);
  loading.value = false;
}
function loadMore(){ page.value++; fetchProdutos(); }
function onFilter(cat){ page.value=1; categoriaId.value = cat || ''; fetchProdutos(true); }

onMounted(()=>{ fetchCategorias(); fetchProdutos(true); });
</script>
