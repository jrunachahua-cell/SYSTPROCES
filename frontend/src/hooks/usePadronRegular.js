
import padronRegularService
    from "../services/padronRegularService";

import usePadronComun from "./usePadronComun";

export default function usePadronRegular() {
    return usePadronComun(
        padronRegularService,
        "Padrón regular registrado correctamente.",
        "Padrón regular actualizado correctamente."
    );
}
