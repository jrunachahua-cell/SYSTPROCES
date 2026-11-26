
import padronPrivadoService from "../services/padronPrivadoService";
import usePadronComun from "./usePadronComun";

export default function usePadronPrivado() {
    const hook = usePadronComun(
        padronPrivadoService,
        "Padrón privado registrado correctamente.",
        "Padrón privado actualizado correctamente."
    );

    return {
        ...hook,
        rutas: []
    };
}
