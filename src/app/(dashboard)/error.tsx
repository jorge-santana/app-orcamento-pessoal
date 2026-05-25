'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/base'
import { AlertCircle, RotateCcw } from 'lucide-react'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log do erro apenas em desenvolvimento (conforme regras de segurança)
    if (process.env.NODE_ENV !== 'production') {
      console.error(error)
    }
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] text-center px-4">
      <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-2xl flex items-center justify-center mb-6">
        <AlertCircle size={32} />
      </div>
      <h2 className="text-2xl font-bold mb-2">Ops! Algo deu errado</h2>
      <p className="text-muted-foreground max-w-md mb-8">
        Não foi possível carregar as informações do seu painel. Isso pode ter ocorrido devido a uma instabilidade temporária.
      </p>
      <Button onClick={() => reset()} className="flex items-center gap-2">
        <RotateCcw size={18} /> Tentar Novamente
      </Button>
    </div>
  )
}
