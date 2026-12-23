import { useEffect } from 'react'
import logo from '../../assets/logo.png'

const cores = ['bg-signal-gold', 'bg-coral-signal', 'bg-recovery-green', 'bg-metric-blue', 'bg-sleep-lilac']
const confetes = Array.from({ length: 30 }, (_, i) => ({
  cor: cores[i % cores.length],
  left: `${(i * 37) % 100}%`,
  animationDelay: `${(i * 53) % 400}ms`,
}))

export function Comemoracao({ pontos, conta, onFim }: { pontos: number; conta: boolean; onFim: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onFim, conta ? 2000 : 4000)
    return () => clearTimeout(timer)
  }, [conta, onFim])

  return (
    <div
      role="alert"
      className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-16 overflow-hidden bg-hero-sky text-center"
    >
      <div aria-hidden className="motion-reduce:hidden">
        {confetes.map(({ cor, ...style }, i) => (
          <span key={i} style={style} className={`absolute top-0 h-16 w-8 animate-confete ${cor}`} />
        ))}
      </div>
      <img src={logo} alt="" className="size-96 rounded-cards animate-pulo" />
      <p className="text-card-heading">Tá pago!</p>
      <p className="px-24 text-texto">
        {conta
          ? `+${pontos} pontos e o direito de reclamar da dor.`
          : `${pontos} pontos, mas hoje você já teve um treino que vale mais. Só o melhor do dia soma.`}
      </p>
    </div>
  )
}
