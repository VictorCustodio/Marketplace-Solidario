<template>
  <div class="app">
    <HeaderBar />
    <main>
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import HeaderBar from './components/HeaderBar.vue';
</script>

<style>
body,html,#app { margin:0; padding:0; font-family: system-ui, Arial; }
main { padding:1rem; }
</style>
