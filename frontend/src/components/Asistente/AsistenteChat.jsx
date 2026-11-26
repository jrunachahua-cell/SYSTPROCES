
import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    FaRobot,
    FaPaperPlane,
    FaTimes,
    FaRedoAlt,
} from "react-icons/fa";

import AsistenteService from "../../services/asistenteService";
import MensajeChat from "./MensajeChat";

function AsistenteChat({ onClose }) {
    const [mensajes, setMensajes] = useState([
        {
            rol: "asistente",
            contenido: "¡Hola! Soy tu asistente de SystProces. ¿En qué puedo ayudarte?",
        },
    ]);

    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    const mensajesRef = useRef(null);
    const inputRef = useRef(null);

    // Mantener visible el último mensaje.
    useEffect(() => {
        if (mensajesRef.current) {
            mensajesRef.current.scrollTop =
                mensajesRef.current.scrollHeight;
        }
    }, [mensajes, cargando]);

    // Enviar mensaje al backend.
    const enviarMensaje = async (e) => {
        e?.preventDefault();

        const texto = mensaje.trim();

        if (!texto || cargando) return;

        setMensajes((prev) => [
            ...prev,
            {
                rol: "usuario",
                contenido: texto,
            },
        ]);

        setMensaje("");
        setCargando(true);

        try {
            const respuesta =
                await AsistenteService.enviarMensaje(texto);

            setMensajes((prev) => [
                ...prev,
                {
                    rol: "asistente",
                    contenido:
                        respuesta?.respuesta ||
                        "No pude generar una respuesta.",
                },
            ]);
        } catch (error) {
            console.error(
                "Error al comunicarse con el asistente:",
                error
            );

            const mensajeError =
                error.response?.status === 403
                    ? "No tienes autorización para realizar esta consulta."
                    : error.response?.data?.detail ||
                    "No pude comunicarme con el asistente. Inténtalo nuevamente.";

            setMensajes((prev) => [
                ...prev,
                {
                    rol: "asistente",
                    contenido: mensajeError,
                },
            ]);
        } finally {
            setCargando(false);
            inputRef.current?.focus();
        }
    };

    // Reiniciar conversación en el backend.
    const nuevaConversacion = async () => {
        if (cargando) return;

        try {
            await AsistenteService.reiniciarConversacion();

            setMensajes([
                {
                    rol: "asistente",
                    contenido: "¡Hola nuevamente! ¿En qué puedo ayudarte?",
                },
            ]);

            setMensaje("");
            inputRef.current?.focus();
        } catch (error) {
            console.error(
                "Error al reiniciar la conversación:",
                error
            );
        }
    };

    const manejarTecla = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            enviarMensaje(e);
        }
    };

    return (
        <div className="assistant-chat">

            {/* ENCABEZADO */}
            <div className="assistant-chat-header">

                <div className="assistant-header-info">

                    <div className="assistant-header-avatar">
                        <FaRobot />
                    </div>

                    <div>
                        <strong>Asistente IA</strong>
                        <span>Asistente de SystProces</span>
                    </div>

                </div>

                <div className="assistant-header-actions">

                    <button
                        type="button"
                        title="Nueva conversación"
                        onClick={nuevaConversacion}
                        disabled={cargando}
                    >
                        <FaRedoAlt />
                    </button>

                    <button
                        type="button"
                        title="Cerrar"
                        onClick={onClose}
                    >
                        <FaTimes />
                    </button>

                </div>

            </div>

            {/* MENSAJES */}
            <div
                className="assistant-chat-messages"
                ref={mensajesRef}
            >

                {mensajes.map((item, index) => (
                    <MensajeChat
                        key={index}
                        mensaje={item}
                    />
                ))}

                {cargando && (
                    <div className="assistant-typing">
                        <FaRobot />
                        <span>Estoy buscando la información...</span>
                    </div>
                )}

            </div>

            {/* CAMPO DE TEXTO */}
            <form
                className="assistant-chat-input"
                onSubmit={enviarMensaje}
            >

                <textarea
                    ref={inputRef}
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    onKeyDown={manejarTecla}
                    placeholder="Escribe tu mensaje..."
                    rows={1}
                    disabled={cargando}
                />

                <button
                    type="submit"
                    disabled={!mensaje.trim() || cargando}
                    title="Enviar mensaje"
                >
                    <FaPaperPlane />
                </button>

            </form>

            <div className="assistant-chat-footer">
                Las respuestas se basan en la información disponible en SystProces.
            </div>

        </div>
    );
}

export default AsistenteChat;
