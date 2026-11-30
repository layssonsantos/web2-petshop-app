export function PetAvatar({ nome }) {
    const iniciais = nome ? nome.slice(0, 2).toUpperCase() : '??'; // slice(0,2) pega os dois primeiros caracteres do nome e toUpperCase() transforma em maiúsculas. Se não houver nome, retorna '??'. Thor --> TH

    return (
        <div className="w-9 h-9 rounded-full bg-surface-container-highest text-on-surface-variant text-label-sm font-bold flex items-center justify-center shrink-0">
            {iniciais}
        </div>
    );
}