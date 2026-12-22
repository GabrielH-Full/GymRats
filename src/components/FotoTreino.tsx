/** Foto do treino na proporção 4:5. Enquanto o link não chega, mostra só o fundo. */
export function FotoTreino({ foto, descricao }: { foto?: string; descricao: string }) {
  return (
    <div className="aspect-4/5 w-full overflow-hidden rounded-images bg-paper-white shadow-md">
      {foto && <img src={foto} alt={descricao} loading="lazy" className="size-full object-cover" />}
    </div>
  )
}
