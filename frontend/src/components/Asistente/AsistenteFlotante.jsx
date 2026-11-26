
import React from "react";
import AsistenteChat from "./AsistenteChat";
import "./Asistente.css";

function AsistenteFlotante({ abierto, onClose }) {
    if (!abierto) return null;

    return (
        <div className="assistant-floating-panel">
            <AsistenteChat onClose={onClose} />
        </div>
    );
}

export default AsistenteFlotante;
