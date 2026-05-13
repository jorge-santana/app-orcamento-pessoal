'use client'

import { useState } from 'react'
import { signup } from '@/lib/actions/auth'
import { Input, Button } from '@/components/ui/base'
import { Mail, Lock, User, UserPlus } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await signup(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--color-primary),_transparent_35%),radial-gradient(circle_at_bottom_left,_#1e293b,_transparent_40%)]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card p-8 rounded-3xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Criar conta</h1>
          <p className="text-muted-foreground">Comece a controlar sua vida financeira hoje</p>
        </div>

        <form action={handleSubmit} className="space-y-6">
          <Input 
            name="fullName"
            label="Nome Completo"
            placeholder="João Silva"
            icon={User}
            required
          />
          <Input 
            name="email"
            label="E-mail"
            placeholder="seu@email.com"
            icon={Mail}
            type="email"
            required
          />
          <Input 
            name="password"
            label="Senha (mín. 6 caracteres)"
            placeholder="••••••••"
            icon={Lock}
            type="password"
            required
          />

          {error && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-destructive text-center"
            >
              {error}
            </motion.p>
          )}

          <Button type="submit" className="w-full" isLoading={loading}>
            Cadastrar <UserPlus size={18} />
          </Button>
        </form>

        <p className="text-center mt-8 text-sm text-muted-foreground">
          Já tem uma conta?{' '}
          <Link href="/login" className="text-primary hover:underline font-semibold">
            Entrar
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
