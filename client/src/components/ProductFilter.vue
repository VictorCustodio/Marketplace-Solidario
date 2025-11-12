<template>
  <form class="filter" @submit.prevent="$emit('apply', selectedCategoria)">
    <select v-model="selectedCategoria">
      <option value="">Todas Categorias</option>
      <option v-for="c in categorias" :key="c.id" :value="c.id">{{ c.nome }}</option>
    </select>
    <button type="submit">Filtrar</button>
  </form>
</template>
<script setup>
import { ref, watch } from 'vue';
const props = defineProps({ categorias: { type: Array, default: () => [] }, initial: String });
const selectedCategoria = ref(props.initial || '');
watch(() => props.initial, v => selectedCategoria.value = v || '');
</script>
<style scoped>
.filter { display:flex; gap:0.5rem; margin-bottom:0.75rem; }
select, button { flex:1; padding:0.5rem; font-size:0.9rem; }
button { background:#198754; color:#fff; border:none; border-radius:6px; cursor:pointer; }
</style>
