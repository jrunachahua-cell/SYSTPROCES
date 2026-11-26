
import React, { useState } from "react";

function BuscadorVehiculo({
    placa,
    cargando,
    onBuscar,
    onLimpiar
}) {
    const [valor, setValor] = useState(placa || "");

    const enviar = (e) => {
        e.preventDefault();
        onBuscar(valor);
    };

    const limpiar = () => {
        setValor("");
        onLimpiar();
    };

    return (
        <form className="buscador-vehiculo" onSubmit={enviar}>
            <div className="buscador-vehiculo__campo">
                <span className="buscador-vehiculo__icono">⌕</span>

                <input
                    type="text"
                    value={valor}
                    onChange={(e) => setValor(e.target.value.toUpperCase())}
                    placeholder="Ingrese la placa del vehículo. Ej. ABC-123"
                    maxLength={15}
                    autoComplete="off"
                />
            </div>

            <button
                type="submit"
                className="buscador-vehiculo__buscar"
                disabled={cargando}
            >
                {cargando ? "Buscando..." : "Buscar vehículo"}
            </button>

            <button
                type="button"
                className="buscador-vehiculo__limpiar"
                onClick={limpiar}
                disabled={cargando}
            >
                Limpiar
            </button>
        </form>
    );
}

export default BuscadorVehiculo;
