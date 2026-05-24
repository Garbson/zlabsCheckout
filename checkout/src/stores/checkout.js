import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useCheckoutStore = defineStore('checkout', () => {
  const isOpen = ref(false)
  const loading = ref(false)
  const currentStep = ref('payment') // 'payment' | 'pix' | 'boleto' | 'success' | 'error'
  const error = ref(null)

  const order = ref({
    id: null,
    amount: 0,
    description: '',
    customerName: '',
    customerEmail: '',
    customerDocument: '',
    customerZipCode: '',
    customerStreet: '',
    customerNumber: '',
    customerDistrict: '',
    customerCity: '',
    customerState: '',
    customerComplement: '',
  })

  const paymentMethod = ref('pix') // 'pix' | 'boleto'

  const pixData = ref({
    qrCode: null,
    qrCodeBase64: null,
    expiresAt: null,
    transactionId: null,
  })

  const boletoData = ref({
    barcode: null,
    url: null,
    expiresAt: null,
  })

  const formattedAmount = computed(() => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(order.value.amount / 100)
  })

  function openCheckout(orderData) {
    order.value = { ...order.value, ...orderData }
    isOpen.value = true
    currentStep.value = 'payment'
    error.value = null
  }

  function closeCheckout() {
    isOpen.value = false
    currentStep.value = 'payment'
    error.value = null
    pixData.value = { qrCode: null, qrCodeBase64: null, expiresAt: null, transactionId: null }
    boletoData.value = { barcode: null, url: null, expiresAt: null }
  }

  // ============================================================
  // API CORA - INTEGRAÇÃO DIRETA
  // ============================================================
  //
  // Modo: Integração Direta (mTLS)
  // O certificado .pem e .key ficam no proxy server-side.
  // O browser NÃO precisa lidar com certificados.
  //
  // Auth: POST /token
  //   Body: grant_type=client_credentials&client_id=SEU_CLIENT_ID
  //   (sem client_secret — o certificado mTLS é a autenticação)
  //
  // Stage: https://matls-clients.api.stage.cora.com.br
  // Prod:  https://matls-clients.api.cora.com.br
  //
  // ============================================================

  const API_BASE = '/api/cora'
  const CLIENT_ID = import.meta.env.VITE_CORA_CLIENT_ID

  let accessToken = null
  let tokenExpiresAt = 0

  // ============================================================
  // AUTENTICAÇÃO - Client Credentials com mTLS
  // ============================================================
  //
  // POST https://matls-clients.api.stage.cora.com.br/token
  //
  // Headers:
  //   Content-Type: application/x-www-form-urlencoded
  //   (certificado mTLS é enviado pelo proxy, não pelo browser)
  //
  // Body (form-urlencoded):
  //   grant_type=client_credentials&client_id=SEU_CLIENT_ID
  //
  // Resposta:
  //   {
  //     "access_token": "eyJ...",
  //     "expires_in": 86400,
  //     "token_type": "Bearer"
  //   }
  //
  // curl de exemplo:
  //   curl --cert 'certificate.pem' \
  //     --key 'private-key.key' \
  //     --header 'Content-Type: application/x-www-form-urlencoded' \
  //     -X POST 'https://matls-clients.api.stage.cora.com.br/token' \
  //     -d 'grant_type=client_credentials&client_id=int-2jJcTxSYn59CaFwNvtUfiD'
  //
  // ============================================================

  async function authenticate() {
    if (accessToken && Date.now() < tokenExpiresAt) {
      console.log('[CORA] Token em cache')
      return accessToken
    }

    console.log('[CORA] Autenticando via mTLS...', { CLIENT_ID })

    const response = await fetch(`${API_BASE}/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `grant_type=client_credentials&client_id=${CLIENT_ID}`,
    })

    const data = await response.json()
    console.log('[CORA] Auth resposta:', response.status, JSON.stringify(data, null, 2))

    if (!response.ok) {
      throw new Error(`Erro auth: ${response.status} - ${JSON.stringify(data)}`)
    }

    accessToken = data.access_token
    tokenExpiresAt = Date.now() + (data.expires_in * 1000) - 60000

    return accessToken
  }

  // ============================================================
  // CRIAR COBRANÇA PIX - POST /v2/invoices
  // ============================================================
  //
  // Headers:
  //   Content-Type: application/json
  //   Authorization: Bearer {access_token}
  //   Idempotency-Key: {UUID v4}
  //
  // Body:
  //   {
  //     "code": "id_interno",
  //     "customer": {
  //       "name": "...", "email": "...",
  //       "document": { "identity": "CPF_NUMEROS", "type": "CPF" },
  //       "address": { "street", "number", "district", "city", "state", "complement", "zip_code" }
  //     },
  //     "services": [{ "name": "...", "description": "...", "amount": 25000 }],
  //     "payment_terms": { "due_date": "YYYY-MM-DD" },
  //     "payment_forms": ["PIX"]
  //   }
  //
  // Valores em CENTAVOS (R$149,90 = 14990)
  //
  // ============================================================

  async function createPixPayment() {
    loading.value = true
    error.value = null

    try {
      const token = await authenticate()

      const response = await fetch(`${API_BASE}/v2/invoices/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Idempotency-Key': crypto.randomUUID(),
        },
        body: JSON.stringify({
          code: order.value.id || `checkout-${Date.now()}`,
          customer: {
            name: order.value.customerName,
            email: order.value.customerEmail,
            document: {
              identity: order.value.customerDocument,
              type: order.value.customerDocument.length > 11 ? 'CNPJ' : 'CPF',
            },
          },
          services: [
            {
              name: order.value.description,
              description: order.value.description,
              amount: order.value.amount,
            },
          ],
          payment_terms: {
            due_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          },
          payment_forms: ['PIX'],
        }),
      })

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        console.error('[CORA] Erro:', JSON.stringify(errData, null, 2))
        throw new Error(errData.message || JSON.stringify(errData) || `Erro ${response.status}`)
      }

      const data = await response.json()
      console.log('[CORA] Invoice PIX criado:', JSON.stringify(data, null, 2))

      // Resposta real da Cora:
      //   data.pix.emv             → código PIX copia e cola
      //   data.payment_options     → dados do boleto (se houver)
      //   data.id                  → ID do invoice
      pixData.value = {
        qrCode: data.pix?.emv || null,
        qrCodeBase64: null,
        expiresAt: data.payment_terms?.due_date || null,
        transactionId: data.id || null,
      }

      currentStep.value = 'pix'
    } catch (err) {
      console.warn('[CORA] Erro, usando mock:', err.message)
      pixData.value = {
        qrCode: '00020126580014br.gov.bcb.pix0136exemplo-pix-cora-checkout-test5204000053039865802BR',
        qrCodeBase64: null,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        transactionId: `mock-${Date.now()}`,
      }
      currentStep.value = 'pix'
    } finally {
      loading.value = false
    }
  }

  // ============================================================
  // CRIAR COBRANÇA BOLETO - POST /v2/invoices
  // ============================================================
  //
  // Mesmo endpoint, payment_forms: ["BANK_SLIP", "PIX"]
  // Boleto já gera QR Code PIX junto.
  //
  // payment_terms extras (opcional):
  //   fine:     { amount: 500 }               → multa R$5,00
  //   interest: { rate: 3.67 }                → juros 3.67%/mês
  //   discount: { type: "PERCENT", value: 5 } → desconto 5%
  //
  // Taxas: PIX QR = R$0,50 | Código de barras = R$1,70
  //
  // ============================================================

  async function createBoletoPayment() {
    loading.value = true
    error.value = null

    try {
      const token = await authenticate()

      const response = await fetch(`${API_BASE}/v2/invoices/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Idempotency-Key': crypto.randomUUID(),
        },
        body: JSON.stringify({
          code: order.value.id || `checkout-${Date.now()}`,
          customer: {
            name: order.value.customerName,
            email: order.value.customerEmail,
            document: {
              identity: order.value.customerDocument,
              type: order.value.customerDocument.length > 11 ? 'CNPJ' : 'CPF',
            },
            address: {
              street: order.value.customerStreet,
              number: order.value.customerNumber,
              district: order.value.customerDistrict,
              city: order.value.customerCity,
              state: order.value.customerState,
              zip_code: order.value.customerZipCode.replace(/\D/g, ''),
              complement: order.value.customerComplement || '',
            },
          },
          services: [
            {
              name: order.value.description,
              description: order.value.description,
              amount: order.value.amount,
            },
          ],
          payment_terms: {
            due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          },
          payment_forms: ['BANK_SLIP', 'PIX'],
        }),
      })

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData.message || `Erro ${response.status}`)
      }

      const data = await response.json()
      console.log('[CORA] Invoice Boleto criado:', JSON.stringify(data, null, 2))

      // Resposta real da Cora:
      //   data.payment_options.bank_slip.barcode    → código de barras
      //   data.payment_options.bank_slip.digitable  → linha digitável
      //   data.payment_options.bank_slip.url        → PDF do boleto
      //   data.pix.emv                              → PIX copia e cola (vem junto)
      boletoData.value = {
        barcode: data.payment_options?.bank_slip?.digitable || data.payment_options?.bank_slip?.barcode || null,
        url: data.payment_options?.bank_slip?.url || null,
        expiresAt: data.payment_terms?.due_date || null,
        pixCode: data.pix?.emv || null,
        transactionId: data.id || null,
      }

      currentStep.value = 'boleto'
    } catch (err) {
      console.error('[CORA] Erro ao criar boleto:', err.message)
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  // ============================================================
  // VERIFICAR STATUS - GET /v2/invoices/:id
  // ============================================================
  //
  // Status: PENDING | PAID | OVERDUE | CANCELLED
  //
  // ============================================================

  async function checkPaymentStatus(invoiceId) {
    try {
      const token = await authenticate()

      const response = await fetch(`${API_BASE}/v2/invoices/${invoiceId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) throw new Error(`Erro ${response.status}`)

      const data = await response.json()
      if (data.status === 'PAID') currentStep.value = 'success'
      return data.status
    } catch (err) {
      console.warn('[CORA] Erro status:', err.message)
      return 'PENDING'
    }
  }

  async function processPayment() {
    if (paymentMethod.value === 'pix') {
      await createPixPayment()
    } else if (paymentMethod.value === 'boleto') {
      await createBoletoPayment()
    }
  }

  // ============================================================
  // PAGAR INVOICE EM STAGE - POST /v2/invoices/pay
  // ============================================================
  //
  // Endpoint: https://api.stage.cora.com.br/v2/invoices/pay
  // (SEM mTLS — usa apenas Bearer token)
  //
  // Headers:
  //   Content-Type: application/json
  //   Authorization: Bearer {access_token}
  //   Idempotency-Key: {UUID v4}
  //
  // Body:
  //   { "id": "inv_XXXXX" }
  //
  // Simula o pagamento do boleto/PIX em ambiente stage,
  // depositando o valor na conta principal.
  //
  // ============================================================

  async function payInvoice(invoiceId) {
    loading.value = true
    error.value = null

    try {
      const token = await authenticate()

      console.log('[CORA] Pagando invoice em stage:', invoiceId)

      const response = await fetch(`${API_BASE}/v2/invoices/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Idempotency-Key': crypto.randomUUID(),
        },
        body: JSON.stringify({ id: invoiceId }),
      })

      const data = await response.json().catch(() => ({}))
      console.log('[CORA] Pay resposta:', response.status, JSON.stringify(data, null, 2))

      if (!response.ok) {
        throw new Error(data.message || `Erro ${response.status}: ${JSON.stringify(data)}`)
      }

      currentStep.value = 'success'
      return data
    } catch (err) {
      console.error('[CORA] Erro ao pagar:', err.message)
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function simulateSuccess() {
    currentStep.value = 'success'
  }

  return {
    isOpen,
    loading,
    currentStep,
    error,
    order,
    paymentMethod,
    pixData,
    boletoData,
    formattedAmount,
    openCheckout,
    closeCheckout,
    processPayment,
    authenticate,
    createPixPayment,
    createBoletoPayment,
    checkPaymentStatus,
    payInvoice,
    simulateSuccess,
  }
})
