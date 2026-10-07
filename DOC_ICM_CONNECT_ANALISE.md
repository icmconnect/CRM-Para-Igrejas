# DOC – ICM Connect | Análise Técnica, Produto, Segurança e Monetização

## 1. ANÁLISE DO PRODUTO
O **ICM Connect** é uma plataforma SaaS (Software as a Service) voltada para a gestão eclesiástica completa de igrejas (Católicas e Evangélicas). O sistema facilita o controle de membros, dízimos, ofertas, eventos e comunicação ministerial. O objetivo do negócio é oferecer uma solução tecnológica premium para digitalizar e otimizar a gestão de ministérios.

## 2. ESTRUTURA DE PROJETO
O projeto segue uma arquitetura moderna baseada em React (Vite) com backend em Node.js (Express).

```text
/
├── api/                  # Rotas de backend
├── app/                  # Estrutura de rotas/layout (se necessário)
├── docs/                 # Documentação adicional
├── public/               # Ativos estáticos, logos (Cloudinary), SEO (sitemap.xml, robots.txt, llms.txt)
├── src/                  # Código-fonte principal
│   ├── components/       # Componentes reutilizáveis (Layout, UI, Logos, etc.)
│   ├── config/           # Configurações (Firebase, etc.)
│   ├── contexts/         # Contextos (Theme, Auth, etc.)
│   ├── hooks/            # Hooks personalizados
│   ├── pages/            # Páginas (LandingPage, Login, Dashboard, etc.)
│   ├── types/            # Definições de tipos (TypeScript)
│   └── utils/            # Utilitários (PDF generator, etc.)
├── firebase-applet-config.json
├── firebase-blueprint.json
├── index.html            # Entry point com SEO/Analytics
├── package.json          # Gestão de dependências e scripts
├── server.ts             # Servidor Node.js/Express
└── vite.config.ts        # Configuração do Vite
```
- **Arquivos-chave**:
  - `server.ts`: Servidor Node.js/Express para backend.
  - `package.json`: Gestão de dependências e scripts de build.
  - `firebase-applet-config.json`: Configuração da integração Firebase.
  - `metadata.json`: Metadados da aplicação.

## 3. STACK TECNOLÓGICA
- **Frontend**: React 19, TypeScript, Vite.
- **Estilização**: Tailwind CSS.
- **Backend**: Node.js (v22), Express.
- **Banco de Dados**: Firebase Firestore.
- **IA**: Gemini (API @google/genai) — utilizada para tarefas de OCR/automatização.
- **Autenticação**: Firebase Auth.
- **Hospedagem**: Requisito de implantação na Hostinger (Node.js).
- **Integrações**: WhatsApp (suporte), APIs de terceiros (checkout).

## 4. FUNCIONALIDADES IMPLEMENTADAS
- **Dashboard**: Indicadores de caixa, inadimplência e lançamentos rápidos.
- **Gestão de Membros**: CRUD completo de membros e envio de convites.
- **Financeiro**: Controle de dízimos e ofertas, com integração de OCR via IA para automação.
- **Multitenancy**: Isolamento entre igrejas (tenants).
- **Configurações**: Seletor de temas (Azul, Vinho, Verde, Dark mode).

## 5. SEO E OTIMIZAÇÃO (GOOGLE E IAs)
O projeto está otimizado conforme solicitado:
- **Técnico**: `sitemap.xml`, `robots.txt`, `llms.txt` (específico para crawlers de IA), meta tags, canonical URL, e Schema.org JSON-LD para Organização e Aplicação de Software.
- **Conteúdo**: Títulos, meta descriptions e palavras-chave focadas em gestão eclesiástica.
- **Performance**: Construído em Vite, otimizado para carregamento rápido.

## 6. SEGURANÇA E LGPD
- **HTTPS**: Garantido pelo ambiente de hospedagem.
- **Autenticação**: Gerenciada pelo Firebase Auth, garantindo robustez e conformidade.
- **LGPD**: O sistema deve implementar termos de uso e política de privacidade conforme as normas vigentes, utilizando o consentimento de dados armazenados no Firestore. Recomenda-se auditoria constante dos dados armazenados.

## 7. BANCO DE DADOS E DADOS DE USUÁRIO
- **Banco**: Firebase Firestore (NoSQL).
- **Dados**: Informações de membros, financeiras (dízimos/ofertas), logs de acesso.
- **Backup/Retenção**: A política de backup é gerenciada pelo Firebase. Recomenda-se definir uma política clara de retenção e exclusão de dados para conformidade com a LGPD.

## 8. PRONTIDÃO PARA O MERCADO
- **Estado**: Produto funcional (MVP maduro/Beta comercial).
- **Riscos**: Dependência de serviços terceiros (Firebase), escalabilidade do OCR (API Gemini).
- **Recomendações**: Realizar testes de carga em produção e garantir cobertura de testes unitários para módulos críticos.

## 9. MODELOS DE MONETIZAÇÃO
| Modelo | Descrição | Prós | Contras |
| :--- | :--- | :--- | :--- |
| **SaaS B2B** | Assinatura mensal/anual por igreja. | Receita recorrente (MRR). | Custo de aquisição (CAC). |
| **Setup White Label** | Taxa de implementação inicial. | Fluxo de caixa imediato. | Esforço operacional. |
| **Venda Fonte** | Licenciamento definitivo. | Receita única alta. | Perda de controle do produto. |

## 10. PRECIFICAÇÃO SUGERIDA (BRL)
- **Setup (White Label)**: R$ 500,00 - R$ 2.000,00.
- **Mensalidade (SaaS)**: R$ 99,00 - R$ 399,00/mês (conforme planos).
- **Plano Anual**: R$ 990,00 - R$ 3.990,00/ano (com desconto).

## 11. PLANO DE AÇÃO (30 DIAS)
- **Semana 1 (Preparação)**: Finalização de ajustes visuais, testes de performance e SEO.
- **Semana 2 (Prospecção)**: Criação de materiais de venda (PDFs), LinkedIn e abordagens diretas.
- **Semana 3 (Fechamento)**: Onboarding dos primeiros 5-10 clientes beta (Early Adopters).
- **Semana 4 (Expansão)**: Coleta de feedbacks e ajustes rápidos baseados no uso real.

## 12. MELHORIAS (PRODUTO E PITCH)
- **Produto**: App mobile nativo (via PWA já implementado), integrações bancárias (PIX automatizado).
- **Pitch**: Focar no ROI (Economia de tempo da secretaria e aumento da arrecadação com a automação).
