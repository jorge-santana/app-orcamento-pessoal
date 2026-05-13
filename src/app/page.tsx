import Link from 'next/link'
import { Button } from '@/components/ui/base'
import { ArrowRight, Target, Shield, Zap } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#020617] text-white">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Target size={20} />
          </div>
          <span className="font-bold text-xl">Financely</span>
        </div>
        <Link href="/login">
          <Button variant="ghost">Entrar</Button>
        </Link>
      </header>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-6 py-20 flex flex-col items-center text-center">
        <h1 className="text-5xl lg:text-7xl font-bold tracking-tight mb-8 bg-gradient-to-r from-white to-white/40 bg-clip-text text-transparent">
          Controle seu dinheiro <br /> com precisão e estilo.
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mb-12">
          Uma plataforma moderna para gerenciar suas finanças pessoais, 
          definir orçamentos e visualizar seu progresso em tempo real.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/register">
            <Button className="px-10 py-4 text-lg">
              Começar Agora <ArrowRight size={20} />
            </Button>
          </Link>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32">
          {[
            { icon: Shield, title: 'Seguro', desc: 'Dados protegidos com Row Level Security do Supabase.' },
            { icon: Zap, title: 'Rápido', desc: 'Interface performática construída com Next.js 16.' },
            { icon: Target, title: 'Metas', desc: 'Defina limites por categoria e nunca mais estoure o orçamento.' },
          ].map((f) => (
            <div key={f.title} className="p-8 glass-card rounded-3xl text-left">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                <f.icon size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">{f.title}</h3>
              <p className="text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
