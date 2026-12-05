import axios from 'axios';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export const MENSAGEM_GENERICA = 'Não foi possível concluir a operação. Tente novamente.';
export const MENSAGEM_SEM_CONEXAO = 'Sem conexão com o servidor. Verifique sua internet.';

// Erro da API: `codigo` identifica o caso (ex.: USUARIO_CPF_EXISTENTE) sem depender do texto.
export class ApiError extends Error {
  constructor(message, { status, codigo } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.codigo = codigo;
  }
}

// Normaliza qualquer erro de rede/HTTP em um ApiError com mensagem amigável.
http.interceptors.response.use(
  (res) => res,
  (error) => {
    const { response } = error;
    if (!response) return Promise.reject(new ApiError(MENSAGEM_SEM_CONEXAO));
    return Promise.reject(
      new ApiError(MENSAGEM_GENERICA, { status: response.status, codigo: response.data?.codigo })
    );
  }
);
