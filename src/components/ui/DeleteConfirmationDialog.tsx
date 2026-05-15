'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Trash2, X, CheckCircle2 } from 'lucide-react'
import { Button } from './base'
import { Card } from './card'

interface DeleteConfirmationDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  isLoading?: boolean
}

export function DeleteConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  isLoading
}: DeleteConfirmationDialogProps) {
  const [step, setStep] = useState(0)

  const steps = [
    {
      title: 'Confirmar Exclusão',
      description: 'Você tem certeza que deseja excluir este item? Esta ação ocultará o registro do seu histórico.',
      buttonText: 'Sim, primeira confirmação',
      color: 'text-warning'
    },
    {
      title: 'Segunda Confirmação',
      description: 'Esta é a segunda de três confirmações. O registro será movido para o arquivo morto e não aparecerá mais nos cálculos de saldo.',
      buttonText: 'Confirmar novamente',
      color: 'text-orange-500'
    },
    {
      title: 'Confirmação Final',
      description: 'Atenção: Esta é a última confirmação. O item será marcado como excluído. Você deseja prosseguir?',
      buttonText: 'Excluir Definitivamente (Exclusão Lógica)',
      color: 'text-destructive'
    }
  ]

  const handleNextStep = () => {
    if (step < 2) {
      setStep(step + 1)
    } else {
      onConfirm()
      setStep(0)
    }
  }

  const handleClose = () => {
    setStep(0)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md"
      >
        <Card className="p-6 border-none glass-card shadow-2xl relative overflow-hidden">
          {/* Progress bar */}
          <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: '0%' }}
              animate={{ width: `${(step + 1) * 33.33}%` }}
            />
          </div>

          <div className="flex justify-between items-start mb-6">
            <div className={`p-3 rounded-xl bg-secondary/50 ${steps[step].color}`}>
              <AlertTriangle size={24} />
            </div>
            <button 
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-2 mb-8">
            <h2 className="text-xl font-bold">{steps[step].title}</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {description}
              <br />
              <span className="mt-2 block font-medium text-foreground">
                {steps[step].description}
              </span>
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Button 
              variant={step === 2 ? 'destructive' : 'primary'}
              onClick={handleNextStep}
              isLoading={isLoading}
              className="w-full py-6 text-base font-semibold"
            >
              {steps[step].buttonText}
            </Button>
            <Button 
              variant="secondary" 
              onClick={handleClose}
              className="w-full"
              disabled={isLoading}
            >
              Cancelar
            </Button>
          </div>

          <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-[10px] text-muted-foreground uppercase tracking-widest font-medium">
            <div className={`w-2 h-2 rounded-full ${step >= 0 ? 'bg-primary' : 'bg-white/10'}`} />
            <div className={`w-2 h-2 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-white/10'}`} />
            <div className={`w-2 h-2 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-white/10'}`} />
            <span className="ml-2">Passo {step + 1} de 3</span>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
