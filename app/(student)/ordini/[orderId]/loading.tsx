export default function OrderDetailLoading() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-5 h-5 bg-gray-200 rounded mt-1 shrink-0" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="h-7 w-40 bg-gray-200 rounded-lg" />
          <div className="h-3 w-52 bg-gray-100 rounded" />
        </div>
        <div className="h-6 w-20 bg-gray-100 rounded-full shrink-0" />
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        <div className="flex flex-col gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col gap-3">
              <div className="h-5 w-32 bg-gray-200 rounded" />
              <div className="h-4 w-full bg-gray-100 rounded" />
              <div className="h-4 w-3/4 bg-gray-100 rounded" />
              <div className="h-4 w-1/2 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col gap-3">
          <div className="h-5 w-40 bg-gray-200 rounded" />
          <div className="h-24 bg-gray-100 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
