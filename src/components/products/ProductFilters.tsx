type ProductFiltersProps = {
  search: string
  selectedCategory: string
  selectedStatus: string
  categories: string[]
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onStatusChange: (value: string) => void
}

function ProductFilters({
  search,
  selectedCategory,
  selectedStatus,
  categories,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
}: ProductFiltersProps) {
  return (
    <div className="mb-5 flex flex-wrap gap-3">
      <input
        type="text"
        placeholder="Buscar por nome ou SKU"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="min-w-[220px] rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-300"
      />

      <select
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="min-w-[220px] rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-300"
      >
        <option value="">Todas as categorias</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>

      <select
        value={selectedStatus}
        onChange={(e) => onStatusChange(e.target.value)}
        className="min-w-[220px] rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-300"
      >
        <option value="">Todos os status</option>
        <option value="in_stock">Em estoque</option>
        <option value="low_stock">Estoque baixo</option>
        <option value="out_of_stock">Sem estoque</option>
      </select>
    </div>
  )
}

export default ProductFilters