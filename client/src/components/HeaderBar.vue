<template>
  <header class="topbar">
    <div class="brand" @click="$router.push('/')">Solidario</div>
    <nav class="spacer"></nav>
    <nav class="actions" v-if="!auth.user">
      <RouterLink class="btn ghost" to="/login">Entrar</RouterLink>
      <RouterLink class="btn" to="/registrar">Criar conta</RouterLink>
    </nav>
    <div v-else class="user-area">
      <RouterLink class="btn" to="/dashboard">Meus Produtos</RouterLink>
      <RouterLink class="perfil" :to="'/perfil'">{{ auth.user.nome.split(' ')[0] }}</RouterLink>
      <button class="logout" @click="doLogout">Sair</button>
    </div>
  </header>
</template>
<script setup>
import { useAuth } from '../stores/auth.js';
import { useRouter } from 'vue-router';
const auth = useAuth();
const router = useRouter();
function doLogout(){
  auth.logout();
  router.push('/login');
}
</script>
<style scoped>
.topbar { position:sticky; top:0; z-index:10; display:flex; align-items:center; gap:1rem; padding:0.75rem 1rem; background: var(--color-primary); color: var(--on-primary); box-shadow: 0 2px 6px rgba(0,0,0,.08); }
.brand { font-weight:800; letter-spacing:0.3px; cursor:pointer; }
.spacer { flex:1; }
.actions { display:flex; gap:0.5rem; }
.user-area { display:flex; align-items:center; gap:0.5rem; }
.perfil { padding:0.4rem 0.7rem; border-radius:999px; background: var(--color-primary); color: var(--on-primary); text-decoration:none; font-size:0.75rem; }
.logout { background: transparent; color: var(--on-primary); border:1px solid color-mix(in oklab, var(--on-primary), transparent 70%); padding:0.4rem 0.7rem; border-radius:999px; cursor:pointer; }
.logout:hover { background: rgba(255,255,255,0.15); }
.btn { background: var(--color-cta); color: var(--on-cta); padding:0.45rem 0.8rem; border-radius:999px; text-decoration:none; font-weight:600; }
.btn.ghost { background: transparent; color: var(--on-primary); border:1px solid color-mix(in oklab, var(--on-primary), transparent 70%); }
.btn:hover { filter: brightness(0.95); }
</style>
