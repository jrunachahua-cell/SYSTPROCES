
import padronTrabajadoresService
    from "../services/padronTrabajadoresService";

import usePadronComun from "./usePadronComun";

export default function usePadronTrabajadores() {
    return usePadronComun(
        padronTrabajadoresService,
        "Padrón de trabajadores registrado correctamente.",
        "Padrón de trabajadores actualizado correctamente."
    );
}
