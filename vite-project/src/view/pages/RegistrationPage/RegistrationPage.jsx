import { useRegistrationViewModel } from '../../../viewmodel/useRegistrationViewModel';
import StepCpf from '../../steps/StepCpf';
import StepName from '../../steps/StepName';
import StepPhone from '../../steps/StepPhone';
import StepConfirmed from '../../steps/StepConfirmed';
import styles from './RegistrationPage.module.css';

export default function RegistrationPage() {
  const vm = useRegistrationViewModel();

  // Tenta fechar a aba (aberta via QR Code); se o navegador bloquear, volta no histórico.
  const exit = () => {
    window.close();
    if (window.history.length > 1) window.history.back();
  };

  const steps = {
    1: <StepCpf vm={vm} onExit={exit} />,
    2: <StepName vm={vm} />,
    3: <StepPhone vm={vm} />,
    4: <StepConfirmed vm={vm} onExit={exit} />,
  };

  return (
    <main className={styles.page}>
      <div className={styles.shell} key={vm.step}>{steps[vm.step]}</div>
    </main>
  );
}
