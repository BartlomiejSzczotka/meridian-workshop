<template>
  <div class="backlog">
    <div class="page-header">
      <h2>Restocking Recommendations</h2>
      <p>Review shortage items and create purchase orders within your budget</p>
    </div>

    <div v-if="loading" class="loading">Loading...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else>

      <!-- Budget control panel -->
      <div class="card budget-card">
        <div class="budget-header">
          <div class="budget-title-row">
            <h3 class="card-title">Budget Ceiling</h3>
            <div class="budget-input-row">
              <span class="budget-currency">$</span>
              <input
                v-model.number="budgetCeiling"
                type="number"
                class="budget-input"
                min="0"
                step="1000"
              />
            </div>
          </div>
          <div class="budget-summary">
            <div class="budget-stat">
              <span class="budget-stat-label">Allocated</span>
              <span class="budget-stat-value">${{ recommendations.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</span>
            </div>
            <div class="budget-stat">
              <span class="budget-stat-label">Remaining</span>
              <span class="budget-stat-value" :class="{ 'over-budget-text': recommendations.totalCost > budgetCeiling }">
                ${{ Math.max(0, budgetCeiling - recommendations.totalCost).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
              </span>
            </div>
            <div class="budget-stat">
              <span class="budget-stat-label">Utilization</span>
              <span class="budget-stat-value">{{ budgetCeiling > 0 ? Math.min(100, Math.round(recommendations.totalCost / budgetCeiling * 100)) : 0 }}%</span>
            </div>
          </div>
          <div class="budget-progress-bar">
            <div
              class="budget-progress"
              :class="progressClass"
              :style="{ width: budgetCeiling > 0 ? Math.min(100, recommendations.totalCost / budgetCeiling * 100) + '%' : '0%' }"
            ></div>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card danger">
          <div class="stat-label">High Priority</div>
          <div class="stat-value">{{ getByPriority('high').length }}</div>
        </div>
        <div class="stat-card warning">
          <div class="stat-label">Medium Priority</div>
          <div class="stat-value">{{ getByPriority('medium').length }}</div>
        </div>
        <div class="stat-card success">
          <div class="stat-label">Within Budget</div>
          <div class="stat-value">{{ recommendations.items.filter(i => i.within_budget).length }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Items</div>
          <div class="stat-value">{{ recommendations.items.length }}</div>
        </div>
      </div>

      <!-- Recommendations table -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Purchase Order Recommendations</h3>
        </div>
        <div v-if="recommendations.items.length === 0" class="empty-state">
          <p>No backlog items — all orders are fulfilled!</p>
        </div>
        <div v-else class="table-container">
          <table>
            <thead>
              <tr>
                <th>Priority</th>
                <th>SKU</th>
                <th>Item Name</th>
                <th>Shortage</th>
                <th>Unit Cost</th>
                <th>Line Cost</th>
                <th>Demand Trend</th>
                <th>Days Delayed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in recommendations.items"
                :key="item.id"
                :class="{ 'row-excluded': !item.within_budget }"
              >
                <td>
                  <span :class="['badge', item.priority]">{{ item.priority }}</span>
                </td>
                <td><strong>{{ item.item_sku }}</strong></td>
                <td>{{ item.item_name }}</td>
                <td><span class="badge danger">{{ item.shortage }} units</span></td>
                <td>{{ item.unit_cost > 0 ? '$' + item.unit_cost.toFixed(2) : '—' }}</td>
                <td>
                  <strong v-if="item.line_cost > 0">${{ item.line_cost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</strong>
                  <span v-else class="text-muted">—</span>
                </td>
                <td>
                  <span :class="['demand-badge', item.demand_trend]">{{ item.demand_trend }}</span>
                </td>
                <td :style="{ color: item.days_delayed > 7 ? '#ef4444' : '#f59e0b' }">
                  {{ item.days_delayed }}d
                </td>
                <td>
                  <button
                    v-if="!item.has_purchase_order && item.within_budget"
                    class="btn-action btn-create"
                    @click="openPOModal(item)"
                  >
                    Create PO
                  </button>
                  <button
                    v-else-if="item.has_purchase_order"
                    class="btn-action btn-view"
                    @click="viewPO(item)"
                  >
                    View PO
                  </button>
                  <span v-else class="badge over-budget-badge">Over budget</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <PurchaseOrderModal
      :is-open="showPOModal"
      :backlog-item="selectedBacklogForPO"
      :mode="poModalMode"
      @close="showPOModal = false"
      @po-created="handlePOCreated"
    />
  </div>
</template>

<script>
import { ref, onMounted, watch, computed } from 'vue'
import { api } from '../api'
import { useFilters } from '../composables/useFilters'
import PurchaseOrderModal from '../components/PurchaseOrderModal.vue'

const PRIORITY_WEIGHT = { high: 0, medium: 1, low: 2 }

export default {
  name: 'Backlog',
  components: { PurchaseOrderModal },
  setup() {
    const loading = ref(true)
    const error = ref(null)
    const allBacklogItems = ref([])
    const inventoryItems = ref([])
    const inventoryMap = ref({})
    const demandMap = ref({})
    const budgetCeiling = ref(10000)

    const showPOModal = ref(false)
    const selectedBacklogForPO = ref(null)
    const poModalMode = ref('create')

    const { selectedLocation, selectedCategory, getCurrentFilters } = useFilters()

    const backlogItems = computed(() => {
      if (selectedLocation.value === 'all' && selectedCategory.value === 'all') {
        return allBacklogItems.value
      }
      const validSkus = new Set(inventoryItems.value.map(item => item.sku))
      return allBacklogItems.value.filter(b => validSkus.has(b.item_sku))
    })

    const recommendations = computed(() => {
      const enriched = backlogItems.value.map(item => {
        const shortage = Math.max(0, item.quantity_needed - item.quantity_available)
        const inv = inventoryMap.value[item.item_sku]
        const demand = demandMap.value[item.item_sku]
        const unit_cost = inv ? inv.unit_cost : 0
        return {
          ...item,
          shortage,
          unit_cost,
          line_cost: shortage * unit_cost,
          demand_trend: demand ? demand.trend : 'unknown'
        }
      })

      const sorted = [...enriched].sort((a, b) => {
        const pw = (PRIORITY_WEIGHT[a.priority] ?? 2) - (PRIORITY_WEIGHT[b.priority] ?? 2)
        return pw !== 0 ? pw : b.days_delayed - a.days_delayed
      })

      let runningTotal = 0
      const ceiling = Number(budgetCeiling.value) || 0
      const items = sorted.map(item => {
        const fits = item.unit_cost === 0 || (runningTotal + item.line_cost <= ceiling)
        if (fits && item.unit_cost > 0) runningTotal += item.line_cost
        return { ...item, within_budget: fits }
      })

      return { items, totalCost: runningTotal }
    })

    const progressClass = computed(() => {
      if (budgetCeiling.value <= 0) return ''
      const pct = recommendations.value.totalCost / budgetCeiling.value
      if (pct >= 0.9) return 'danger'
      if (pct >= 0.75) return 'warning'
      return ''
    })

    const loadData = async () => {
      try {
        loading.value = true
        error.value = null
        const filters = getCurrentFilters()
        const [backlogData, inventoryData, demandData] = await Promise.all([
          api.getBacklog(),
          api.getInventory({ warehouse: filters.warehouse, category: filters.category }),
          api.getDemandForecasts()
        ])
        allBacklogItems.value = backlogData
        inventoryItems.value = inventoryData
        inventoryMap.value = Object.fromEntries(inventoryData.map(item => [item.sku, item]))
        demandMap.value = Object.fromEntries(demandData.map(d => [d.item_sku, d]))
      } catch (err) {
        error.value = 'Failed to load data: ' + err.message
      } finally {
        loading.value = false
      }
    }

    const getByPriority = (priority) => backlogItems.value.filter(i => i.priority === priority)

    const openPOModal = (item) => {
      selectedBacklogForPO.value = item
      poModalMode.value = 'create'
      showPOModal.value = true
    }

    const viewPO = (item) => {
      selectedBacklogForPO.value = item
      poModalMode.value = 'view'
      showPOModal.value = true
    }

    const handlePOCreated = (poData) => {
      const item = allBacklogItems.value.find(b => b.id === poData.backlog_item_id)
      if (item) {
        item.has_purchase_order = true
        item.purchase_order_id = poData.id
      }
      showPOModal.value = false
    }

    watch([selectedLocation, selectedCategory], loadData)
    onMounted(loadData)

    return {
      loading, error, budgetCeiling,
      recommendations, progressClass,
      getByPriority,
      showPOModal, selectedBacklogForPO, poModalMode,
      openPOModal, viewPO, handlePOCreated
    }
  }
}
</script>

<style scoped>
.budget-card { margin-bottom: 1.25rem; }

.budget-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.budget-input-row {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.375rem 0.75rem;
}

.budget-currency { font-weight: 600; color: #475569; }

.budget-input {
  border: none;
  background: transparent;
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
  width: 120px;
  outline: none;
  font-family: inherit;
}

.budget-summary {
  display: flex;
  gap: 2rem;
  margin-bottom: 1rem;
}

.budget-stat { display: flex; flex-direction: column; gap: 0.25rem; }
.budget-stat-label { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
.budget-stat-value { font-size: 1.125rem; font-weight: 700; color: #0f172a; }
.over-budget-text { color: #dc2626; }

.budget-progress-bar {
  height: 8px;
  background: #f1f5f9;
  border-radius: 4px;
  overflow: hidden;
}

.budget-progress {
  height: 100%;
  background: #10b981;
  border-radius: 4px;
  transition: width 0.4s ease, background 0.3s ease;
}

.budget-progress.warning { background: #f59e0b; }
.budget-progress.danger { background: #ef4444; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
  margin-bottom: 1.25rem;
}

.row-excluded { opacity: 0.4; }
.row-excluded td { background: #f8fafc; }

.demand-badge {
  display: inline-block;
  padding: 0.25rem 0.625rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.demand-badge.increasing { background: #d1fae5; color: #065f46; }
.demand-badge.decreasing { background: #fecaca; color: #991b1b; }
.demand-badge.stable { background: #e0e7ff; color: #3730a3; }
.demand-badge.unknown { background: #f1f5f9; color: #64748b; }

.over-budget-badge { background: #f1f5f9; color: #94a3b8; }

.btn-action {
  padding: 0.375rem 0.875rem;
  border: none;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
  white-space: nowrap;
}

.btn-create { background: #3b82f6; color: white; }
.btn-create:hover { background: #2563eb; }
.btn-view { background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0; }
.btn-view:hover { background: #e2e8f0; }

.text-muted { color: #94a3b8; }

.empty-state {
  padding: 3rem;
  text-align: center;
  color: #10b981;
  font-weight: 600;
  font-size: 1rem;
}
</style>
