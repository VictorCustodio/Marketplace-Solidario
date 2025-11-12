<template>
  <div v-if="items.length" class="carousel-wrap">
    <h3 class="heading">Veja também</h3>
    <div class="track" :style="trackStyle">
      <div v-for="p in looped" :key="p.id + '-' + p._dup" class="slide" @click="$router.push('/produto/' + p.id)">
        <img :src="p.fotoPrincipalUrl" :alt="p.nome" />
        <div class="label">{{ p.nome }}</div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { computed, ref, watch, onMounted } from 'vue';
const props = defineProps({ usuarioId: { type:Number, required:true }, currentId:{ type:Number, required:true } });
const API = import.meta.env.VITE_API_URL;
const items = ref([]);
async function fetchUserProducts(){
  const r = await fetch(`${API}/produtos?usuarioId=${props.usuarioId}&limit=50&page=1`);
  const j = await r.json();
  items.value = (j.produtos||[]).filter(p=> p.id !== props.currentId);
}
watch(()=>props.usuarioId, fetchUserProducts, { immediate:true });
const looped = computed(()=> {
  // Duplicate items for seamless loop
  return items.value.flatMap(i=> [i, { ...i, _dup: true }]);
});
const trackStyle = computed(()=> ({ '--count': looped.value.length }));
</script>
<style scoped>
.carousel-wrap { margin-top:2rem; }
.heading { margin:0 0 0.75rem; font-weight:700; }
.track { display:flex; gap:0.75rem; overflow:hidden; animation: scroll 25s linear infinite; }
.slide { flex:0 0 160px; position:relative; cursor:pointer; }
.slide img { width:160px; height:110px; object-fit:cover; border-radius:10px; }
.label { position:absolute; left:0; right:0; bottom:0; font-size:0.75rem; background:rgba(0,0,0,.55); color:#fff; padding:0.25rem 0.4rem; border-radius:0 0 10px 10px; text-overflow:ellipsis; white-space:nowrap; overflow:hidden; }
@keyframes scroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(calc(-160px * var(--count) / 2)); }
}
</style>
