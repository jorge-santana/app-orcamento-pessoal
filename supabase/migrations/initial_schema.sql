-- Profiles (extensão da tabela auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    currency TEXT DEFAULT 'BRL',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categorias
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    color TEXT,
    icon TEXT,
    type TEXT CHECK (type IN ('income', 'expense')) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transações
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    amount NUMERIC(12,2) NOT NULL,
    description TEXT,
    type TEXT CHECK (type IN ('income', 'expense')) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orçamentos
CREATE TABLE IF NOT EXISTS public.budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE NOT NULL,
    amount_limit NUMERIC(12,2) NOT NULL,
    month INT NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, category_id, month, year)
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;

-- Políticas de Segurança (RLS)

-- Profiles: usuários podem ler e editar apenas seu próprio perfil
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Categories: usuários podem gerenciar suas próprias categorias
CREATE POLICY "Users can manage own categories" ON public.categories 
    USING (auth.uid() = user_id) 
    WITH CHECK (auth.uid() = user_id);

-- Transactions: usuários podem gerenciar suas próprias transações
CREATE POLICY "Users can manage own transactions" ON public.transactions 
    USING (auth.uid() = user_id) 
    WITH CHECK (auth.uid() = user_id);

-- Budgets: usuários podem gerenciar seus próprios orçamentos
CREATE POLICY "Users can manage own budgets" ON public.budgets 
    USING (auth.uid() = user_id) 
    WITH CHECK (auth.uid() = user_id);

-- Função para criar categorias padrão ao registrar novo usuário
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url)
    VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');

    -- Categorias padrão de despesa
    INSERT INTO public.categories (user_id, name, color, icon, type)
    VALUES 
        (new.id, 'Alimentação', '#EF4444', 'Utensils', 'expense'),
        (new.id, 'Transporte', '#3B82F6', 'Car', 'expense'),
        (new.id, 'Lazer', '#F59E0B', 'Gamepad2', 'expense'),
        (new.id, 'Saúde', '#10B981', 'HeartPulse', 'expense'),
        (new.id, 'Educação', '#8B5CF6', 'GraduationCap', 'expense');
    
    -- Categorias padrão de receita
    INSERT INTO public.categories (user_id, name, color, icon, type)
    VALUES 
        (new.id, 'Salário', '#10B981', 'Wallet', 'income'),
        (new.id, 'Investimentos', '#3B82F6', 'TrendingUp', 'income');

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar perfil e categorias
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
