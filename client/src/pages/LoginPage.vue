<template>
  <form class="auth" @submit.prevent="login">
    <h2>Entrar</h2>
    <input v-model="email" type="email" placeholder="Email" required />
    <input v-model="senha" type="password" placeholder="Senha" required />
    <button>Login</button>
    <p class="hint">Ainda sem conta? <RouterLink to="/registrar">Registrar</RouterLink></p>
  </form>
</template>
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../stores/auth.js';
const API = import.meta.env.VITE_API_URL;
const email = ref('');
const senha = ref('');
const router = useRouter();
const auth = useAuth();
async function login(){
  const r = await fetch(`${API}/auth/login`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ email: email.value, senha: senha.value })});
  const j = await r.json();
  if(!r.ok) return alert(j.error||'Erro');
  auth.setAuth({ token: j.token, user: j.user });
  router.push('/');
}
</script>
<style scoped>
.auth { max-width:360px; margin:1rem auto; display:flex; flex-direction:column; gap:0.6rem; }
.auth input { padding:0.6rem; font-size:1rem; }
button { background:#0d6efd; color:#fff; padding:0.6rem; border:none; border-radius:6px; cursor:pointer; }
.hint { font-size:0.8rem; text-align:center; }
</style>
