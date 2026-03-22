type Product = {
  id: string
  name: string
  stock: number
}

type TopProductsCardProps = {
  products: Product[]
}

function TopProductsCard({ products }: TopProductsCardProps) {
  const rankedProducts = [...products].sort((a, b) => a.stock - b.stock).slice(0, 5)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Produtos com menor estoque
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Prioridade para reposição
        </p>
      </div>

      <div className="space-y-4">
        {rankedProducts.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Nenhum produto cadastrado ainda.
          </p>
        ) : (
          rankedProducts.map((product, index) => (
            <div
              key={product.id}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                  {index + 1}
                </div>

                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {product.name}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Reposição recomendada
                  </p>
                </div>
              </div>

              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {product.stock} un.
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default TopProductsCard