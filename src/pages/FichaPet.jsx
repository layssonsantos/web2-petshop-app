import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { HistoricoAtendimentos } from '../components/HistoricoAtendimentos';
import { buscarPet, listarAgendamentosDoPet } from '../services/api';
import { ESPECIES, formatarValor } from '../services/constantes';

export function FichaPet() {
    const { id } = useParams();
    const [ficha, setFicha] = useState(null);

    const dialogo = useRef(null);
    const campoLink = useRef(null);
    const [mensagemCopia, setMensagemCopia] = useState('');
    const linkFicha = window.location.origin + window.location.pathname;

    function abrirCompartilhamento() {
        setMensagemCopia('');
        dialogo.current.showModal();
        campoLink.current.select();
    }

    async function copiarLink() {
        try {
            await navigator.clipboard.writeText(linkFicha);
            setMensagemCopia('Link copiado!');
        } catch {
            campoLink.current.focus();
            campoLink.current.select();
            setMensagemCopia('Copie o link selecionado pelo menu do navegador ou pelo teclado.');
        }
    }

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
                            <button type="button" onClick={abrirCompartilhamento}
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

                    <dialog ref={dialogo} aria-labelledby="titulo-compartilhar"
                        className="m-auto w-96 max-w-[90vw] rounded-lg border border-outline-variant bg-surface-container-lowest p-5 text-on-surface backdrop:bg-black/40">
                        <h2 id="titulo-compartilhar" className="mb-3 text-title-md font-bold">Compartilhar ficha de {pet.nome}</h2>
                        <label htmlFor="link-ficha" className="text-body-md">Link da ficha</label>
                        <input id="link-ficha" ref={campoLink} readOnly value={linkFicha}
                            className="mt-1 w-full rounded-sm border border-outline-variant p-2 text-body-md" />
                        <p role="status" className="text-body-md">{mensagemCopia}</p>
                        <div className="mt-4 flex justify-end gap-3">
                            <button type="button" onClick={() => dialogo.current.close()}
                                className="rounded-full border border-outline-variant px-4 py-2 text-primary">Fechar</button>
                            <button type="button" onClick={copiarLink}
                                className="rounded-full bg-primary px-4 py-2 text-on-primary">Copiar link</button>
                        </div>
                    </dialog>

                    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] gap-4">
                        <HistoricoAtendimentos historico={historico} />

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
