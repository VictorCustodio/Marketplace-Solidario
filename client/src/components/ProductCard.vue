<template>
  <div class="card" @click="$router.push('/produto/' + produto.id)">
    <div class="image-wrap">
      <img :src="produto.fotoPrincipalUrl" :alt="produto.nome" loading="lazy" />
      <div class="overlay">
        <div class="overlay-text">
          <h3>{{ produto.nome }}</h3>
          <p class="meta">{{ produto.precoInfo }} • {{ produto.localizacaoInfo }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
defineProps({ produto: { type: Object, required: true } });
</script>
<style scoped>
.card { border-radius:12px; overflow:hidden; background: var(--color-surface); border:1px solid var(--color-border); cursor:pointer; }
.image-wrap { position:relative; width:100%; aspect-ratio: 16/10; background:#eee; }
.image-wrap img { width:100%; height:100%; object-fit:cover; display:block; }
.overlay { position:absolute; inset:0; display:flex; align-items:flex-start; }
.overlay::before { content:''; position:absolute; inset:0; background: linear-gradient( to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0) 60% ); }
.overlay-text { position:relative; padding:0.6rem 0.7rem; color:#fff; }
.overlay-text h3 { margin:0; font-size:1rem; font-weight:800; text-shadow: 0 2px 8px rgba(0,0,0,.45); }
.meta { margin:0.15rem 0 0; font-size:0.85rem; opacity:0.95; }
</style>
