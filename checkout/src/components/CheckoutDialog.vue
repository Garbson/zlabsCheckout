<script setup>
import { useCheckoutStore } from '../stores/checkout'
import AiizeLogo from './AiizeLogo.vue'
import PaymentStep from './PaymentStep.vue'
import PixStep from './PixStep.vue'
import BoletoStep from './BoletoStep.vue'
import SuccessStep from './SuccessStep.vue'

const store = useCheckoutStore()
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="store.isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-navy/60 backdrop-blur-sm" @click="store.closeCheckout" />

        <Transition name="slide-up" appear>
          <div class="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
            <!-- Header -->
            <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div class="flex items-center gap-3">
                <AiizeLogo :size="80" />
                <div class="h-6 w-px bg-gray-200" />
                <div>
                  <h2 class="text-sm font-semibold text-navy">Pagamento</h2>
                  <p class="text-xs text-gray-400">{{ store.order.description }}</p>
                </div>
              </div>
              <button
                @click="store.closeCheckout"
                class="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-navy hover:bg-gray-100 transition-colors"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Amount -->
            <div class="px-6 py-5 bg-offwhite text-center">
              <p class="text-xs text-gray-400 uppercase tracking-wider mb-1 font-medium">Total</p>
              <p class="text-3xl font-bold text-navy">{{ store.formattedAmount }}</p>
            </div>

            <!-- Steps -->
            <div class="px-6 py-5">
              <PaymentStep v-if="store.currentStep === 'payment'" />
              <PixStep v-else-if="store.currentStep === 'pix'" />
              <BoletoStep v-else-if="store.currentStep === 'boleto'" />
              <SuccessStep v-else-if="store.currentStep === 'success'" />
            </div>

            <!-- Footer -->
            <div class="px-6 py-3 bg-offwhite border-t border-gray-100">
              <div class="flex items-center justify-center gap-1.5 text-xs text-gray-400">
                <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
                <span>Pagamento seguro via</span>
                <AiizeLogo :size="48" />
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active {
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide-up-leave-active {
  transition: all 0.2s ease-in;
}
.slide-up-enter-from {
  opacity: 0;
  transform: translateY(30px) scale(0.95);
}
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.98);
}
</style>
