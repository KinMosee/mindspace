import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface TherapistStatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  color: string;
}

export function TherapistStatCard({
  icon: Icon,
  label,
  value,
  color,
}: TherapistStatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-border shadow-card p-5"
    >
      <div
        className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-2xl font-bold text-foreground mb-1">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </motion.div>
  );
}
