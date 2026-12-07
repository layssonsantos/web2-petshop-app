import { useEffect, useState } from 'react';
import { listarAgendamentosDoDia } from '../services/api';
import { SERVICOS, dataDeHoje } from '../services/constantes';

const temSuporte = 'Notification' in window;
const INTERVALO = 30 * 1000; 
const MINUTOS_ANTES = 30; 
const CHAVE_AVISADOS = 'petcare-avisados';

function minutosAte(horario) {
    const [hora, minuto] = horario.split(':').map(Number);
    const agora = new Date();
    const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
    return hora * 60 + minuto - minutosAgora;
}

function lerAvisados() {
    return JSON.parse(localStorage.getItem(CHAVE_AVISADOS) ?? '[]');
}

function marcarAvisado(id) {
    const avisados = lerAvisados();
    avisados.push(id);
    localStorage.setItem(CHAVE_AVISADOS, JSON.stringify(avisados));
}

function avisarSeEstiverPerto(agendamento) {
    if (agendamento.status !== 'agendado') return;

    const faltam = minutosAte(agendamento.horario);
    if (faltam < 0 || faltam > MINUTOS_ANTES) return;

    if (lerAvisados().includes(agendamento.id)) return;

    const servico = SERVICOS[agendamento.servico].nome;
    new Notification('PetCare', {
        body: `${agendamento.pet.nome}, ${servico} às ${agendamento.horario}`,
    });

    marcarAvisado(agendamento.id);
}

function avisarSeConcluiu(agendamento, statusAnterior) {
    const antes = statusAnterior[agendamento.id];

    if (antes === undefined) return;

    if (antes === 'concluido' || agendamento.status !== 'concluido') return;

    const servico = SERVICOS[agendamento.servico].nome;
    new Notification('Atendimento concluído', {
        body: `${agendamento.pet.nome} já pode ser entregue ao tutor (${servico})`,
        tag: `concluido-${agendamento.id}`,
    });
}

export function useNotificacoes() {
    const [permissao, setPermissao] = useState(temSuporte ? Notification.permission : 'indisponivel');

        useEffect(() => {
        if (permissao !== 'granted') return;

        const statusAnterior = {};
        async function verificar() {
            try {
                const agendamentos = await listarAgendamentosDoDia(dataDeHoje());

                for (const agendamento of agendamentos) {
                    avisarSeEstiverPerto(agendamento);
                    avisarSeConcluiu(agendamento, statusAnterior);
                    statusAnterior[agendamento.id] = agendamento.status;
                }
            } catch {
                // servidor desligado: tenta de novo na próxima volta
            }
        }

        verificar();
        const timer = setInterval(verificar, INTERVALO);

        return () => clearInterval(timer);
    }, [permissao]);

     async function ativar() {
        if (!temSuporte) return;

        const resposta = await Notification.requestPermission();
        setPermissao(resposta);
    }

    return { permissao, ativar };
}