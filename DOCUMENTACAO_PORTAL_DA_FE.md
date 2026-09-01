# Portal da Fé — Gestão e Conexão para Igrejas

## 1. Dicionário de Domínio e Terminologia
O sistema foi reestruturado para focar em Igrejas (Católicas e Evangélicas). Os principais termos foram mapeados:
- **Terreiro / Casa de Axé** ➔ **Igreja / Paróquia / Congregação**
- **Sacerdote / Pai de Santo** ➔ **Pastor / Padre / Liderança Pastoral**
- **Filho de Santo / Médium** ➔ **Membro / Fiel / Obreiro**
- **Mensalidade de Axé** ➔ **Dízimo / Oferta / Contribuição**
- **Eventos de Axé / Gira** ➔ **Cultos / Missas / Eventos**
- **Variáveis Internas**: A referência estrutural de multi-tenancy `id_casa` foi mapeada e mantida como isolamento entre tenants usando o termo `id_igreja` na camada da UI.

## 2. Seletor de Temas (Theme Switcher)
Foi implementado um Theme Switcher no Menu Superior do Dashboard. Ele suporta a alternância sem reload utilizando variáveis CSS dinâmicas injetadas na raiz do documento (`<html data-theme="...">`). As opções são:
1. 🟦 **Azul Celestial (Padrão)**: Azul Marinho (`#1E3A8A`) e Dourado (`#D97706`).
2. 🍷 **Vinho Tradicional**: Bordô (`#881337`) e Dourado.
3. 🟩 **Verde Esperança**: Azul Petróleo (`#134e4a`) e Verde Esmeralda (`#059669`).
4. 🌙 **Modo Escuro**: Cores Escuras (Slate) com modo Dark nativo do Tailwind (`data-theme="dark"` e class `.dark`).

O tema é salvo de forma persistente no `localStorage` sob a chave `app-theme`.

## 3. Preservação Estrutural (Módulos Mantidos)
Todas as regras de negócio foram estritamente preservadas e aprimoradas para a nova estrutura semântica:
- **Dashboard Principal**: Mantém os Indicadores de Caixa Geral, Inadimplência, Lançamento Rápido.
- **Tabela de Membros**: Operante com CRUD de Membros completo e envio de convites de cadastro.
- **Financeiro & Dízimos**: Dízimos/Ofertas computados com OCR (Gemini API) operante.
- **Painel Super Admin**: Gestão central de planos (Essencial, Comunidade, Federação) funcionando sobre o novo glossário.
