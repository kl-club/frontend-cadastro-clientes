import { http } from '../api/httpClient';

export const userService = {
  /** GET /usuarios/verificar: true se o CPF (11 dígitos) já tem cadastro. */
  async isCpfTaken(cpf) {
    const { data } = await http.get('/usuarios/verificar', { params: { cpf } });
    return data.cpfEmUso === true;
  },

  /** GET /usuarios/verificar: true se o telefone (11 dígitos) já tem cadastro. */
  async isPhoneTaken(telefone) {
    const { data } = await http.get('/usuarios/verificar', { params: { telefone } });
    return data.telefoneEmUso === true;
  },

  /** POST /usuarios: o cadastro é gravado de uma vez, no fim do fluxo. */
  async register({ cpf, name, phone }) {
    const { data } = await http.post('/usuarios', { nome: name, cpf, telefone: phone });
    return data;
  },
};
