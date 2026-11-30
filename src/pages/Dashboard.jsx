import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AgendamentosTable } from '../components/AgendamentosTable';
import { MetricCard } from '../components/MetricCard';
import { atualizarStatus, listarAgendamentosDoDia } from '../services/api';
import {
    SERVICOS,
    dataDeHoje,
    formatarData,
    formatarValor,
} from '../services/constantes';

// Padroniza o texto para a busca ignorar maiúsculas, minúsculas e acentos.
function normalizarBusca(texto) {
    return String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

export function Dashboard() {
    const [searchParams] = useSearchParams();
    // Guarda a data exibida, o resultado da API e o estado de atualização dos status.
    const [dataSelecionada, setDataSelecionada] = useState(dataDeHoje);
    const [statusEmAtualizacao, setStatusEmAtualizacao] = useState([]);
    const [errosStatus, setErrosStatus] = useState({});
    const [resultado, setResultado] = useState({
        data: '',
        agendamentos: [],
        erro: '',
    });

    const carregando = resultado.data !== dataSelecionada;
    const agendamentos = carregando ? [] : resultado.agendamentos;
    const erro = carregando ? '' : resultado.erro;
    const termoBusca = normalizarBusca(searchParams.get('busca'));
    // A busca filtra a lista do dia por nome do pet, tutor ou serviço.
    const agendamentosFiltrados = termoBusca
        ? agendamentos.filter((agendamento) => {
            const campos = [
                agendamento.pet?.nome,
                agendamento.pet?.tutor,
                SERVICOS[agendamento.servico]?.nome,
            ];

            return campos.some((campo) => normalizarBusca(campo).includes(termoBusca));
        })
        : agendamentos;

    // Busca novamente quando a data selecionada muda.
    useEffect(() => {
        let cancelado = false;

        listarAgendamentosDoDia(dataSelecionada)
            .then((dados) => {
                if (!cancelado) {
                    setResultado({ data: dataSelecionada, agendamentos: dados, erro: '' });
                }
            })
            .catch(() => {
                if (!cancelado) {
                    setResultado({
                        data: dataSelecionada,
                        agendamentos: [],
                        erro: 'Não foi possível carregar os atendimentos desta data.',
                    });
                }
            });

        return () => {
            cancelado = true;
        };
    }, [dataSelecionada]);

    // Troca o dia e limpa mensagens de erro de status anteriores.
    function escolherData(data) {
        if (!data) return;
        setDataSelecionada(data);
        setErrosStatus({});
    }

    // Salva o novo status na API e atualiza a linha após o sucesso.
    async function alterarStatus(id, novoStatus) {
        setStatusEmAtualizacao((atual) => [...atual, id]);
        setErrosStatus((atual) => ({ ...atual, [id]: '' }));

        try {
            await atualizarStatus(id, novoStatus);
            setResultado((atual) => {
                if (atual.data !== dataSelecionada) return atual;

                return {
                    ...atual,
                    agendamentos: atual.agendamentos.map((agendamento) =>
                        agendamento.id === id ? { ...agendamento, status: novoStatus } : agendamento,
                    ),
                };
            });
        } catch {
            setErrosStatus((atual) => ({
                ...atual,
                [id]: 'Não foi possível atualizar o status. Tente novamente.',
            }));
        } finally {
            setStatusEmAtualizacao((atual) => atual.filter((idAtual) => idAtual !== id));
        }
    }

    // Calcula os cards com todos os atendimentos do dia, sem aplicar o filtro de busca.
    const contarServicos = (servico) =>
        agendamentos.filter((agendamento) => agendamento.servico === servico).length;

    const receitaEstimada = agendamentos.reduce(
        (total, agendamento) => total + Number(agendamento.valor ?? 0),
        0,
    );

    return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Título, seletor de data e atalho para criar um agendamento. */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-headline-sm font-bold text-on-surface">
                        Atendimentos de {formatarData(dataSelecionada)}
                    </h1>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                        <label htmlFor="data-atendimentos" className="text-body-md text-on-surface-variant">
                            Data:
                        </label>
                        <input
                            id="data-atendimentos"
                            type="date"
                            value={dataSelecionada}
                            onChange={(evento) => escolherData(evento.target.value)}
                            className="h-10 px-3 bg-surface-container-lowest text-body-md text-on-surface rounded-sm border border-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                        {dataSelecionada !== dataDeHoje() && (
                            <button
                                type="button"
                                onClick={() => escolherData(dataDeHoje())}
                                className="text-label-lg font-semibold text-primary hover:opacity-80 transition-opacity"
                            >
                                Hoje
                            </button>
                        )}
                    </div>
                </div>

                <Link
                    to="/agendamentos/novo"
                    className="fixed bottom-6 right-6 sm:static z-50 bg-primary hover:bg-primary/90 text-on-primary px-4 py-4 sm:px-5 sm:py-2.5 rounded-2xl sm:rounded-full text-label-lg font-semibold shadow-lg sm:shadow-sm transition-all duration-200 flex items-center justify-center gap-2"
                >
                    <span className="text-2xl sm:text-xl font-bold leading-none">+</span>
                    <span className="hidden sm:inline">Novo Agendamento</span>
                </Link>
            </div>

            {/* Exibe falhas ao carregar os atendimentos. */}
            {erro && (
                <div className="mb-6 p-4 rounded-lg border border-error/30 bg-error-container text-on-error-container">
                    {erro}
                </div>
            )}

            {/* Resumo de serviços e receita da data selecionada. */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <MetricCard
                    titulo="Banhos no dia"
                    valor={contarServicos('banho_tosa')}
                    icone="water_drop"
                    cor={SERVICOS.banho_tosa.cor}
                />
                <MetricCard
                    titulo="Consultas no dia"
                    valor={contarServicos('consulta')}
                    icone="favorite"
                    cor={SERVICOS.consulta.cor}
                />
                <MetricCard
                    titulo="Vacinações no dia"
                    valor={contarServicos('vacinacao')}
                    icone="verified_user"
                    cor={SERVICOS.vacinacao.cor}
                />
                <MetricCard
                    titulo="Receita estimada"
                    valor={formatarValor(receitaEstimada)}
                    icone="attach_money"
                    cor="bg-surface-container-highest text-on-surface"
                />
            </div>

            {/* Tabela recebe os dados filtrados e a ação para alterar status. */}
            <AgendamentosTable
                agendamentos={agendamentosFiltrados}
                carregando={carregando}
                erro={erro}
                termoBusca={termoBusca}
                statusEmAtualizacao={statusEmAtualizacao}
                errosStatus={errosStatus}
                onStatusChange={alterarStatus}
            />
        </main>
    );
}
