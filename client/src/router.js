import { createRouter, createWebHistory } from 'vue-router';
import HomePage from './pages/HomePage.vue';
import ProductDetailPage from './pages/ProductDetailPage.vue';
import Dashboard from './pages/autonomo/Dashboard.vue';
import LoginPage from './pages/LoginPage.vue';
import RegisterPage from './pages/RegisterPage.vue';
import ProfilePage from './pages/ProfilePage.vue';

const routes = [
  { path: '/', component: HomePage },
  { path: '/produto/:id', component: ProductDetailPage },
  { path: '/login', component: LoginPage },
  { path: '/registrar', component: RegisterPage },
  { path: '/dashboard', component: Dashboard },
  { path: '/perfil', component: ProfilePage },
];

const router = createRouter({ history: createWebHistory(), routes });
export default router;
