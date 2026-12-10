# frontend-cadastro-clientes

Cadastro de clientes do KL Club, feito com **React 19 + Vite**. O cliente informa CPF, nome e telefone, e a última etapa confirma o cadastro (a tela mostra "Etapa X de 4"). Foi pensada para o cliente abrir no celular (por um QR Code), mas hoje nenhum front exibe esse QR Code: o link é aberto direto. Consome a API do [backend](../backend) em `http://localhost:8080`.

O código fica na pasta [`vite-project/`](vite-project/).

## Pré-requisitos

- [Node.js](https://nodejs.org/) **20.19+** (ou 22.12+), exigido pelo Vite 8
- O backend rodando, com o MySQL (veja o README do backend)

## Como rodar

```bash
cd vite-project

# 1. Instalar as dependências
npm install

# 2. (Opcional) Criar o arquivo de ambiente a partir do exemplo
cp .env.example .env        # no Windows (PowerShell): Copy-Item .env.example .env

# 3. Subir o cadastro
npm run dev
```

Abra **http://localhost:5175/cadastro**. A porta é fixa em 5175, para não conflitar com o dashboard (5173) e o totem (5174). O CORS da API só libera `http://localhost`.

## Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:8080` | Endereço da API |

## Scripts

Todos rodam dentro de `vite-project/`:

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Sobe o cadastro (Vite) na porta 5175 |
| `npm run build` | Gera o build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Roda o lint (oxlint) |

## Docker

O `vite-project/Dockerfile` gera o build com o Node 22 e serve o `dist/` pelo nginx (`vite-project/nginx.conf`), com fallback para o `index.html` nas rotas do React Router.

O `VITE_API_URL` entra no build como argumento (padrão `http://localhost:8080`). Ele é lido pelo navegador, então precisa ser um endereço que a máquina do usuário alcance, e não o nome de um container.

```bash
cd vite-project
docker build -t kl-club-cadastro .                                            # API em http://localhost:8080
docker build -t kl-club-cadastro --build-arg VITE_API_URL=http://outro:8080 .  # outra API
docker run --rm -p 5175:80 kl-club-cadastro
```

Para subir junto com o backend e o MySQL, use o `docker-compose.yml` do repositório do backend, clonado ao lado deste com o nome `backend` (veja a seção "Com Docker" no README do backend). Nele o cadastro fica em **http://localhost:5175/cadastro**.

## Como o cadastro usa a API

| Etapa | Rota |
| --- | --- |
| 1. CPF | `GET /usuarios/verificar?cpf=` (confere se o CPF está livre; nada é gravado) |
| 2. Nome | Nenhuma: o nome fica na tela até o envio |
| 3. Telefone | `GET /usuarios/verificar?telefone=` e, se estiver livre, `POST /usuarios` com `nome`, `cpf` e `telefone` |
| 4. Confirmação | Nenhuma: mostra os dados cadastrados, mascarados |

- O CPF é validado no front (dígitos verificadores) antes da consulta, e o telefone precisa ter DDD + 9 dígitos.
- Nada é gravado antes do fim. Fechar a página no meio descarta o que foi digitado.
- Se o CPF ou o telefone forem cadastrados entre a conferência e o envio, a API responde `USUARIO_CPF_EXISTENTE` ou `USUARIO_TELEFONE_EXISTENTE`, e a tela avisa.
- Sem conexão com a API, a tela mostra "Sem conexão com o servidor" e não avança.
- "Concluir e Fechar" tenta fechar a aba e, se o navegador não deixar (aba aberta direto), volta no histórico; sem histórico, não faz nada visível.
- Não há validação do QR Code: `/cadastro` abre direto.

## Estrutura (MVVM)

O código fica em `vite-project/src/`:

| Pasta | Papel |
| --- | --- |
| `model/` | `api` (axios), `entities` (máscaras e validações de CPF, nome e telefone) e `services` (`userService`) |
| `viewmodel/` | `useRegistrationViewModel`: estado e regras das 4 etapas |
| `view/` | `pages` (`RegistrationPage`), `steps` (uma tela por etapa) e `components` (JSX + CSS Modules) |
