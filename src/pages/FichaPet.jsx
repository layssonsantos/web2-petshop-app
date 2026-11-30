import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { StatusBadge } from '../components/StatusBadge';
import { buscarPet, listarAgendamentosDoPet } from '../services/api';
import { ESPECIES, SERVICOS, dataDeHoje, formatarData, formatarValor } from '../services/constantes';

export function FichaPet() {
    const { id } = useParams();
    const [ficha, setFicha] = useState(null);

    useEffect(() => {
        let ativa = true;
        Promise.all([buscarPet(id), listarAgendamentosDoPet(id)])
            .then(([pet, historico]) => {
                if (ativa) setFicha({ id, pet, historico });
            })
            .catch(() => {
                if (ativa) setFicha({ id, erro: true });
            });
        return () => { ativa = false; };
    }, [id]);

    const pet = ficha?.pet;
    const historico = ficha?.historico ?? [];
    const hoje = dataDeHoje();
    const totalGasto = historico
        .filter((atendimento) => atendimento.status === 'concluido')
        .reduce((total, atendimento) => total + atendimento.valor, 0);
    let mesCadastro = '';
    if (pet?.clienteDesde) {
        const [ano, mes] = pet.clienteDesde.split('-');
        const data = new Date(Number(ano), Number(mes) - 1, 1);
        const mesAbreviado = data.toLocaleString('pt-BR', { month: 'short' }).replace('.', '');
        mesCadastro = `${mesAbreviado}/${ano}`;
    }

    return (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <title>PetCare - Ficha do Pet</title>
            <div className="mb-6">
                <Link to="/"
                    className="w-fit text-label-lg font-semibold text-primary hover:text-primary flex items-center gap-2 mb-3 transition-colors">
                    <span className="material-icons text-base">arrow_back</span>
                    Voltar ao dashboard
                </Link>
            </div>

            {ficha?.id !== id ? (
                <p role="status">Carregando ficha do pet…</p>
            ) : ficha.erro ? (
                <p role="alert">Não foi possível carregar a ficha do pet.</p>
            ) : (
                <>
                    <section
                        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4 sm:p-5 mb-4 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
                                <span className="material-icons text-4xl">pets</span>
                            </div>
                            <div>
                                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                                    <h1 className="text-title-lg font-semibold text-on-surface">{pet.nome}</h1>
                                    <span
                                        className="w-fit inline-flex items-center px-2.5 py-0.5 rounded-sm text-label-sm font-bold bg-secondary-container text-on-secondary-container">
                                        {ESPECIES[pet.especie]}
                                    </span>
                                    <span
                                        className="w-fit inline-flex items-center px-2.5 py-0.5 rounded-sm text-label-sm font-bold bg-surface-container-highest text-on-surface-variant">
                                        Cliente desde {mesCadastro}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button type="button"
                                className="border border-outline-variant bg-surface-container-lowest hover:bg-surface text-primary px-5 py-2.5 rounded-full text-label-lg font-semibold transition-colors flex items-center justify-center gap-2">
                                <span className="material-icons text-lg">share</span>
                                Compartilhar
                            </button>
                            <Link to={`/agendamentos/novo?petId=${pet.id}`}
                                className="bg-primary hover:bg-primary/90 text-on-primary px-5 py-2.5 rounded-full text-label-lg font-semibold text-center shadow-sm transition-all duration-200 flex items-center justify-center gap-2">
                                <span className="material-icons text-lg">add</span>
                                Agendar
                            </Link>
                        </div>
                    </section>

                    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] gap-4">
                        <section
                            className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4 order-2 lg:order-1">
                            <div className="flex items-center gap-2 mb-4">
                                <span className="material-icons text-lg text-primary">schedule</span>
                                <h2 className="text-title-md font-bold text-primary">Histórico de atendimentos</h2>
                            </div>

                            <div className="divide-y divide-outline-variant">
                                {historico.map((atendimento) => {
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
                                                        {atendimento.servico === 'banho_tosa' ? ' · Equipe banho e tosa' : ' · Dra. Ana Silva'}</p>
                                            </div>
                                            <StatusBadge status={atendimento.status} />
                                        </article>
                                    );
                                })}
                            </div>
                        </section>

                        <aside className="flex flex-col gap-4 order-1 lg:order-2">
                            <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="material-icons text-lg text-primary">pets</span>
                                    <h2 className="text-title-md font-bold text-primary">Tutor</h2>
                                </div>
                                <div className="space-y-3 text-body-md">
                                    <div>
                                        <p className="text-body-lg font-bold text-on-surface">{pet.tutor}</p>
                                        <p className="text-on-surface flex items-center gap-1">
                                            <span className="material-icons text-base text-on-surface-variant">phone</span>
                                            {pet.telefone}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section className="bg-tertiary-container text-on-tertiary-container rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="material-icons text-lg">warning</span>
                                    <h2 className="text-title-md font-bold">Observações</h2>
                                </div>
                                <p className="text-body-md">
                                    {pet.observacoes}
                                </p>
                            </section>

                            <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="material-icons text-lg text-primary">attach_money</span>
                                    <h2 className="text-title-md font-bold text-primary">Resumo</h2>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <p className="text-headline-sm font-bold text-on-surface">{historico.length}</p>
                                        <p className="text-body-md text-on-surface-variant">Atendimentos</p>
                                    </div>
                                    <div>
                                        <p className="text-headline-sm font-bold text-on-surface">{formatarValor(totalGasto)}</p>
                                        <p className="text-body-md text-on-surface-variant">Total gasto</p>
                                    </div>
                                </div>
                            </section>
                        </aside>
                    </div>
                </>
            )}
        </main>
    );
}
