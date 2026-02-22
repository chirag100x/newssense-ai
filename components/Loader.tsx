export default function Loader() {
    return (
        <div className="flex flex-col items-center justify-center p-12 space-y-6 animate-in fade-in duration-700">
            <div className="relative flex items-center justify-center">
                <div className="absolute w-20 h-20 bg-blue-500/20 rounded-full animate-ping"></div>
                <div className="relative w-3 h-3 bg-blue-400 rounded-full shadow-[0_0_20px_rgba(96,165,250,0.8)] animate-pulse"></div>
                <div className="absolute w-24 h-24 border border-blue-500/10 rounded-full animate-[spin_3s_linear_infinite]"></div>
            </div>
            <p className="text-blue-200/80 font-light tracking-widest text-sm uppercase animate-pulse">Initializing Neural Analysis...</p>
        </div>
    );
}
