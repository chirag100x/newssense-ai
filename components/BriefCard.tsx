type Props = {
  headline: React.ReactNode;
  from_cache: boolean;
};

export default function BriefCard({ headline, from_cache }: Props) {
  if (!headline) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 relative w-full mb-6 mt-4">
      {from_cache && (
        <div className="absolute top-4 right-4 bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full flex items-center font-medium shadow-sm">
          ⚡ Instant — from cache
        </div>
      )}
      <div className="text-[10px] uppercase font-bold text-amber-700 tracking-wider mb-2">
        Intelligence Brief
      </div>
      <h2 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight pr-32">
        {headline}
      </h2>
    </div>
  );
}
