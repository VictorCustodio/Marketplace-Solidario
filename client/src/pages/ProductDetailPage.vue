<template>
  <article v-if="produto">
    <img :src="produto.fotoPrincipalUrl" :alt="produto.nome" class="hero" />
    <div class="title-row">
      <h2>{{ produto.nome }}</h2>
      <button v-if="isOwner" class="btn-primary" @click="toggleEdit">{{ editing ? 'Cancelar' : 'Editar' }}</button>
    </div>
    <p class="preco">{{ produto.precoInfo }}</p>
    <p class="local">{{ produto.localizacaoInfo }} • {{ produto.tipoExecucao }}</p>

    <section class="seller" v-if="produto.usuario">
      <h3>Autônomo</h3>
      <div class="seller-row">
        <img v-if="produto.usuario.fotoPerfilUrl" :src="produto.usuario.fotoPerfilUrl" class="avatar" />
        <div>
          <p class="nome">{{ produto.usuario.nome }}</p>
          <a :href="whatsLink" target="_blank" class="whats">Falar no WhatsApp</a>
        </div>
      </div>
    </section>

    <section v-if="!editing">
      <h3>Descrição</h3>
      <p>{{ produto.descricao }}</p>
    </section>
    <section v-else>
      <h3>Editar anúncio</h3>
      <form class="edit" @submit.prevent="saveEdit">
        <input v-model="form.nome" placeholder="Nome" required />
        <textarea v-model="form.descricao" placeholder="Descrição" required></textarea>
        <input v-model="form.precoInfo" placeholder="Preço ou 'A combinar'" required />
        <input v-model="form.localizacaoInfo" placeholder="Localização" required />
        <input v-model="form.tipoExecucao" placeholder="Tipo de execução" required />
        <div class="upload-row">
          <input v-model="form.fotoPrincipalUrl" placeholder="URL da foto (ou envie abaixo)" />
          <input type="file" accept="image/*" @change="onFile" />
        </div>
        <select v-model.number="form.categoriaId" required>
          <option disabled value="">Selecione a categoria</option>
          <option v-for="c in categorias" :key="c.id" :value="c.id">{{ c.nome }}</option>
        </select>
        <div class="row">
          <button class="btn-primary" type="submit">Salvar</button>
          <button class="danger" type="button" @click="delProduto">Excluir</button>
        </div>
      </form>
    </section>

    <section>
      <h3>Avaliações</h3>
      <ul>
        <li v-for="a in avaliacoes" :key="a.id">★ {{ a.nota }} - {{ a.comentario || 'Sem comentário' }}</li>
      </ul>
    </section>

    <UserProductsCarousel v-if="produto.usuario" :usuario-id="produto.usuario.id" :current-id="produto.id" />
  </article>
  <p v-else>Carregando...</p>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import UserProductsCarousel from '../components/UserProductsCarousel.vue';
import { useAuth } from '../stores/auth.js';

const API = import.meta.env.VITE_API_URL;
const route = useRoute();
const auth = useAuth();

const produto = ref(null);
const avaliacoes = ref([]);
const categorias = ref([]);
const editing = ref(false);
const form = ref({ nome:'', descricao:'', precoInfo:'', localizacaoInfo:'', tipoExecucao:'', fotoPrincipalUrl:'', categoriaId:'' });

const whatsLink = computed(()=> produto.value?.usuario?.whatsapp ? `https://wa.me/${produto.value.usuario.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent('Olá! Vi seu anúncio no Marketplace Solidário e queria saber mais.')}` : '#');
const isOwner = computed(()=> auth.user && produto.value?.usuario?.id === auth.user.id);

async function fetchProduto(){
  const r = await fetch(`${API}/produtos/${route.params.id}`);
  const j = await r.json();
  produto.value = j.produto;
  if (produto.value) form.value = { nome:produto.value.nome, descricao:produto.value.descricao, precoInfo:produto.value.precoInfo, localizacaoInfo:produto.value.localizacaoInfo, tipoExecucao:produto.value.tipoExecucao, fotoPrincipalUrl:produto.value.fotoPrincipalUrl, categoriaId:produto.value.categoria?.id || '' };
}
async function fetchAvaliacoes(){
  const r = await fetch(`${API}/avaliacoes/produto/${route.params.id}`);
  const j = await r.json();
  avaliacoes.value = j.avaliacoes || [];
}
async function fetchCategorias(){
  const r = await fetch(`${API}/categorias`);
  const j = await r.json();
  categorias.value = j.categorias || [];
}
function toggleEdit(){ editing.value = !editing.value; }
async function onFile(e){
  const file = e.target.files?.[0];
  if(!file) return;
  const fd = new FormData(); fd.append('file', file);
  const r = await fetch(`${API}/upload`, { method:'POST', headers:{ Authorization: `Bearer ${auth.token}` }, body: fd });
  const j = await r.json();
  if(!r.ok) return alert(j.error||'Erro');
  form.value.fotoPrincipalUrl = j.url;
}
async function saveEdit(){
  const r = await fetch(`${API}/produtos/${route.params.id}`, { method:'PUT', headers:{ 'Content-Type':'application/json', Authorization: `Bearer ${auth.token}` }, body: JSON.stringify(form.value) });
  const j = await r.json();
  if(!r.ok) return alert(j.error||'Erro');
  editing.value = false; fetchProduto();
}
async function delProduto(){
  if(!confirm('Tem certeza que deseja excluir este anúncio?')) return;
  const r = await fetch(`${API}/produtos/${route.params.id}`, { method:'DELETE', headers:{ Authorization: `Bearer ${auth.token}` } });
  if(!r.ok){ const j = await r.json(); return alert(j.error||'Erro'); }
  history.back();
}

onMounted(()=>{ fetchProduto(); fetchAvaliacoes(); fetchCategorias(); });
</script>

<style scoped>
.hero { width:100%; max-height:260px; object-fit:cover; border-radius:8px; }
.title-row { display:flex; align-items:center; justify-content:space-between; gap:0.75rem; }
.preco { font-weight:700; color: var(--color-primary); }
.local { color:#555; }
.seller-row { display:flex; align-items:center; gap:0.75rem; }
.avatar { width:48px; height:48px; border-radius:50%; object-fit:cover; }
.whats { display:inline-block; background:#25D366; color:#fff; padding:0.5rem 0.75rem; border-radius:6px; text-decoration:none; margin-top:0.25rem; }
form.edit { display:flex; flex-direction:column; gap:0.5rem; }
.upload-row { display:flex; flex-direction:column; gap:0.4rem; }
.row { display:flex; gap:0.5rem; }
.danger { background:#c1121f; color:#fff; border:none; border-radius:8px; padding:0.6rem 1rem; cursor:pointer; }
</style>
