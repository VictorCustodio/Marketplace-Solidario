<template>
  <section>
    <h2>Meus Produtos/Serviços</h2>
    <form class="simple" @submit.prevent="save">
      <input v-model="form.nome" placeholder="Nome" required />
      <textarea v-model="form.descricao" placeholder="Descrição" required></textarea>
      <input v-model="form.precoInfo" placeholder="Preço ou 'A combinar'" required />
      <input v-model="form.localizacaoInfo" placeholder="Localização" required />
      <input v-model="form.tipoExecucao" placeholder="Tipo de execução (Entrega/Retirada/A domicílio)" required />
      <div class="upload-row">
        <input v-model="form.fotoPrincipalUrl" placeholder="URL da foto (ou envie abaixo)" />
        <input type="file" accept="image/*" @change="onFile" />
      </div>
      <select v-model.number="form.categoriaId" required>
        <option disabled value="">Selecione a categoria</option>
        <option v-for="c in categorias" :key="c.id" :value="c.id">{{ c.nome }}</option>
      </select>
      <button type="submit" class="btn-primary">{{ editingId ? 'Atualizar' : 'Salvar' }}</button>
    </form>

    <ul class="mine">
      <li v-for="p in meus" :key="p.id">
        <div class="info">
          <strong>{{ p.nome }}</strong>
          <span>{{ p.precoInfo }}</span>
        </div>
        <div class="actions">
          <button class="edit" @click="editar(p)">Editar</button>
          <button class="del" @click="remover(p.id)">Excluir</button>
        </div>
      </li>
    </ul>

    <p v-if="!token" class="note">Faça login para gerenciar seus produtos.</p>
  </section>
</template>
<script setup>
import { onMounted, ref } from 'vue';
import { useAuth } from '../../stores/auth.js';
const API = import.meta.env.VITE_API_URL;
const form = ref({ nome:'', descricao:'', precoInfo:'', localizacaoInfo:'', tipoExecucao:'', fotoPrincipalUrl:'', categoriaId:'' });
const categorias = ref([]);
const meus = ref([]);
const auth = useAuth();
const token = auth.token;
const editingId = ref(null);

async function fetchCategorias(){
  const r = await fetch(`${API}/categorias`); const j = await r.json(); categorias.value = j.categorias||[];
}
async function fetchMeus(){
  if (!token) return;
  const r = await fetch(`${API}/produtos?limit=1000`, { headers: { 'Authorization': `Bearer ${token}` }});
  const j = await r.json();
  // Não há endpoint específico para "meus"; filtramos client-side por enquanto
  const me = JSON.parse(atob(token.split('.')[1]||'{}'));
  meus.value = (j.produtos||[]).filter(p => p.usuario?.id === me.id);
}
async function save(){
  if (!token) return alert('Faça login primeiro');
  const method = editingId.value ? 'PUT' : 'POST';
  const url = editingId.value ? `${API}/produtos/${editingId.value}` : `${API}/produtos`;
  const r = await fetch(url, { method, headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${token}` }, body: JSON.stringify(form.value) });
  const j = await r.json();
  if (!r.ok) return alert(j.error||'Erro');
  editingId.value = null;
  form.value = { nome:'', descricao:'', precoInfo:'', localizacaoInfo:'', tipoExecucao:'', fotoPrincipalUrl:'', categoriaId:'' };
  fetchMeus();
}
function editar(p){
  editingId.value = p.id;
  form.value = { nome:p.nome, descricao:p.descricao, precoInfo:p.precoInfo, localizacaoInfo:p.localizacaoInfo, tipoExecucao:p.tipoExecucao, fotoPrincipalUrl:p.fotoPrincipalUrl, categoriaId:p.categoria?.id || '' };
  window.scrollTo({ top:0, behavior:'smooth' });
}
async function remover(id){
  if (!token) return alert('Faça login primeiro');
  if (!confirm('Tem certeza que deseja excluir este anúncio? Esta ação é permanente.')) return;
  const r = await fetch(`${API}/produtos/${id}`, { method:'DELETE', headers:{ 'Authorization':`Bearer ${token}` } });
  if (!r.ok) { const e = await r.json(); return alert(e.error||'Erro'); }
  fetchMeus();
}
async function onFile(e){
  const file = e.target.files?.[0];
  if(!file) return;
  const fd = new FormData(); fd.append('file', file);
  const r = await fetch(`${API}/upload`, { method:'POST', headers:{ 'Authorization':`Bearer ${token}` }, body: fd });
  const j = await r.json();
  if(!r.ok) return alert(j.error||'Erro');
  form.value.fotoPrincipalUrl = j.url;
}

onMounted(()=>{ fetchCategorias(); fetchMeus(); });
</script>
<style scoped>
.simple { display:flex; flex-direction:column; gap:0.5rem; margin-bottom:1rem; }
.simple input, .simple textarea, .simple select { padding:0.6rem; font-size:1rem; }
.upload-row { display:flex; flex-direction:column; gap:0.4rem; }
.simple button { background: var(--color-cta); color: var(--on-cta); padding:0.6rem; border:none; border-radius:6px; cursor:pointer; }
.mine { list-style:none; padding:0; display:flex; flex-direction:column; gap:0.5rem; }
.mine li { display:flex; justify-content:space-between; align-items:center; border:1px solid var(--color-border); border-radius:6px; padding:0.6rem; background: var(--color-surface); }
.mine .actions { display:flex; gap:0.4rem; }
.mine button.edit { background: var(--color-primary); color: var(--on-primary); border:none; padding:0.4rem 0.7rem; border-radius:6px; cursor:pointer; }
.mine button.del { background:#c1121f; color:#fff; border:none; padding:0.4rem 0.7rem; border-radius:6px; cursor:pointer; }
.note { color:#555; }
</style>
