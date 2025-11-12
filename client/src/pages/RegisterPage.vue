<template>
  <form class="auth" @submit.prevent="register">
    <h2>Criar conta</h2>
    <input v-model="nome" placeholder="Nome" required />
    <input v-model="email" type="email" placeholder="Email" required />
    <input v-model="whatsapp" placeholder="WhatsApp (somente números)" required />
    <input v-model="senha" type="password" placeholder="Senha (min 6)" required />
    <button>Registrar</button>
  </form>
</template>
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../stores/auth.js';
const API = import.meta.env.VITE_API_URL;
const nome = ref('');
const email = ref('');
const whatsapp = ref('');
const senha = ref('');
const router = useRouter();
const auth = useAuth();
async function register(){
  const r = await fetch(`${API}/auth/register`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ nome:nome.value, email:email.value, whatsapp:whatsapp.value, senha:senha.value })});
  const j = await r.json();
  if(!r.ok) return alert(j.error||'Erro');
  auth.setAuth({ token: j.token, user: j.user });
  router.push('/');
}
</script>
<style scoped>
.auth { max-width:360px; margin:1rem auto; display:flex; flex-direction:column; gap:0.6rem; }
.auth input { padding:0.6rem; font-size:1rem; }
button { background:#198754; color:#fff; padding:0.6rem; border:none; border-radius:6px; cursor:pointer; }
</style>
