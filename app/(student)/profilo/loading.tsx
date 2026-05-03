export default function ProfiloLoading() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      <div className="flex flex-col gap-2">
        <div className="h-8 w-28 bg-gray-200 rounded-lg" />
        <div className="h-4 w-64 bg-gray-100 rounded" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col gap-4">
          <div className="h-5 w-40 bg-gray-200 rounded" />
          <div className="flex flex-col gap-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <div className="h-3 w-24 bg-gray-100 rounded" />
                <div className="h-10 bg-gray-100 rounded-lg" />
              </div>
            ))}
          </div>
          <div className="h-10 bg-gray-200 rounded-lg mt-2" />
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-xl border border-gray-100 p-4 flex flex-col gap-4">
            <div className="h-5 w-36 bg-gray-200 rounded" />
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-gray-100 shrink-0" />
                <div className="flex flex-col gap-1.5 flex-1">
                  <div className="h-3 w-16 bg-gray-100 rounded" />
                  <div className="h-4 w-40 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-10 bg-gray-100 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
