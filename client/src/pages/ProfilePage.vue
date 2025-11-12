<template>
  <section v-if="auth.user">
    <h2>Meu Perfil</h2>
    <div class="surface" style="padding:1rem;">
      <p><strong>Nome:</strong> {{ auth.user.nome }}</p>
      <p><strong>Email:</strong> {{ auth.user.email }}</p>
      <p><strong>WhatsApp:</strong> {{ auth.user.whatsapp }}</p>
      <button class="btn-primary" @click="goDashboard">Meus Produtos</button>
      <button class="logout" @click="logout">Sair</button>
    </div>
  </section>
  <p v-else>Carregando perfil...</p>
</template>
<script setup>
import { useRouter } from 'vue-router';
import { useAuth } from '../stores/auth.js';
const auth = useAuth();
const router = useRouter();
function logout(){ auth.logout(); router.push('/login'); }
function goDashboard(){ router.push('/dashboard'); }
</script>
<style scoped>
.logout { background: transparent; border:1px solid var(--color-border); margin-left:0.5rem; padding:0.6rem 1rem; border-radius:8px; cursor:pointer; }
</style>
