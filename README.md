# Fengler CRM

Plataforma SaaS multiempresa para gestão comercial, atendimento e catálogo configurável por segmento.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth + PostgreSQL + Row Level Security
- Vercel para hospedagem
- Groq como provedor de IA (integração server-side futura)

## Desenvolvimento
1. Copie `.env.example` para `.env.local`.
2. Configure `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Execute `npm install` e `npm run dev`.

## Segurança multiempresa
Todos os dados operacionais pertencem a um tenant. A associação usuário/empresa fica em `tenant_memberships`; as tabelas operacionais usam políticas RLS no PostgreSQL. Nunca exponha chaves service role ou Groq no navegador.

## Estado atual
- Base visual responsiva do CRM (dados demonstrativos)
- Esquema inicial multi-tenant criado no Supabase
- Autenticação, formulário público, integração WhatsApp e Groq ainda serão conectados nas próximas etapas.
