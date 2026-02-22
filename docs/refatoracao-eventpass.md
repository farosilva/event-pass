# AI-Driven Development

## Trabalho Final - Refatoração da arquitetura de um sistema - Event Pass

### **Integrantes**

Geovana Cherubini (RM: 362820\)

Gustavo Valverde (RM: 362076\)

Fabricio Rodrigo (RM: 363892\)

Pedro Thormeyr (RM: 363401\)

Paulo Cesar (RM: 361591\)

---
## Sumário

- [Parte 01 - Primeira Auditoria](#parte-01---primeira-auditoria)
  - [Prompt - Primeira Auditoria](#prompt---primeira-auditoria)
  - [Antigravity - Relatório da Primeira Auditoria](#antigravity---relatório-da-primeira-auditoria)

- [Parte 02 - Primeira Refatoração](#parte-02---primeira-refatoração)
  - [Prompt - Solicitação de Refatoração Inicial](#prompt---solicitação-de-refatoração-inicial)
  - [Branch da Primeira Refatoração](#branch-da-primeira-refatoração)
  - [Prompt - Solicitação de Descrição das Melhorias Iniciais](#prompt---solicitação-de-descrição-das-melhorias-iniciais)
  - [Antigravity - Descrição das Melhorias Iniciais](#antigravity---descrição-das-melhorias-iniciais)

- [Parte 03 - Segunda Auditoria](#parte-03---segunda-auditoria)
  - [Prompt - Auditoria com Arquiteto Sênior](#prompt---auditoria-com-arquiteto-sênior)
  - [Antigravity - Relatório Arquitetural](#antigravity---relatório-arquitetural)

- [Parte 04 - Segunda Refatoração - Persona](#parte-04---segunda-refatoração---persona)
  - [Prompt - Solicitação de Refatoração Arquitetural](#prompt---solicitação-de-refatoração-arquitetural)
  - [Branch da Refatoração Arquitetural](#branch-da-refatoração-arquitetural)
  - [Prompt - Solicitação de Descrição das Melhorias Arquiteturais](#prompt---solicitação-de-descrição-das-melhorias-arquiteturais)
  - [Antigravity - Descrição das Melhorias Arquiteturais](#antigravity---descrição-das-melhorias-arquiteturais)


---

## **Parte 01 - Primeira Auditoria**

 - ### Prompt - Primeira Auditoria
  

<div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">

**Auditoria e Refatoração de Código (Zero Novas Features)**

**Contexto:** Este é um projeto fullstack (Node.js/Express/TypeScript + React/Vite/Tailwind). Regra de Ouro: NÃO ADICIONE NOVAS FUNCIONALIDADES. O objetivo é estritamente melhorar, limpar e blindar o que já existe.

**Objetivo**: Realizar uma auditoria técnica completa para elevar o nível de maturidade do projeto, focando em Segurança, Sustentabilidade (Manutenibilidade) e Modernização da stack atual.

1. Auditoria de Arquitetura e Padrões (Refatoração Pura)

    **Backend (Node.js):**
    * Acoplamento: Identifique instâncias diretas de classes em arquivos (ex: const service = new Service()). Sugira Refatoração para Injeção de Dependência (DI) manual ou via construtor para facilitar testes unitários.
    * Magic Strings & Numbers: Identifique strings soltas (ex: 'USER', 'ADMIN', status codes numéricos). Sugira a extração para Enums ou Constantes globais.
    * Organização de Schemas: Verifique se schemas de validação (Zod) estão misturados com a lógica de negócio (Services). Sugira movê-los para uma camada de dtos ou validators compartilhável.
    * Segurança de Tipos no Retorno: Verifique se todos os métodos de Services e Controllers possuem tipos de retorno explícitos (evitar inferência implícita em APIs públicas da classe).

    **Frontend (React):**  
    * Estado Derivado: Identifique uso redundante de useState e useEffect para dados que poderiam ser calculados diretamente no render.
    * Hardcoded Values: Verifique se URLs de API, chaves ou textos repetidos estão hardcoded. Sugira extração para variáveis de ambiente ou arquivos de configuração/constantes.
    * Prop Drilling: Aponte onde o pass-through de props excede 2-3 níveis e sugira composição de componentes ou uso de Context (se, e somente se, o dado for global).

2. Auditoria de Segurança (OWASP & Best Practices)
* Exposição de Dados: Analise os objetos retornados pela API (ex: no login ou register). Garanta que campos sensíveis (password, hash, metadados internos) sejam explicitamente removidos antes do retorno (DTOs de resposta).
* Tratamento de Assincronicidade: Identifique promessas "soltas" (fire-and-forget) sem tratamento de erro (catch), como envios de email. Sugira padrões seguros de tratamento ou logging estruturado obrigatório.
* Dependências: Verifique no package.json se há dependências obsoletas ou desnecessárias (ex: bibliotecas gigantes para fazer algo simples nativo do JS moderno).
3. Modernização e Clean Code
* TypeScript Strictness: Identifique qualquer uso de any, // @ts-ignore ou asserções de tipo inseguras (as Type). Proponha a correção com tipos adequados ou Generics.
* Complexidade Ciclomática: Aponte funções ou componentes (no front e back) que são extensos demais ou com muitos if/else aninhados. Sugira "Early Return" e extração de funções auxiliares.
* Sustentabilidade de Testes: O código atual é testável? Se uma classe depende de um módulo global (ex: importando prisma direto no arquivo), isso dificulta o mock. Reforce a necessidade de padrões que permitam testes isolados.

---
Formato do Relatório de Melhoria
Para cada oportunidade encontrada, use estritamente este formato:
1. Arquivo/Local: (Caminho do arquivo)
2. Problema: (Descreva a violação: acoplamento, risco de segurança, código sujo, etc.)
3. Solução Proposta (Refatoração): (Snippet de código mostrando como refatorar sem alterar o comportamento final).
4. Benefício: (Ex: "Melhora testabilidade", "Previne vazamento de memória", "Corrige falha de segurança").
Nota Final: Se o código já estiver bom em um aspecto, não invente moda. Valide apenas o que realmente traz valor sustentável.
</div>


 - ### Antigravity - Relatório da Primeira Auditoria

<div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">

# Relatório de Auditoria e Refatoração: EventPass

## 1. Auditoria de Arquitetura e Padrões (Backend)

### Acoplamento e Injeção de Dependência
1. **Arquivo/Local**: `backend/src/controllers/auth.controller.ts` (e `ticket.controller.ts`, `event.controller.ts`)
2. **Problema**: Instanciação direta de serviços (`const authService = new AuthService()`) no escopo do módulo. Isso impede o mock dos serviços durante testes unitários dos controllers.
3. **Solução Proposta**:
```typescript
export class AuthController {
    constructor(private authService: AuthService) {} // Injeção via construtor

    // ... métodos usam this.authService
}
// No composition root (ex: routes.ts ou container DI):
const authController = new AuthController(new AuthService());
```
4. **Benefício**: Melhora a testabilidade unitária e desacopla a implementação.

### Magic Strings & Numbers
1. **Arquivo/Local**: `backend/src/services/auth.service.ts`
2. **Problema**: Uso de strings literais como `'USER'`, `'ADMIN'` e status codes numéricos (`400`, `401`) espalhados.
3. **Solução Proposta**:
```typescript
// src/constants/roles.ts
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

// src/services/auth.service.ts
import { UserRole } from '../constants/roles';
import { StatusCodes } from 'http-status-codes'; // ou enum próprio

if (user.role === UserRole.ADMIN) { ... }
throw new AppError('Invalid credentials', StatusCodes.UNAUTHORIZED);
```
4. **Benefício**: Previne erros de digitação (typos) e facilita a manutenção centralizada.

### Organização de Schemas
1. **Arquivo/Local**: `backend/src/services/auth.service.ts`, `backend/src/controllers/ticket.controller.ts`
2. **Problema**: Schemas Zod definidos dentro de services ou controllers, misturando validação com regras de negócio.
3. **Solução Proposta**: Mover para pasta `src/dtos` ou `src/schemas`.
4. **Benefício**: Reusabilidade de schemas e código mais limpo nas classes de negócio.

### Segurança de Tipos no Retorno
1. **Arquivo/Local**: `backend/src/services/ticket.service.ts`
2. **Problema**: Métodos como `buyTicket` e `listMyTickets` inferem o retorno automaticamente, muitas vezes vazando objetos internos do Prisma.
3. **Solução Proposta**: Identificar explicitamente o tipo de retorno.
```typescript
async buyTicket(...): Promise<TicketResponseDto> {
    // ...
}
```
4. **Benefício**: Garante que a API pública da classe seja estável e não exponha dados acidentalmente.

---

## 2. Auditoria de Segurança (Backend)

### Exposição de Dados (Crítico)
1. **Arquivo/Local**: `backend/src/services/ticket.service.ts` (método `buyTicket`)
2. **Problema**: O método retorna o resultado de `prisma.ticket.create` com `include: { user: true }`. O objeto `user` contém o campo `password` (hash). Isso é vazado para o controller e consequentemente para a API.
3. **Solução Proposta**: Mapear o retorno para um DTO seguro.
```typescript
// ... criação do ticket
return {
    id: ticket.id,
    code: ticket.code,
    user: {
        id: ticket.user.id,
        name: ticket.user.name,
        email: ticket.user.email
        // NÃO incluir password
    },
    event: ticket.event
};
```
4. **Benefício**: Previne vazamento de credenciais (Credential Leakage).

### Tratamento de Assincronicidade
1. **Arquivo/Local**: `backend/src/controllers/auth.controller.ts` (e `ticket.service.ts`)
2. **Observação**: O código *já utiliza* `.catch(err => logger.error(...))` para promessas "fire-and-forget" de envio de email.
3. **Ação**: Manter como está. O padrão atual é seguro pois captura erros e loga, evitando *unhandled promise rejections*.

---

## 3. Modernização e Clean Code (Backend)

### TypeScript Strictness (Any)
1. **Arquivo/Local**: `backend/src/services/ticket.service.ts`
2. **Problema**: Uso de `any` em transações (`tx: any`) e casting (`payload as any`).
3. **Solução Proposta**:
```typescript
import { Prisma } from '@prisma/client';

// ...
await prisma.$transaction(async (tx: Prisma.TransactionClient) => { ... })

// ...
const payload = verifyToken(code) as TicketPayload; // Interface definida
```
4. **Benefício**: Segurança de tipos (Type Safety) e autocomplete na IDE.

---

## 4. Frontend (React)

### Hardcoded Values
1. **Arquivo/Local**: `frontend/src/services/api.ts`
2. **Problema**: Fallback hardcoded para localhost (`'http://localhost:3001/api'`).
3. **Solução Proposta**:
```typescript
if (!import.meta.env.VITE_API_URL) {
  throw new Error('VITE_API_URL environment variable is definition required');
}
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});
```
4. **Benefício**: Garante que a aplicação não tente conectar em endpoint errado por falha de configuração.

### Clean Code & Complexidade
1. **Arquivo/Local**: `frontend/src/pages/EventList.tsx`
2. **Problema**: Componente extenso (~200 linhas) misturando lógica de filtro/agrupamento complexa e renderização de cards.
3. **Solução Proposta**: Extrair componentes menores.
```tsx
// src/components/EventCard.tsx
export const EventCard = ({ event, onBuy }) => { ... }

// src/hooks/useEventFilters.ts
export const useEventFilters = (events, searchTerm) => { ... } // Lógica do useMemo
```
4. **Benefício**: Melhora legibilidade e permite reuso do Card de evento.

### TypeScript Strictness (Any no Frontend)
1. **Arquivo/Local**: `frontend/src/pages/EventList.tsx`, `frontend/src/components/QRScanner.tsx`
2. **Problema**: Uso recorrente de `catch (err: any)`.
3. **Solução Proposta**:
```typescript
import { AxiosError } from 'axios';

// ...
catch (err) {
    const error = err as AxiosError<{ message: string }>;
    toast.error(error.response?.data?.message || 'Erro desconhecido');
}
```
4. **Benefício**: Tratamento de erros tipado e seguro.
</div>


---

## **Parte 02 - Primeira Refatoração**

 - ### Prompt - Solicitação de Refatoração Inicial

 <div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">

De acordo com o relatório de auditoria, realize as refatorações sugeridas, mas não altere os testes existentes no projeto dado que com as melhorias, os mesmos devem se manter funcionais dado que houve uma refatoração e não mudança nas funcionalidades. 

Segue o .md com o relatório de melhorias necessárias: 


# Relatório de Auditoria e Refatoração: EventPass

## 1. Auditoria de Arquitetura e Padrões (Backend)

### Acoplamento e Injeção de Dependência
1. **Arquivo/Local**: `backend/src/controllers/auth.controller.ts` (e `ticket.controller.ts`, `event.controller.ts`)
2. **Problema**: Instanciação direta de serviços (`const authService = new AuthService()`) no escopo do módulo. Isso impede o mock dos serviços durante testes unitários dos controllers.
3. **Solução Proposta**:
```typescript
export class AuthController {
    constructor(private authService: AuthService) {} // Injeção via construtor

    // ... métodos usam this.authService
}
// No composition root (ex: routes.ts ou container DI):
const authController = new AuthController(new AuthService());
```
4. **Benefício**: Melhora a testabilidade unitária e desacopla a implementação.

### Magic Strings & Numbers
1. **Arquivo/Local**: `backend/src/services/auth.service.ts`
2. **Problema**: Uso de strings literais como `'USER'`, `'ADMIN'` e status codes numéricos (`400`, `401`) espalhados.
3. **Solução Proposta**:
```typescript
// src/constants/roles.ts
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

// src/services/auth.service.ts
import { UserRole } from '../constants/roles';
import { StatusCodes } from 'http-status-codes'; // ou enum próprio

if (user.role === UserRole.ADMIN) { ... }
throw new AppError('Invalid credentials', StatusCodes.UNAUTHORIZED);
```
4. **Benefício**: Previne erros de digitação (typos) e facilita a manutenção centralizada.

### Organização de Schemas
1. **Arquivo/Local**: `backend/src/services/auth.service.ts`, `backend/src/controllers/ticket.controller.ts`
2. **Problema**: Schemas Zod definidos dentro de services ou controllers, misturando validação com regras de negócio.
3. **Solução Proposta**: Mover para pasta `src/dtos` ou `src/schemas`.
4. **Benefício**: Reusabilidade de schemas e código mais limpo nas classes de negócio.

### Segurança de Tipos no Retorno
1. **Arquivo/Local**: `backend/src/services/ticket.service.ts`
2. **Problema**: Métodos como `buyTicket` e `listMyTickets` inferem o retorno automaticamente, muitas vezes vazando objetos internos do Prisma.
3. **Solução Proposta**: Identificar explicitamente o tipo de retorno.
```typescript
async buyTicket(...): Promise<TicketResponseDto> {
    // ...
}
```
4. **Benefício**: Garante que a API pública da classe seja estável e não exponha dados acidentalmente.

---

## 2. Auditoria de Segurança (Backend)

### Exposição de Dados (Crítico)
1. **Arquivo/Local**: `backend/src/services/ticket.service.ts` (método `buyTicket`)
2. **Problema**: O método retorna o resultado de `prisma.ticket.create` com `include: { user: true }`. O objeto `user` contém o campo `password` (hash). Isso é vazado para o controller e consequentemente para a API.
3. **Solução Proposta**: Mapear o retorno para um DTO seguro.
```typescript
// ... criação do ticket
return {
    id: ticket.id,
    code: ticket.code,
    user: {
        id: ticket.user.id,
        name: ticket.user.name,
        email: ticket.user.email
        // NÃO incluir password
    },
    event: ticket.event
};
```
4. **Benefício**: Previne vazamento de credenciais (Credential Leakage).

### Tratamento de Assincronicidade
1. **Arquivo/Local**: `backend/src/controllers/auth.controller.ts` (e `ticket.service.ts`)
2. **Observação**: O código *já utiliza* `.catch(err => logger.error(...))` para promessas "fire-and-forget" de envio de email.
3. **Ação**: Manter como está. O padrão atual é seguro pois captura erros e loga, evitando *unhandled promise rejections*.

---

## 3. Modernização e Clean Code (Backend)

### TypeScript Strictness (Any)
1. **Arquivo/Local**: `backend/src/services/ticket.service.ts`
2. **Problema**: Uso de `any` em transações (`tx: any`) e casting (`payload as any`).
3. **Solução Proposta**:
```typescript
import { Prisma } from '@prisma/client';

// ...
await prisma.$transaction(async (tx: Prisma.TransactionClient) => { ... })

// ...
const payload = verifyToken(code) as TicketPayload; // Interface definida
```
4. **Benefício**: Segurança de tipos (Type Safety) e autocomplete na IDE.

---

## 4. Frontend (React)

### Hardcoded Values
1. **Arquivo/Local**: `frontend/src/services/api.ts`
2. **Problema**: Fallback hardcoded para localhost (`'http://localhost:3001/api'`).
3. **Solução Proposta**:
```typescript
if (!import.meta.env.VITE_API_URL) {
  throw new Error('VITE_API_URL environment variable is definition required');
}
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});
```
4. **Benefício**: Garante que a aplicação não tente conectar em endpoint errado por falha de configuração.

### Clean Code & Complexidade
1. **Arquivo/Local**: `frontend/src/pages/EventList.tsx`
2. **Problema**: Componente extenso (~200 linhas) misturando lógica de filtro/agrupamento complexa e renderização de cards.
3. **Solução Proposta**: Extrair componentes menores.
```tsx
// src/components/EventCard.tsx
export const EventCard = ({ event, onBuy }) => { ... }

// src/hooks/useEventFilters.ts
export const useEventFilters = (events, searchTerm) => { ... } // Lógica do useMemo
```
4. **Benefício**: Melhora legibilidade e permite reuso do Card de evento.

### TypeScript Strictness (Any no Frontend)
1. **Arquivo/Local**: `frontend/src/pages/EventList.tsx`, `frontend/src/components/QRScanner.tsx`
2. **Problema**: Uso recorrente de `catch (err: any)`.
3. **Solução Proposta**:
```typescript
import { AxiosError } from 'axios';

// ...
catch (err) {
    const error = err as AxiosError<{ message: string }>;
    toast.error(error.response?.data?.message || 'Erro desconhecido');
}
```
4. **Benefício**: Tratamento de erros tipado e seguro.
 </div>



 - ### Branch da Primeira Refatoração
   - https://github.com/farosilva/event-pass/commit/0d11a38b2463ff2e9e38ff7d63ae683bff87395e

   As melhorias foram executadas e ao final da execução foi executado o `npm test`, dado que informamos que os testes não deveriam ser alterados, com isso ele executou os testes ao final para garantir que os testes permaneciam sem alterações.


 - ### Prompt - Solicitação de Descrição das Melhorias Iniciais

<div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">
Descreva brevemente os problemas resolvidos e as técnicas aplicada.
</div>

 - ### Antigravity - Descrição das Melhorias Iniciais

<div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">
Aqui está um resumo técnico das refatorações realizadas, cobrindo os problemas identificados e as técnicas de engenharia de software aplicadas para resolvê-los:

1. Inversão de Controle e Desacoplamento

    Problema: Os Controllers instanciavam os Services diretamente (ex: new AuthService()), criando um alto acoplamento e impossibilitando testes unitários isolados (mocks).
    
    Técnica Aplicada: 
    - Injeção de Dependência (Dependency Injection).
    
    - Refatorei os construtores das classes para receberem suas dependências.
    
    - Transformei o arquivo `routes.ts` no Composition Root, onde as instâncias reais são criadas e injetadas.

2. Segurança e Vazamento de Dados (Data Leakage)

    Problema: O método de compra de ingressos retornava o objeto do banco de dados completo (incluindo o hash da senha do usuário) na resposta da API.

    Técnica Aplicada: 
    - DTO (Data Transfer Object).

    - Criei interfaces de resposta explícitas (TicketResponseDto) que filtram dados sensíveis antes de enviar ao cliente.

3. Manutenibilidade e Legibilidade
    
    Problema: Uso de "Magic Strings" (ex: 'USER', 'ADMIN') espalhadas pelo código, propensas a erros de digitação.
    
    Técnica Aplicada: 
    - Enums e Constantes.
    - Centralizei papéis de usuário no enum UserRole.

    Problema: Schemas de validação (Zod) misturados dentro das classes de serviço.

    Técnica Aplicada: 
    - Separação de Preocupações (SoC).
    - Extraí os schemas para a camada src/schemas, tornando o código de negócio mais limpo e focado.

4. Robustez e Type Safety (Backend & Frontend)

    Problema: Uso excessivo de any (especialmente em transações do Prisma e tratamento de erros), anulando os benefícios do TypeScript.

    Técnica Aplicada: 
    - Strict Typing.

    **Backend:** Tipagem explícita para transações (Prisma.TransactionClient).

    **Frontend:**  Tratamento seguro de erros com AxiosError em vez de any.
     - Configuração: Validação estrita da variável de ambiente VITE_API_URL para evitar falhas silenciosas de conexão.

5. Complexidade Cognitiva (Frontend)

    Problema: O componente EventList acumulava responsabilidades de busca, filtro, agrupamento e renderização de UI.

    Técnica Aplicada: 
    - Extração de Componentes e Hooks.
    - UI: Criação do componente EventCard (burro/apresentacional).
    
    Lógica: Criação do Custom Hook useEventFilters para encapsular a lógica complexa de filtragem e agrupamento.
---
Todas as alterações foram validadas mantendo a compatibilidade com a suíte de testes de integração existente, garantindo que a refatoração não introduziu regressões.
</div>

---

## **Parte 03 - Segunda Auditoria**

 - ### Prompt - Auditoria com Arquiteto Sênior 

 <div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">

Atue como um **Arquiteto de Software sênior** especializado em aplicações **fullstack**.

Analise meu projeto considerando:

- Backend  
- Frontend  
- Integração entre camadas  
- Modelagem de dados  
- Infraestrutura  

Gere um relatório técnico identificando:

- Violações dos princípios **SOLID**
- Pontos de alto acoplamento entre módulos, camadas ou serviços
- Problemas de coesão, separação de responsabilidades e limites de domínio
- Riscos de escalabilidade, testabilidade e manutenção
- Inconsistências entre frontend e backend (contratos, validações, modelos)

Para cada problema encontrado explique:

1. **Por que** é um problema arquitetural  
2. **Impacto** no longo prazo  
3. **Como** refatorar ou mitigar  
4. **Prioridade** de correção  
   - Alta  
   - Média  
   - Baixa  
 </div>

  - ### Antigravity - Relatório Arquitetural

 <div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">
 # Relatório de Análise Arquitetural - EventPass

## Visão Geral

A aplicação EventPass utiliza uma arquitetura monolítica modular separada em frontend (React/Vite) e backend (Node.js/Express). A comunicação ocorre via REST API. A persistência de dados é feita com PostgreSQL via Prisma ORM.

## 1. Violações dos Princípios SOLID

### Single Responsibility Principle (SRP)
- **Problema:** O `TicketService` (Backend) é responsável por regras de negócio de venda de ingressos E orquestração do envio de emails. Embora delegue o envio para `EmailService`, a lógica de "quando enviar" e o tratamento de falha do envio estão acoplados ao fluxo de compra.
- **Problema:** O componente `QRScanner.tsx` (Frontend) mistura responsabilidades de UI (renderização da câmera e feedback visual), lógica de decodificação de JWT e comunicação direta com a API.
- **Impacto:** Dificulta testes unitários e reutilização. Alterações na lógica de email podem impactar a compra de ingressos. O componente de scanner torna-se complexo e frágil.
- **Mitigação:**
  - **Backend:** Utilizar um padrão de Eventos (Pub/Sub) para disparar notificações. O `TicketService` apenas emite um evento `TicketPurchased`, e um listener cuida do email.
  - **Frontend:** Extrair a lógica de escaneamento e validação para um Custom Hook (`useTicketValidation`).
- **Prioridade:** Média

### Dependency Inversion Principle (DIP)
- **Problema:** O arquivo `routes.ts` instancia diretamente as classes concretas dos serviços e controladores (`new AuthService()`, `new TicketController()`).
- **Impacto:** Alto acoplamento entre as camadas. Dificulta a substituição de implementações (ex: mock de serviços para testes de integração dessa camada ou trocar o provedor de email).
- **Mitigação:** Implementar um contêiner de injeção de dependência (ex: Tsyringe ou Inversify) ou uma fábrica de composição mais robusta que dependa de interfaces, não de classes concretas.
- **Prioridade:** Média

## 2. Acoplamento e Coesão

### Backend
- **Alto Acoplamento:** `TicketController` conhece detalhes da implementação do `TicketService`.
- **Coesão:** Os controllers estão magros (thin controllers), o que é positivo. As regras de validação (Zod) estão separadas, mantendo boa coesão.

### Frontend
- **Acoplamento Logico:** O interceptor do Axios em `api.ts` realiza redirecionamento direto via `window.location.href = '/login'`. Isso acopla a camada de rede à implementação de roteamento do browser, ignorando o React Router.
- **Impacto:** Em caso de mudança na estratégia de roteamento ou uso em ambiente mobile (React Native), esse código quebraria.
- **Mitigação:** Utilizar o estado do contexto de autenticação ou lançar eventos que a camada de UI ouça para redirecionar.
- **Prioridade:** Baixa

## 3. Riscos de Escalabilidade e Manutenção

### Infraestrutura
- **Secrets:** O `docker-compose.yml` possui valores de fallback para variáveis sensíveis (`JWT_SECRET`, senhas de banco).
- **Risco:** Risco de segurança alto se implantado em produção sem sobrescrever essas variáveis.
- **Prioridade:** Alta

### Confiabilidade (Reliability)
- **Envio de Emails:** O envio de email ocorre de forma assíncrona após a transação do banco (`catch` apenas loga o erro).
- **Risco:** Se o processo cair logo após o commit do banco mas antes do email ser enviado (ou se o serviço de email falhar), o usuário não recebe confirmação e não há mecanismo de retentativa automática.
- **Mitigação:** Implementar fila de mensagens (BullMQ, RabbitMQ) para envio de emails com retry policy.
- **Prioridade:** Média

### Duplicação de Tipagem
- **Inconsistência:** Não há compartilhamento de tipos entre Backend e Frontend.
  - Backend: `UserDto` interface em services.
  - Frontend: `User` interface em `AuthContext`.
- **Impacto:** Mudanças no modelo do backend não refletem erros de compilação no frontend, levando a bugs em runtime.
- **Mitigação:** Criar um pacote `shared` ou workspace monorepo para compartilhar tipos (zod schemas ou interfaces TypeScript).
- **Prioridade:** Média

## 4. Integração Frontend/Backend

- **Contratos:** O payload do token JWT decodificado no frontend (para mostrar o título do evento) depende de chaves específicas (`eventTitle`) que são geradas no backend (`ticket.service.ts`). Essa estrutura está "hardcoded" em ambos os lados.
- **Validação:** O frontend valida o JWT apenas para extrair dados visuais, mas a validação real ocorre no backend. Isso é correto, mas a duplicação da estrutura do payload cria fragilidade.

## Tabela de Prioridades

| Problema | Categoria | Prioridade | Ação Recomendada |
|----------|-----------|------------|------------------|
| Segredos no Docker Compose | Segurança | **Alta** | Remover defaults inseguros e forçar uso de .env |
| Lógica complexa no Scanner | Frontend | Média | Refatorar para `useTicketScanner` hook |
| Acoplamento de Email no Service | Backend | Média | Implementar Event Emitter para notificações |
| Duplicação de Interfaces | Manutenção | Média | Criar tipos compartilhados (Shared DTOs) |
| Redirecionamento no Axios | Arquitetura | Baixa | Desacoplar nav do interceptor |

---
**Conclusão:** O projeto tem uma base sólida e boas práticas (uso de Zod, Prisma, separação de camadas), mas carece de refinamentos arquiteturais para escalar e garantir manutenibilidade a longo prazo, especialmente na gestão de dependências e consistência de tipos.
</div>


---

## **Parte 04 - Segunda Refatoração - Persona**

 - ### Prompt - Solicitação de Refatoração Arquitetural

 <div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">

Com base no relatorio de melhorias identificadas por um arquiteto, realize as melhorias e ajustes necessários sem adicionar novas funcionalidades, apenas melhorando as já existentes e citadas no relatório .md, independente da classificação de prioridade. Segue o relatório: 

# Relatório de Análise Arquitetural - EventPass

## Visão Geral

A aplicação EventPass utiliza uma arquitetura monolítica modular separada em frontend (React/Vite) e backend (Node.js/Express). A comunicação ocorre via REST API. A persistência de dados é feita com PostgreSQL via Prisma ORM.

## 1. Violações dos Princípios SOLID

### Single Responsibility Principle (SRP)
- **Problema:** O `TicketService` (Backend) é responsável por regras de negócio de venda de ingressos E orquestração do envio de emails. Embora delegue o envio para `EmailService`, a lógica de "quando enviar" e o tratamento de falha do envio estão acoplados ao fluxo de compra.
- **Problema:** O componente `QRScanner.tsx` (Frontend) mistura responsabilidades de UI (renderização da câmera e feedback visual), lógica de decodificação de JWT e comunicação direta com a API.
- **Impacto:** Dificulta testes unitários e reutilização. Alterações na lógica de email podem impactar a compra de ingressos. O componente de scanner torna-se complexo e frágil.
- **Mitigação:**
  - **Backend:** Utilizar um padrão de Eventos (Pub/Sub) para disparar notificações. O `TicketService` apenas emite um evento `TicketPurchased`, e um listener cuida do email.
  - **Frontend:** Extrair a lógica de escaneamento e validação para um Custom Hook (`useTicketValidation`).
- **Prioridade:** Média

### Dependency Inversion Principle (DIP)
- **Problema:** O arquivo `routes.ts` instancia diretamente as classes concretas dos serviços e controladores (`new AuthService()`, `new TicketController()`).
- **Impacto:** Alto acoplamento entre as camadas. Dificulta a substituição de implementações (ex: mock de serviços para testes de integração dessa camada ou trocar o provedor de email).
- **Mitigação:** Implementar um contêiner de injeção de dependência (ex: Tsyringe ou Inversify) ou uma fábrica de composição mais robusta que dependa de interfaces, não de classes concretas.
- **Prioridade:** Média

## 2. Acoplamento e Coesão

### Backend
- **Alto Acoplamento:** `TicketController` conhece detalhes da implementação do `TicketService`.
- **Coesão:** Os controllers estão magros (thin controllers), o que é positivo. As regras de validação (Zod) estão separadas, mantendo boa coesão.

### Frontend
- **Acoplamento Logico:** O interceptor do Axios em `api.ts` realiza redirecionamento direto via `window.location.href = '/login'`. Isso acopla a camada de rede à implementação de roteamento do browser, ignorando o React Router.
- **Impacto:** Em caso de mudança na estratégia de roteamento ou uso em ambiente mobile (React Native), esse código quebraria.
- **Mitigação:** Utilizar o estado do contexto de autenticação ou lançar eventos que a camada de UI ouça para redirecionar.
- **Prioridade:** Baixa

## 3. Riscos de Escalabilidade e Manutenção

### Infraestrutura
- **Secrets:** O `docker-compose.yml` possui valores de fallback para variáveis sensíveis (`JWT_SECRET`, senhas de banco).
- **Risco:** Risco de segurança alto se implantado em produção sem sobrescrever essas variáveis.
- **Prioridade:** Alta

### Confiabilidade (Reliability)
- **Envio de Emails:** O envio de email ocorre de forma assíncrona após a transação do banco (`catch` apenas loga o erro).
- **Risco:** Se o processo cair logo após o commit do banco mas antes do email ser enviado (ou se o serviço de email falhar), o usuário não recebe confirmação e não há mecanismo de retentativa automática.
- **Mitigação:** Implementar fila de mensagens (BullMQ, RabbitMQ) para envio de emails com retry policy.
- **Prioridade:** Média

### Duplicação de Tipagem
- **Inconsistência:** Não há compartilhamento de tipos entre Backend e Frontend.
  - Backend: `UserDto` interface em services.
  - Frontend: `User` interface em `AuthContext`.
- **Impacto:** Mudanças no modelo do backend não refletem erros de compilação no frontend, levando a bugs em runtime.
- **Mitigação:** Criar um pacote `shared` ou workspace monorepo para compartilhar tipos (zod schemas ou interfaces TypeScript).
- **Prioridade:** Média

## 4. Integração Frontend/Backend

- **Contratos:** O payload do token JWT decodificado no frontend (para mostrar o título do evento) depende de chaves específicas (`eventTitle`) que são geradas no backend (`ticket.service.ts`). Essa estrutura está "hardcoded" em ambos os lados.
- **Validação:** O frontend valida o JWT apenas para extrair dados visuais, mas a validação real ocorre no backend. Isso é correto, mas a duplicação da estrutura do payload cria fragilidade.

## Tabela de Prioridades

| Problema | Categoria | Prioridade | Ação Recomendada |
|----------|-----------|------------|------------------|
| Segredos no Docker Compose | Segurança | **Alta** | Remover defaults inseguros e forçar uso de .env |
| Lógica complexa no Scanner | Frontend | Média | Refatorar para `useTicketScanner` hook |
| Acoplamento de Email no Service | Backend | Média | Implementar Event Emitter para notificações |
| Duplicação de Interfaces | Manutenção | Média | Criar tipos compartilhados (Shared DTOs) |
| Redirecionamento no Axios | Arquitetura | Baixa | Desacoplar nav do interceptor |

---
**Conclusão:** O projeto tem uma base sólida e boas práticas (uso de Zod, Prisma, separação de camadas), mas carece de refinamentos arquiteturais para escalar e garantir manutenibilidade a longo prazo, especialmente na gestão de dependências e consistência de tipos.
 </div>

 - ### Branch da Refatoração Arquitetural
   - https://github.com/farosilva/event-pass/commit/eb5ec1d95e79e0366934f4a23b0c28db62c252b2

   As melhorias foram executadas e ao final da execução foi executado o `npm test` para garantir que os testes permaneciam sem alterações.


 - ### Prompt - Solicitação de Descrição das Melhorias Arquiteturais

<div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">
Descreva brevemente os problemas resolvidos e as técnicas aplicada.
</div>

 - ### Antigravity - Descrição das Melhorias Arquiteturais

<div style="background-color:#2b2f36; padding:18px; border-radius:10px; border-left:6px solid #4a90e2; color:#e6e6e6;">

# Resumo de Melhorias Arquiteturais - EventPass

Este documento descreve as melhorias realizadas no sistema com base no Relatório de Análise Arquitetural, focando em segurança, manutenibilidade e escalabilidade.

## 1. Segurança de Infraestrutura
- **Problema:** Presença de segredos e senhas padrão ("fallbacks") no arquivo `docker-compose.yml`.
- **Técnica:** Remoção de valores padrão para variáveis sensíveis (`JWT_SECRET` e `POSTGRES_PASSWORD`). Agora, o sistema exige que essas variáveis sejam fornecidas explicitamente via ambiente (ex: `.env`), evitando configurações inseguras.

## 2. Separação de Responsabilidades (SRP)

### Backend (Notificações)
- **Problema:** O `TicketService` estava acoplado ao `EmailService`, tornando o fluxo de compra dependente do sucesso do envio de e-mails.
- **Técnica:** Implementação de uma **Arquitetura Baseada em Eventos**. O serviço de tickets agora emite eventos (`ticket.purchased`), e um **Listener** independente processa o envio de e-mails, desacoplando a lógica de negócio da infraestrutura de comunicação.

### Frontend (Componentização)
- **Problema:** O componente `QRScanner.tsx` acumulava responsabilidades de UI, lógica de decodificação de tokens e chamadas de rede.
- **Técnica:** Extração da lógica para o **Custom Hook** `useTicketScanner`. O componente agora é puramente visual, facilitando testes e reutilização da lógica de escaneamento.

## 3. Inversão de Dependência (DIP)
- **Problema:** Alto acoplamento entre as rotas e as instâncias concretas das classes de serviço.
- **Técnica:** Refatoração da **Composition Root**. A instanciação dos controladores e serviços foi organizada para facilitar a substituição de dependências, permitindo o uso de mocks em testes e melhorando a organização do código.

## 4. Desacoplamento da Camada de Rede
- **Problema:** O interceptor do Axios realizava redirecionamento direto via `window.location.href`, o que acoplava a camada de rede à implementação de rotas do browser.
- **Técnica:** Substituição por **Custom Events**. O interceptor agora dispara um evento `unauthorized`, permitindo que a aplicação React decida a melhor forma de reagir, aumentando a portabilidade do código.

## 5. Consistência de Tipagem (DTOs)
- **Problema:** Duplicação de interfaces e risco de inconsistência entre os dados enviados pelo Backend e recebidos pelo Frontend.
- **Técnica:** Criação de **Shared DTOs** (Data Transfer Objects). Interfaces sincronizadas entre as duas camadas garantem que mudanças no modelo de dados sejam propagadas corretamente, evitando bugs de runtime.

---
**Resultado:** O projeto agora segue os princípios **SOLID**, possui menor acoplamento e está preparado para escalar com segurança.

</div>
