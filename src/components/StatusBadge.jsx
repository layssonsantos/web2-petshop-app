import { STATUS } from '../services/constantes';

// Componente que exibe um badge com o status de um agendamento (Agendado, Em andamento, Concluído). A cor do badge depende do status. Se o status não for reconhecido, exibe o próprio status com uma cor neutra.
export function StatusBadge({ status }) {
    const info = STATUS[status] ?? {
        // caso não exista, prop alternativa
        nome: status,
        cor: 'bg-surface-container-highest text-on-surface',
    };

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-bold uppercase whitespace-nowrap ${info.cor}`}
        >
            {info.nome}
        </span>
    );
}