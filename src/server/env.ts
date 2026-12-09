import 'server-only';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  /** dono das tabelas: migrations e operações antes do login */
  DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória'),
  /** papel kfit_app (sem bypass de RLS): todas as rotas depois do login */
  DATABASE_APP_URL: z.string().min(1, 'DATABASE_APP_URL é obrigatória'),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET precisa ter pelo menos 32 caracteres'),
  /** Evolution API (WhatsApp). Sem isso, os códigos só funcionam no studio de demonstração. */
  EVOLUTION_URL: z.string().optional(),
  EVOLUTION_API_KEY: z.string().optional(),
  EVOLUTION_INSTANCE: z.string().optional(),
  /** Só para desenvolvimento local: mostra o código na resposta para qualquer studio. */
  OTP_DEBUG: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  /** IA do assistente */
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-haiku-5-5'),
  /**
   * Endereço oficial do app. Todo link que vai para fora (convite, WhatsApp)
   * é montado a partir daqui, nunca do endereço que veio no pedido.
   */
  APP_URL: z
    .string()
    .url('APP_URL precisa ser uma URL completa, ex.: https://kfit.tresktecnologia.com.br')
    .default('https://kfit.tresktecnologia.com.br')
    .transform((v) => v.replace(/\/+$/, '')),
  /** Limites de uso */
  AI_DAILY_LIMIT: z.coerce.number().int().positive().default(60),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(`Configuração inválida:\n${issues}`);
}
if (parsed.data.NODE_ENV === 'production' && !parsed.data.APP_URL.startsWith('https://')) {
  throw new Error('Configuração inválida:\n  - APP_URL: precisa ser https em produção');
}
export const env = parsed.data;
