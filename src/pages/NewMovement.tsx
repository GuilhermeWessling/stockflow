import { ArrowDownCircle, ArrowRightLeft, ArrowUpCircle, Package2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, Input, Select, TextArea } from '../components/ui/Field'
import { PageHeader } from '../components/ui/PageHeader'
import { useToast } from '../components/providers/ToastProvider'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserProducts } from '../hooks/useUserProducts'
import { createMovement } from '../services/movements'
import type { MovementReason, MovementType } from '../types/movement'
import { log } from '../utils/logger'

const movementTypeCards: Record<
  MovementType,
  {
    title: string
    description: string
    icon: JSX.Element
    tone: string
  }
> = {
  entry: {
    title: 'Entrada',
    description: 'Use para reposição, compra, devolução ou transferência recebida.',
    icon: <ArrowDownCircle size={18} />,
    tone: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300',
  },
  exit: {
    title: 'Saída',
    description: 'Use para venda, perda, transferência enviada ou baixa manual.',
    icon: <ArrowUpCircle size={18} />,
    tone: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300',
  },
  adjustment: {
    title: 'Ajuste',
    description: 'Use para correções de inventário e acertos operacionais.',
    icon: <ArrowRightLeft size={18} />,
    tone: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300',
  },
}

const reasonOptionsByType: Record<
  MovementType,
  Array<{ value: MovementReason; label: string }>
> = {
  entry: [
    { value: 'purchase', label: 'Compra / reposição' },
    { value: 'return', label: 'Devolução' },
    { value: 'transfer', label: 'Transferência recebida' },
    { value: 'manual', label: 'Lançamento manual' },
  ],
  exit: [
    { value: 'sale', label: 'Venda' },
    { value: 'loss', label: 'Perda / avaria' },
    { value: 'transfer', label: 'Transferência enviada' },
    { value: 'manual', label: 'Lançamento manual' },
  ],
  adjustment: [
    { value: 'inventory_adjustment', label: 'Ajuste de inventário' },
    { value: 'manual', label: 'Lançamento manual' },
  ],
}

function getDefaultReasonByType(type: MovementType): MovementReason {
  if (type === 'entry') return 'purchase'
  if (type === 'exit') return 'sale'
  return 'inventory_adjustment'
}

function isValidMovementType(value: string | null): value is MovementType {
  return value === 'entry' || value === 'exit' || value === 'adjustment'
}

function isValidMovementReason(value: string | null): value is MovementReason {
  return (
    value === 'purchase' ||
    value === 'sale' ||
    value === 'return' ||
    value === 'loss' ||
    value === 'inventory_adjustment' ||
    value === 'transfer' ||
    value === 'manual'
  )
}

export default function NewMovement() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuthUser()
  const { products } = useUserProducts(user?.uid)
  const { showToast } = useToast()

  const queryType = searchParams.get('type')
  const queryReason = searchParams.get('reason')
  const queryProductId = searchParams.get('productId')

  const initialType: MovementType = isValidMovementType(queryType) ? queryType : 'entry'
  const initialReason: MovementReason =
    isValidMovementReason(queryReason) &&
    reasonOptionsByType[initialType].some((option) => option.value === queryReason)
      ? queryReason
      : getDefaultReasonByType(initialType)

  const [productId, setProductId] = useState(queryProductId || '')
  const [type, setType] = useState<MovementType>(initialType)
  const [reason, setReason] = useState<MovementReason>(initialReason)
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState('')
  const [responsible, setResponsible] = useState('')
  const [saving, setSaving] = useState(false)

  const product = useMemo(
    () => products.find((item) => item.id === productId),
    [productId, products],
  )

  const currentReasonOptions = reasonOptionsByType[type]

  useEffect(() => {
    const allowedReasons = currentReasonOptions.map((item) => item.value)
    if (!allowedReasons.includes(reason)) {
      setReason(getDefaultReasonByType(type))
    }
  }, [type, reason, currentReasonOptions])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!user) return

    if (!productId) {
      showToast({ kind: 'error', title: 'Selecione um produto.' })
      return
    }

    if (quantity <= 0) {
      showToast({ kind: 'error', title: 'A quantidade deve ser maior que zero.' })
      return
    }

    setSaving(true)

    try {
      await createMovement({
        userId: user.uid,
        productId,
        type,
        reason,
        quantity,
        notes: notes.trim(),
        responsible: responsible.trim() || 'Sistema',
      })

      showToast({
        kind: 'success',
        title: 'Movimentação registrada com sucesso.',
      })

      navigate('/movements')
    } catch (error) {
      log('error', 'createMovement failed', error)
      showToast({
        kind: 'error',
        title:
          error instanceof Error
            ? error.message
            : 'Erro ao registrar movimentação.',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nova Movimentação"
        description="Registre entrada, saída ou ajuste com rastreabilidade operacional."
        actions={
          <Button variant="secondary" onClick={() => navigate('/movements')}>
            Cancelar
          </Button>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <div className="grid gap-4 md:grid-cols-3">
            {(['entry', 'exit', 'adjustment'] as MovementType[]).map((item) => {
              const config = movementTypeCards[item]
              const isActive = type === item

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setType(item)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    isActive
                      ? `${config.tone} shadow-sm`
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        isActive
                          ? 'bg-white/70 dark:bg-slate-900/50'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {config.icon}
                    </div>

                    <div>
                      <p className="font-semibold">{config.title}</p>
                      <p className="mt-1 text-sm opacity-80">{config.description}</p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Field label="Produto">
              <Select value={productId} onChange={(e) => setProductId(e.target.value)}>
                <option value="">Selecione um produto</option>
                {products.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} • {item.sku}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Motivo">
              <Select
                value={reason}
                onChange={(e) => setReason(e.target.value as MovementReason)}
              >
                {currentReasonOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Quantidade">
              <Input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </Field>

            <Field label="Responsável">
              <Input
                value={responsible}
                onChange={(e) => setResponsible(e.target.value)}
                placeholder="Ex.: João Silva"
              />
            </Field>

            <div className="md:col-span-2 xl:col-span-2">
              <Field label="Observações">
                <TextArea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Referência da nota, número do pedido, motivo do ajuste..."
                />
              </Field>
            </div>
          </div>

          {product ? (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Package2 size={18} />
                </div>

                <div className="flex-1">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {product.name}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {product.sku}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-3 text-sm">
                    <span className="rounded-xl bg-white px-3 py-1 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      Estoque atual: <strong>{product.stock}</strong>
                    </span>
                    <span className="rounded-xl bg-white px-3 py-1 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      Mínimo: <strong>{product.minStock}</strong>
                    </span>
                    <span className="rounded-xl bg-white px-3 py-1 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      Status: <strong>{product.status}</strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Salvando...' : 'Registrar movimentação'}
          </Button>
        </div>
      </form>
    </div>
  )
}