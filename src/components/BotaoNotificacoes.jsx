import { useNotificacoes } from '../hooks/useNotificacoes';

export function BotaoNotificacoes() {
    const { permissao, ativar } = useNotificacoes();

    if (permissao === 'indisponivel') {
        return null;
    }

    if (permissao === 'granted') {
        return (
            <span className="material-icons text-primary" title="Avisos ativados">
                notifications_active
            </span>
        );
    }

    if (permissao === 'denied') {
        return (
            <span className="material-icons text-on-surface-variant" title="Avisos bloqueados no navegador">
                notifications_off
            </span>
        );
    }

    return (
        <button
            type="button"
            onClick={ativar}
            className="h-10 px-3 flex items-center gap-1 rounded-full border border-outline-variant text-label-lg font-semibold text-primary hover:bg-surface transition-colors"
        >
            <span className="material-icons">notifications_none</span>
            <span className="hidden sm:inline">Ativar avisos</span>
        </button>
    );
}