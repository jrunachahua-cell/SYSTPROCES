import React from "react";
import { FaRobot, FaUser } from "react-icons/fa";

function MensajeChat({ mensaje }) {
    const esUsuario = mensaje.rol === "usuario";

    return (
        <div
            className={`chat-message ${esUsuario ? "user-message" : "assistant-message"
                }`}
        >
            {!esUsuario && (
                <div className="chat-message-avatar">
                    <FaRobot />
                </div>
            )}

            <div className="chat-message-content">
                <div className="chat-message-author">
                    {esUsuario ? "Tú" : "Asistente IA"}
                </div>

                <div className="chat-message-text">
                    {mensaje.contenido}
                </div>
            </div>

            {esUsuario && (
                <div className="chat-message-avatar user-avatar">
                    <FaUser />
                </div>
            )}
        </div>
    );
}

export default MensajeChat;
