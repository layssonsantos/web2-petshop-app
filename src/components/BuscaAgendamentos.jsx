import { useLocation, useNavigate, useSearchParams } from 'react-router';

export function BuscaAgendamentos() {
    const [searchParams, setSearchParams] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const busca = searchParams.get('busca') ?? '';

    // Atualiza o termo da busca na URL para o Dashboard poder filtrá-lo.
    function atualizarBusca(evento) {
        const parametros = new URLSearchParams(searchParams);
        const valor = evento.target.value;

        if (valor) {
            parametros.set('busca', valor);
        } else {
            parametros.delete('busca');
        }

        setSearchParams(parametros, { replace: true });
    }

    // Se a busca for enviada em outra tela, abre o Dashboard com o termo.
    function enviarBusca(evento) {
        evento.preventDefault();

        if (location.pathname !== '/') {
            const parametros = new URLSearchParams();
            if (busca.trim()) parametros.set('busca', busca.trim());

            navigate({
                pathname: '/',
                search: parametros.toString() ? `?${parametros.toString()}` : '',
            });
        }
    }

    return (
        <form onSubmit={enviarBusca} className="flex-1 max-w-md hidden sm:block">
            <div className="relative flex items-center">
                <span
                    className="absolute left-3 inset-y-0 flex items-center text-on-surface-variant"
                    aria-hidden="true"
                >
                    <span className="material-icons text-lg">search</span>
                </span>
                <input
                    type="search"
                    aria-label="Buscar pet, tutor ou serviço nos atendimentos da data selecionada"
                    placeholder="Buscar pet, tutor ou serviço..."
                    value={busca}
                    onChange={atualizarBusca}
                    className="w-full bg-surface text-body-md pl-9 pr-4 py-2 rounded-full border border-outline-variant text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
                <button type="submit" className="sr-only">
                    Buscar
                </button>
            </div>
        </form>
    );
}
