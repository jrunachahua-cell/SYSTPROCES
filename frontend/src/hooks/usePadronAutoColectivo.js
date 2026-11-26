
import padronAutoColectivoService
    from "../services/padronAutoColectivoService";

import usePadronComun from "./usePadronComun";

export default function usePadronAutoColectivo() {
    return usePadronComun(
        padronAutoColectivoService,
        "Padrón de auto colectivo registrado correctamente.",
        "Padrón de auto colectivo actualizado correctamente."
    );
}
