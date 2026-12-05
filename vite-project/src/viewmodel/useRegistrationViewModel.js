import { useCallback, useMemo, useState } from 'react';
import { userService } from '../model/services/userService';
import { formatCpf, formatPhone, isValidCpf, isValidName, isValidPhone, maskCpf, maskPhone, onlyDigits,} from '../model/entities/user';

export const TOTAL_STEPS = 4;

const CPF_TAKEN = 'Este CPF já possui cadastro no KL Club.';
const PHONE_TAKEN = 'Este telefone já possui cadastro no KL Club.';

export function useRegistrationViewModel() {
  const [step, setStep] = useState(1);
  const [cpf, setCpf] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const run = useCallback(async (fn) => {
    setLoading(true);
    setError('');
    try { await fn(); } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);

  /* Handlers dos campos (aplicam máscara) */
  const onCpfChange = (v) => { setError(''); setCpf(formatCpf(v)); };
  const onNameChange = (v) => { setError(''); setName(v); };
  const onPhoneChange = (v) => { setError(''); setPhone(formatPhone(v)); };

  /* Etapa 1 → confere se o CPF está livre. Nada é gravado ainda. */
  const submitCpf = () => run(async () => {
    if (!isValidCpf(cpf)) throw new Error('CPF inválido. Confira os números digitados.');
    if (await userService.isCpfTaken(onlyDigits(cpf))) throw new Error(CPF_TAKEN);
    setStep(2);
  });

  /* Etapa 2 → só valida o nome, que fica guardado aqui até o envio */
  const submitName = () => run(async () => {
    if (!isValidName(name)) throw new Error('Informe nome e sobrenome como constam no documento.');
    setStep(3);
  });

  /* Etapa 3 → confere o telefone e grava o cadastro */
  const submitPhone = () => run(async () => {
    if (!isValidPhone(phone)) throw new Error('Celular inválido. Use DDD + 9 dígitos.');
    const digits = onlyDigits(phone);
    if (await userService.isPhoneTaken(digits)) throw new Error(PHONE_TAKEN);
    try {
      await userService.register({ cpf: onlyDigits(cpf), name: name.trim(), phone: digits });
    } catch (e) {
      // Alguém cadastrou o mesmo CPF ou telefone depois da conferência
      if (e.codigo === 'USUARIO_TELEFONE_EXISTENTE') throw new Error(PHONE_TAKEN);
      if (e.codigo === 'USUARIO_CPF_EXISTENTE') {
        setStep(1);
        throw new Error(CPF_TAKEN);
      }
      throw e;
    }
    setStep(4);
  });

  const goTo = (s) => { setError(''); setStep(s); };

  /* "Alterar" CPF → descarta o que foi digitado e volta ao início */
  const changeCpf = () => { setName(''); setPhone(''); goTo(1); };

  const back = () => (step === 2 ? changeCpf() : step > 1 && step < 4 && goTo(step - 1));

  const summary = useMemo(() => ({
    cpf: maskCpf(cpf), name: name.trim(), phone: maskPhone(phone),
  }), [cpf, name, phone]);

  return {
    step, loading, error,
    values: { cpf, name, phone },
    summary,
    canSubmit: {
      1: onlyDigits(cpf).length === 11,
      2: name.trim().length > 0,
      3: onlyDigits(phone).length === 11,
    },
    actions: {
      onCpfChange, onNameChange, onPhoneChange,
      submitCpf, submitName, submitPhone,
      changeCpf, back, goTo,
      clearName: () => setName(''),
    },
  };
}
