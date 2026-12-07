import { useState } from 'react';
import { STATUS, SERVICOS, dataDeHoje, formatarData } from '../services/constantes';
import { StatusBadge } from './StatusBadge';

const filtrosIniciais = { data: '', status: '', servico: '' };
const classeCampo = 'mt-1 w-full min-w-0 rounded-sm border border-outline-variant bg-surface-container-lowest px-2 py-2 text-body-md';

export function HistoricoAtendimentos({ historico }) {
    const [filtros, setFiltros] = useState(filtrosIniciais);
    const atendimentosFiltrados = historico.filter((atendimento) =>
        (!filtros.data || atendimento.data === filtros.data) &&
        (!filtros.status || atendimento.status === filtros.status) &&
        (!filtros.servico || atendimento.servico === filtros.servico)
    );

    function alterarFiltro(evento) {
        const { name, value } = evento.target;
        setFiltros((atuais) => ({ ...atuais, [name]: value }));
    }

    const hoje = dataDeHoje();

    return (
        <section
            className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4 order-2 lg:order-1">
            <div className="flex items-center gap-2 mb-4">
                <span className="material-icons text-lg text-primary">schedule</span>
                <h2 className="text-title-md font-bold text-primary">Histórico de atendimentos</h2>
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-3">
                <label className="min-w-0 text-label-lg">Data
                    <input type="date" name="data" value={filtros.data} onChange={alterarFiltro} className={classeCampo} />
                </label>
                <label className="min-w-0 text-label-lg">Status
                    <select name="status" value={filtros.status} onChange={alterarFiltro} className={classeCampo}>
                        <option value="">Todos</option>
                        {Object.entries(STATUS).map(([valor, status]) => (
                            <option key={valor} value={valor}>{status.nome}</option>
                        ))}
                    </select>
                </label>
                <label className="min-w-0 text-label-lg">Tipo de serviço
                    <select name="servico" value={filtros.servico} onChange={alterarFiltro} className={classeCampo}>
                        <option value="">Todos</option>
                        {Object.entries(SERVICOS).map(([valor, servico]) => (
                            <option key={valor} value={valor}>{servico.nome}</option>
                        ))}
                    </select>
                </label>
                {(filtros.data || filtros.status || filtros.servico) && (
                    <button type="button" onClick={() => setFiltros(filtrosIniciais)}
                        className="w-fit text-label-lg font-semibold text-primary">Limpar filtros</button>
                )}
            </div>

            <div className="divide-y divide-outline-variant">
                {atendimentosFiltrados.map((atendimento) => {
                    const servico = SERVICOS[atendimento.servico];
                    return (
                        <article key={atendimento.id} className="py-4 flex items-center gap-4">
                            <div
                                className={`w-10 h-10 rounded-md ${servico.cor} flex items-center justify-center shrink-0`}>
                                <span className="material-icons text-xl">{servico.icone}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-body-md font-bold text-on-surface">{servico.nome}</h3>
                                <p className="text-body-md text-on-surface-variant">{atendimento.data === hoje ? 'Hoje' : formatarData(atendimento.data)} às {atendimento.horario}
                                        {atendimento.profissional && ` · ${atendimento.profissional}`}</p>
                            </div>
                            <StatusBadge status={atendimento.status} />
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
