<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="isOpen && backlogItem" class="modal-overlay" @click="close">
        <div class="modal-container" @click.stop>
          <div class="modal-header">
            <h3 class="modal-title">
              {{ mode === 'create' ? 'Create Purchase Order' : 'Purchase Order Details' }}
            </h3>
            <button class="close-button" @click="close">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>

          <div class="modal-body">
            <!-- Item summary -->
            <div class="item-summary">
              <div class="item-info">
                <div class="item-name">{{ backlogItem.item_name }}</div>
                <div class="item-sku">{{ backlogItem.item_sku }}</div>
              </div>
              <span class="priority-badge" :class="backlogItem.priority">
                {{ backlogItem.priority }} Priority
              </span>
            </div>

            <div class="shortage-info">
              <div class="shortage-stat">
                <span class="shortage-label">Needed</span>
                <span class="shortage-value">{{ backlogItem.quantity_needed }}</span>
              </div>
              <div class="shortage-stat">
                <span class="shortage-label">Available</span>
                <span class="shortage-value">{{ backlogItem.quantity_available }}</span>
              </div>
              <div class="shortage-stat danger">
                <span class="shortage-label">Shortage</span>
                <span class="shortage-value">{{ shortage }}</span>
              </div>
            </div>

            <!-- Create mode: form -->
            <form v-if="mode === 'create'" @submit.prevent="handleSubmit">
              <div class="form-group">
                <label class="form-label">Supplier Name *</label>
                <input
                  v-model="formData.supplier_name"
                  type="text"
                  class="form-input"
                  placeholder="e.g. Acme Components Ltd."
                  required
                />
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Quantity *</label>
                  <input
                    v-model.number="formData.quantity"
                    type="number"
                    class="form-input"
                    min="1"
                    required
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">Unit Cost ($) *</label>
                  <input
                    v-model.number="formData.unit_cost"
                    type="number"
                    class="form-input"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Expected Delivery Date *</label>
                <input
                  v-model="formData.expected_delivery_date"
                  type="date"
                  class="form-input"
                  required
                />
              </div>

              <div class="form-group">
                <label class="form-label">Notes</label>
                <textarea
                  v-model="formData.notes"
                  class="form-input form-textarea"
                  placeholder="Optional notes for the supplier..."
                  rows="3"
                />
              </div>

              <div v-if="formData.quantity && formData.unit_cost" class="cost-preview">
                Estimated total: <strong>${{ (formData.quantity * formData.unit_cost).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</strong>
              </div>

              <div v-if="submitError" class="error-message">{{ submitError }}</div>
            </form>

            <!-- View mode: read-only PO details -->
            <div v-else>
              <div v-if="loadingPO" class="loading-po">Loading purchase order...</div>
              <div v-else-if="existingPO" class="info-grid">
                <div class="info-item">
                  <div class="info-label">PO ID</div>
                  <div class="info-value mono">PO-{{ existingPO.id }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Supplier</div>
                  <div class="info-value">{{ existingPO.supplier_name }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Quantity</div>
                  <div class="info-value">{{ existingPO.quantity }} units</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Unit Cost</div>
                  <div class="info-value">${{ existingPO.unit_cost.toFixed(2) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Total Cost</div>
                  <div class="info-value strong">${{ (existingPO.quantity * existingPO.unit_cost).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Status</div>
                  <div class="info-value"><span class="badge warning">{{ existingPO.status }}</span></div>
                </div>
                <div class="info-item">
                  <div class="info-label">Expected Delivery</div>
                  <div class="info-value">{{ existingPO.expected_delivery_date }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Created</div>
                  <div class="info-value">{{ new Date(existingPO.created_date).toLocaleDateString() }}</div>
                </div>
                <div v-if="existingPO.notes" class="info-item full-width">
                  <div class="info-label">Notes</div>
                  <div class="info-value">{{ existingPO.notes }}</div>
                </div>
              </div>
              <div v-else class="error-message">Could not load purchase order details.</div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-secondary" @click="close">
              {{ mode === 'create' ? 'Cancel' : 'Close' }}
            </button>
            <button
              v-if="mode === 'create'"
              class="btn-primary"
              :disabled="submitting"
              @click="handleSubmit"
            >
              {{ submitting ? 'Submitting...' : 'Submit Purchase Order' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { api } from '../api'

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  backlogItem: { type: Object, default: null },
  mode: { type: String, default: 'create' }
})

const emit = defineEmits(['close', 'po-created'])

const shortage = computed(() =>
  props.backlogItem ? props.backlogItem.quantity_needed - props.backlogItem.quantity_available : 0
)

const formData = ref({ supplier_name: '', quantity: 0, unit_cost: 0, expected_delivery_date: '', notes: '' })
const existingPO = ref(null)
const loadingPO = ref(false)
const submitting = ref(false)
const submitError = ref(null)

watch(() => props.isOpen, async (open) => {
  if (!open) return
  submitError.value = null

  if (props.mode === 'create') {
    formData.value = {
      supplier_name: '',
      quantity: shortage.value,
      unit_cost: 0,
      expected_delivery_date: '',
      notes: ''
    }
  } else {
    loadingPO.value = true
    existingPO.value = null
    try {
      existingPO.value = await api.getPurchaseOrderByBacklogItem(props.backlogItem.id)
    } catch {
      existingPO.value = null
    } finally {
      loadingPO.value = false
    }
  }
})

const close = () => emit('close')

const handleSubmit = async () => {
  if (submitting.value) return
  submitting.value = true
  submitError.value = null
  try {
    const poData = await api.createPurchaseOrder({
      backlog_item_id: props.backlogItem.id,
      supplier_name: formData.value.supplier_name,
      quantity: formData.value.quantity,
      unit_cost: formData.value.unit_cost,
      expected_delivery_date: formData.value.expected_delivery_date,
      notes: formData.value.notes || undefined
    })
    emit('po-created', poData)
  } catch (e) {
    submitError.value = e.response?.data?.detail || 'Failed to create purchase order'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
}

.modal-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  max-width: 560px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.025em;
}

.close-button {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  border-radius: 6px;
  transition: all 0.15s ease;
}

.close-button:hover { background: #f1f5f9; color: #0f172a; }

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.item-summary {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 1rem;
}

.item-name {
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 0.25rem;
}

.item-sku {
  font-size: 0.813rem;
  color: #64748b;
  font-family: 'Monaco', 'Courier New', monospace;
}

.priority-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  flex-shrink: 0;
}

.priority-badge.high { background: #fecaca; color: #991b1b; }
.priority-badge.medium { background: #fed7aa; color: #92400e; }
.priority-badge.low { background: #dbeafe; color: #1e40af; }

.shortage-info {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.shortage-stat {
  flex: 1;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0.75rem;
  text-align: center;
}

.shortage-stat.danger { background: #fef2f2; border-color: #fecaca; }

.shortage-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
  margin-bottom: 0.25rem;
}

.shortage-value {
  display: block;
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
}

.shortage-stat.danger .shortage-value { color: #dc2626; }

.form-group { margin-bottom: 1rem; }

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-label {
  display: block;
  font-size: 0.813rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
  margin-bottom: 0.375rem;
}

.form-input {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 0.875rem;
  color: #0f172a;
  background: white;
  box-sizing: border-box;
  font-family: inherit;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-textarea { resize: vertical; min-height: 80px; }

.cost-preview {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 6px;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: #065f46;
  margin-top: 0.5rem;
}

.error-message {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  margin-top: 0.75rem;
}

.loading-po { color: #64748b; font-size: 0.875rem; padding: 1rem 0; }

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.25rem;
}

.info-item { display: flex; flex-direction: column; gap: 0.375rem; }
.info-item.full-width { grid-column: 1 / -1; }

.info-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
}

.info-value { font-size: 0.875rem; color: #0f172a; font-weight: 500; }
.info-value.mono { font-family: 'Monaco', 'Courier New', monospace; color: #2563eb; }
.info-value.strong { font-weight: 700; font-size: 1rem; }

.badge {
  display: inline-block;
  padding: 0.25rem 0.625rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.badge.warning { background: #fed7aa; color: #92400e; }

.modal-footer {
  padding: 1.25rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.btn-secondary {
  padding: 0.625rem 1.25rem;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.875rem;
  color: #334155;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
}

.btn-secondary:hover { background: #e2e8f0; border-color: #cbd5e1; }

.btn-primary {
  padding: 0.625rem 1.25rem;
  background: #3b82f6;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.875rem;
  color: white;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
}

.btn-primary:hover:not(:disabled) { background: #2563eb; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-active .modal-container, .modal-leave-active .modal-container { transition: transform 0.2s ease; }
.modal-enter-from .modal-container, .modal-leave-to .modal-container { transform: scale(0.95); }
</style>
