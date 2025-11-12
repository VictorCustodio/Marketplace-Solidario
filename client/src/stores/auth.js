import { reactive, computed } from 'vue';

const state = reactive({
  user: null,
  token: localStorage.getItem('token') || null,
  loading: false,
});

export function useAuth(){
  async function fetchMe(){
    if(!state.token || state.user) return;
    try {
      state.loading = true;
      const API = import.meta.env.VITE_API_URL;
      const r = await fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${state.token}` } });
      const j = await r.json();
      if(r.ok) state.user = j.user; else logout();
    } catch {}
    finally { state.loading = false; }
  }
  function setAuth({ token, user }){
    if(token) {
      state.token = token; localStorage.setItem('token', token);
    }
    if(user) state.user = user;
  }
  function logout(){
    state.token = null; state.user = null; localStorage.removeItem('token');
  }
  return {
    get user(){ return state.user; },
    get token(){ return state.token; },
    isAuthenticated: computed(()=> !!state.token),
    fetchMe, setAuth, logout,
  };
}

// Eagerly try to populate user on import
useAuth().fetchMe();
