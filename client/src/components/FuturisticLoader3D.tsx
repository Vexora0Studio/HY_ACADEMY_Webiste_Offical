import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/three-utils";

interface FuturisticLoader3DProps {
  label?: string;
  fullScreen?: boolean;
}

export function FuturisticLoader3D({
  label = "جاري تهيئة تجربة HY ACADEMY...",
  fullScreen = true,
}: FuturisticLoader3DProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      className={`${
        fullScreen ? "min-h-screen" : "min-h-[320px]"
      } w-full flex flex-col items-center justify-center relative z-10 px-4`}
      style={{ perspective: "1000px" }}
    >
      <div className="relative w-28 h-28 flex items-center justify-center mb-6">
        {/* Outer rotating 3D gyroscope ring */}
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  rotateX: [65, 65],
                  rotateZ: [0, 360],
                }
          }
          transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border-2 border-primary/60 shadow-[0_0_24px_rgba(34,197,94,0.35)]"
          style={{ transformStyle: "preserve-3d" }}
        />

        {/* Middle counter-rotating orbital ring */}
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  rotateY: [65, 65],
                  rotateZ: [360, 0],
                }
          }
          transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
          className="absolute inset-2 rounded-full border border-emerald-300/50"
          style={{ transformStyle: "preserve-3d" }}
        />

        {/* Inner 3D floating cube/emblem */}
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  rotateY: [0, 180, 360],
                  rotateX: [0, 45, 0],
                }
          }
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/30 via-emerald-500/20 to-black border border-primary/50 flex items-center justify-center shadow-[0_0_28px_rgba(34,197,94,0.45)]"
          style={{ transformStyle: "preserve-3d" }}
        >
          <span className="font-display font-black text-sm tracking-tight text-primary">
            HY
          </span>
        </motion.div>
      </div>

      <p className="text-sm font-bold text-zinc-200 tracking-wide text-center">
        {label}
      </p>
    </div>
  );
}
