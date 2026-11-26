
import padronTuristicoService from "../services/padronTuristicoService";
import usePadronComun from "./usePadronComun";

// =========================================
// CATÁLOGOS ADICIONALES
// =========================================

async function cargarCatalogosTuristicos() {
    const resultado = await padronTuristicoService.listarRutas();

    const rutas = Array.isArray(resultado)
        ? resultado.filter(
            (ruta) => ruta.estado !== false && ruta.estado !== 0
        )
        : [];

    return { rutas };
}

export default function usePadronTuristico() {
    const hook = usePadronComun(
        padronTuristicoService,
        "Padrón turístico registrado correctamente.",
        "Padrón turístico actualizado correctamente.",
        cargarCatalogosTuristicos
    );

    return {
        ...hook,
        rutas: hook.rutas || []
    };
}
