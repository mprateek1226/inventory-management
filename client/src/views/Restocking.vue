<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../api'

const router = useRouter()
const MAX_BUDGET = 50000

const budget = ref(25000)
const recommendations = ref([])
const loading = ref(false)
const submitting = ref(false)
const error = ref(null)
const success = ref(null)
const hasGenerated = ref(false)

const clampBudget = (v) => {
  const n = Number(v)
  if (isNaN(n)) return 0
  return Math.min(MAX_BUDGET, Math.max(0, Math.round(n)))
}

const onBudgetInput = (e) => {
  budget.value = clampBudget(e.target.value)
}

const totalCost = computed(() =>
  recommendations.value.reduce((sum, i) => sum + i.unit_cost * i.quantity, 0)
)
const remaining = computed(() => budget.value - totalCost.value)
const fillPercent = computed(() => (budget.value / MAX_BUDGET) * 100)
const canSubmit = computed(
  () => recommendations.value.length > 0 && remaining.value >= 0 && !submitting.value && !loading.value
)

const fmt = (v) => `$${Number(v || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`

const generate = async () => {
  loading.value = true
  error.value = null
  success.value = null
  try {
    const res = await api.recommendItems(budget.value)
    recommendations.value = (res.recommendations || []).map(r => ({
      ...r,
      quantity: r.quantity ?? 1
    }))
    hasGenerated.value = true
  } catch (err) {
    error.value = 'Failed to load recommendations'
    console.error(err)
  } finally {
    loading.value = false
  }
}

let debounceTimer = null
watch(budget, () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(generate, 300)
}, { immediate: true })
onBeforeUnmount(() => clearTimeout(debounceTimer))

const placeOrder = async () => {
  if (!canSubmit.value) return
  submitting.value = true
  error.value = null
  try {
    const items = recommendations.value.map(i => ({
      sku: i.sku,
      name: i.name,
      quantity: i.quantity,
      unit_cost: i.unit_cost,
      total: i.unit_cost * i.quantity
    }))
    const order = await api.submitRestockingOrder(items, totalCost.value, budget.value)
    success.value = `Order ${order.order_number || ''} submitted`
    recommendations.value = []
    setTimeout(() => router.push('/orders'), 1200)
  } catch (err) {
    error.value = 'Failed to submit order'
    console.error(err)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="restocking">
    <div class="page-header">
      <h2>Restocking Planner</h2>
      <p>Set a budget to get restocking recommendations prioritized by forecasted demand.</p>
    </div>

    <div class="card budget-card">
      <div class="budget-row">
        <label for="budget-slider" class="budget-label">Budget</label>
        <div class="budget-input-wrap">
          <span>$</span>
          <input
            type="number"
            class="budget-input"
            min="0"
            :max="MAX_BUDGET"
            step="500"
            :value="budget"
            @change="onBudgetInput"
            aria-label="Budget amount"
          />
        </div>
      </div>
      <input
        id="budget-slider"
        v-model.number="budget"
        type="range"
        min="0"
        :max="MAX_BUDGET"
        step="500"
        class="slider"
        :style="{ '--fill': fillPercent + '%' }"
      />
      <div class="slider-scale"><span>$0</span><span>{{ fmt(MAX_BUDGET) }}</span></div>

      <div class="summary-grid">
        <div>
          <div class="summary-label">Estimated Total</div>
          <div class="summary-value">{{ fmt(totalCost) }}</div>
        </div>
        <div>
          <div class="summary-label">Remaining Budget</div>
          <div :class="['summary-value', { over: remaining < 0 }]">{{ fmt(remaining) }}</div>
        </div>
        <div>
          <div class="summary-label">Items</div>
          <div class="summary-value">{{ recommendations.length }}</div>
        </div>
      </div>
    </div>

    <div v-if="error" class="error">{{ error }}</div>
    <div v-if="success" class="success-msg">{{ success }}</div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Recommendations</h3>
        <button class="btn-primary" :disabled="!canSubmit" @click="placeOrder">
          {{ submitting ? 'Placing Order...' : 'Place Order' }}
        </button>
      </div>

      <div v-if="loading" class="loading">Loading...</div>
      <div v-else-if="hasGenerated && recommendations.length === 0 && !success" class="empty">
        No items can be recommended within this budget.
      </div>
      <div v-else-if="recommendations.length" class="table-container">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Item Name</th>
              <th class="num">Forecasted Demand</th>
              <th class="num">Unit Cost</th>
              <th class="num">Qty</th>
              <th class="num">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in recommendations" :key="item.sku">
              <td><strong>{{ item.sku }}</strong></td>
              <td>{{ item.name }}</td>
              <td class="num">{{ Number(item.forecasted_demand || 0).toLocaleString() }}</td>
              <td class="num">{{ fmt(item.unit_cost) }}</td>
              <td class="num">{{ item.quantity }}</td>
              <td class="num"><strong>{{ fmt(item.unit_cost * item.quantity) }}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.budget-card { padding: 1.5rem; margin-bottom: 1.5rem; }
.budget-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.budget-label { font-weight: 600; color: #0f172a; }
.budget-input-wrap { display: flex; align-items: center; gap: 0.25rem; color: #64748b; }
.budget-input {
  width: 120px; padding: 0.5rem; border: 1px solid #e2e8f0; border-radius: 6px;
  font-size: 1rem; color: #0f172a; text-align: right;
}
.slider {
  -webkit-appearance: none; appearance: none; width: 100%; height: 8px; border-radius: 4px; outline: none;
  background: linear-gradient(to right, #2563eb var(--fill), #e2e8f0 var(--fill));
}
.slider::-webkit-slider-thumb {
  -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%;
  background: #2563eb; border: 2px solid white; box-shadow: 0 1px 3px rgba(0,0,0,0.3); cursor: pointer;
}
.slider::-moz-range-thumb {
  width: 20px; height: 20px; border-radius: 50%; background: #2563eb; border: 2px solid white; cursor: pointer;
}
.slider-scale { display: flex; justify-content: space-between; margin-top: 0.5rem; font-size: 0.813rem; color: #64748b; }
.summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 1.5rem; }
.summary-label { font-size: 0.813rem; color: #64748b; }
.summary-value { font-size: 1.5rem; font-weight: 600; color: #0f172a; }
.summary-value.over { color: #dc2626; }
.btn-primary {
  background: #2563eb; color: white; border: none; border-radius: 6px;
  padding: 0.5rem 1.25rem; font-weight: 500; cursor: pointer;
}
.btn-primary:hover:not(:disabled) { background: #1d4ed8; }
.btn-primary:disabled { background: #94a3b8; cursor: not-allowed; }
.num { text-align: right; }
.empty { padding: 2rem; text-align: center; color: #64748b; }
.success-msg {
  margin-bottom: 1rem; padding: 0.75rem 1rem; border-radius: 6px;
  background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534;
}
</style>
