<script setup>
defineProps({
  size: { type: Number, default: 120 },
  color: { type: String, default: '#0B1A2B' },
})
</script>

<template>
  <svg :width="size" :height="size * 0.32" :viewBox="'0 0 380 120'" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- A -->
    <path :fill="color" d="M0 96h16l8-22h40l8 22h16L56 8H32L0 96zM30 60l14-38 14 38H30z"/>
    <!-- I -->
    <rect :fill="color" x="100" y="8" width="16" height="88"/>
    <!-- I -->
    <rect :fill="color" x="132" y="8" width="16" height="88"/>
    <!-- Z -->
    <path :fill="color" d="M164 8h64v14l-48 60h50v14h-68V82l48-60h-46V8z"/>
    <!-- E (três linhas gradiente) -->
    <rect fill="#0B1A2B" x="244" y="8" width="56" height="16" rx="3"/>
    <rect fill="#1565FF" x="244" y="46" width="56" height="16" rx="3"/>
    <rect fill="#00D4FF" x="244" y="84" width="56" height="16" rx="3"/>
  </svg>
</template>
