import { Link } from 'react-router';
import { PetAvatar } from './PetAvatar';
import { ESPECIES, SERVICOS, STATUS } from '../services/constantes';

export function AgendamentosTable({
    agendamentos,
    carregando,
    erro,
    termoBusca,
    statusEmAtualizacao,
    errosStatus,
    onStatusChange,
}) {
    return (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm overflow-hidden mb-8">
            <div className="overflow-x-auto w-full">
                <table className="w-full text-left min-w-150">
                    <thead className="bg-surface border-b border-outline-variant">
                        <tr>
                            <th className="px-5 py-3.5 text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                                Pet
                            </th>
                            <th className="px-5 py-3.5 text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                                Tutor
                            </th>
                            <th className="px-5 py-3.5 text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                                Serviço
                            </th>
                            <th className="px-5 py-3.5 text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                                Horário
                            </th>
                            <th className="px-5 py-3.5 text-label-sm font-bold text-on-surface-variant uppercase tracking-wider">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-outline-variant">
                        {carregando && (
                            <tr>
                                <td colSpan="5" className="px-5 py-8 text-center text-body-md text-on-surface-variant">
                                    Carregando atendimentos...
                                </td>
                            </tr>
                        )}

                        {!carregando && !erro && agendamentos.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-5 py-8 text-center text-body-md text-on-surface-variant">
                                    {termoBusca
                                        ? 'Nenhum atendimento corresponde à busca nesta data.'
                                        : 'Nenhum atendimento agendado para esta data.'}
                                </td>
                            </tr>
                        )}

                        {!carregando &&
                            !erro &&
                            agendamentos.map((agendamento) => {
                                const pet = agendamento.pet;
                                const servico = SERVICOS[agendamento.servico];

                                return (
                                    <tr key={agendamento.id} className="hover:bg-surface transition-colors">
                                        <td className="px-5 py-4 text-body-md font-bold text-on-surface">
                                            <div className="flex items-center gap-3">
                                                <PetAvatar nome={pet?.nome} />
                                                <span>
                                                    {pet ? (
                                                        <Link
                                                            to={`/pets/${pet.id}`}
                                                            className="hover:text-primary transition-colors"
                                                        >
                                                            {pet.nome}
                                                        </Link>
                                                    ) : (
                                                        'Pet não encontrado'
                                                    )}{' '}
                                                    {pet?.especie && (
                                                        <span className="text-label-sm font-normal text-on-surface-variant">
                                                            ({ESPECIES[pet.especie] ?? pet.especie})
                                                        </span>
                                                    )}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-body-md font-normal text-on-surface">
                                            {pet?.tutor ?? '-'}
                                        </td>
                                        <td className="px-5 py-4 text-body-md font-normal text-on-surface">
                                            {servico?.nome ?? agendamento.servico}
                                        </td>
                                        <td className="px-5 py-4 text-body-md font-semibold text-on-surface whitespace-nowrap">
                                            {agendamento.horario}
                                        </td>
                                        <td className="px-5 py-4">
                                            <select
                                                value={agendamento.status}
                                                aria-label={`Status do atendimento de ${pet?.nome ?? 'pet'}`}
                                                disabled={statusEmAtualizacao.includes(agendamento.id)}
                                                onChange={(evento) =>
                                                    onStatusChange(agendamento.id, evento.target.value)
                                                }
                                                className={`max-w-full px-3 py-1.5 rounded-full border border-transparent text-label-sm font-bold uppercase whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-wait cursor-pointer ${STATUS[agendamento.status]?.cor ?? 'bg-surface-container-highest text-on-surface'}`}
                                            >
                                                {Object.entries(STATUS).map(([valor, info]) => (
                                                    <option key={valor} value={valor}>
                                                        {info.nome}
                                                    </option>
                                                ))}
                                            </select>
                                            {errosStatus[agendamento.id] && (
                                                <p role="alert" className="mt-1 text-label-sm text-error">
                                                    {errosStatus[agendamento.id]}
                                                </p>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
