const ALVO_BYTES = 200 * 1024

const paraBlob = (canvas: HTMLCanvasElement, tipo: string, qualidade: number) =>
  new Promise<Blob | null>((resolver) => canvas.toBlob(resolver, tipo, qualidade))

/** Reduz a foto até cerca de 200 KB, em WebP ou, se o navegador não gerar, em JPEG. */
export async function reduzirFoto(arquivo: File, ladoMaximo = 1080): Promise<Blob> {
  const url = URL.createObjectURL(arquivo)
  try {
    const imagem = new Image()
    imagem.src = url
    await imagem.decode()

    const escala = Math.min(1, ladoMaximo / Math.max(imagem.naturalWidth, imagem.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(imagem.naturalWidth * escala)
    canvas.height = Math.round(imagem.naturalHeight * escala)
    canvas.getContext('2d')!.drawImage(imagem, 0, 0, canvas.width, canvas.height)

    let menor: Blob | null = null
    for (const qualidade of [0.8, 0.65, 0.5, 0.35]) {
      let blob = await paraBlob(canvas, 'image/webp', qualidade)
      // Quem não gera WebP devolve PNG, que ficaria enorme.
      if (blob?.type !== 'image/webp') blob = await paraBlob(canvas, 'image/jpeg', qualidade)
      if (blob) menor = blob
      if (blob && blob.size <= ALVO_BYTES) break
    }
    if (!menor) throw new Error('O navegador não conseguiu gerar a imagem.')
    return menor
  } finally {
    URL.revokeObjectURL(url)
  }
}

export const extensao = (foto: Blob) => (foto.type === 'image/webp' ? 'webp' : 'jpg')
