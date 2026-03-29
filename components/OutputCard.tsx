interface OutputCardProps {
    title: string;
    content: React.ReactNode;
    variant?: "default" | "highlight" | "alert";
    icon?: React.ReactNode;
}

export default function OutputCard({ title, content, variant = "default", icon }: OutputCardProps) {
    const styles = {
        default: "border-white/5 hover:border-blue-500/30 hover:shadow-blue-500/10",
        highlight: "border-blue-500/20 bg-blue-500/5 hover:border-blue-400/40 hover:shadow-blue-500/20",
        alert: "border-orange-500/20 bg-orange-500/5 hover:border-orange-400/40 hover:shadow-orange-500/20",
    };

    return (
        <div className={`p-8 rounded-3xl glass-panel transition-all duration-500 ${styles[variant]} group hover:-translate-y-1`}>
            <div className="flex items-center gap-4 mb-5">
                <div className="p-3 bg-white/5 rounded-xl border border-white/10 group-hover:scale-110 group-hover:bg-white/10 transition-all duration-500 shadow-inner">
                    {icon}
                </div>
                <h3 className="font-bold text-gray-200 uppercase tracking-widest text-xs">{title}</h3>
            </div>
            <p className="text-gray-300 leading-relaxed text-[15px] font-light tracking-wide">{content}</p>
        </div>
    );
}
