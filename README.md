# KL Club – Cadastro de Perfil (MVVM)

Cadastro de clientes em três etapas (CPF, nome e telefone), integrado à API do KL Club (repositório `backend`).

## Como rodar

Suba o backend (porta 8080) e depois:

```bash
cd vite-project
npm install
cp .env.example .env   # URL da API (padrão: http://localhost:8080)
npm run dev            # http://localhost:5175
```

Abra: http://localhost:5175/cadastro

A porta é fixa (5175) para não conflitar com o dashboard (5173) e o totem (5174). O CORS da API só libera `http://localhost`.

## Docker

O `docker-compose.yml` do repositório `backend` sobe o cadastro junto com o restante (`http://localhost:5175/cadastro`). Os repositórios precisam estar clonados lado a lado.

## Estrutura MVVM
- `src/model`     → entidades/validações, services e axios
- `src/viewmodel` → `useRegistrationViewModel` (estado + regras do fluxo)
- `src/view`      → componentes, etapas e página (JSX + CSS Modules)

## Endpoints usados

| Ação | Método | Rota |
|---|---|---|
| Conferir CPF (etapa 1) | GET | `/usuarios/verificar?cpf=` |
| Conferir telefone (etapa 3) | GET | `/usuarios/verificar?telefone=` |
| Gravar o cadastro (etapa 3) | POST | `/usuarios` (`nome`, `cpf`, `telefone`) |

- Nada é gravado antes do fim: os dados ficam na tela até o envio. Fechar a página no meio descarta o que foi digitado.
- Se o CPF ou o telefone forem cadastrados entre a conferência e o envio, a API responde `USUARIO_CPF_EXISTENTE` ou `USUARIO_TELEFONE_EXISTENTE`, e a tela avisa.
- Não há validação do QR Code: `/cadastro` abre direto.
