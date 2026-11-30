// Componente que exibe um card com uma métrica (título, valor e ícone). A cor do ícone depende da prop cor.
export function MetricCard({ titulo, valor, icone, cor }) {
    return (
        <div className="bg-surface-container-lowest p-5 rounded-lg border border-outline-variant flex items-center gap-4">
            <div className={`w-12 h-12 rounded-md ${cor} flex items-center justify-center shrink-0`}>
                <span className="material-icons text-2xl">{icone}</span>
            </div>
            <div>
                <p className="text-body-md font-normal text-on-surface-variant">{titulo}</p>
                <p className="text-headline-sm font-bold text-on-surface">{valor}</p>
            </div>
        </div>
    );
}