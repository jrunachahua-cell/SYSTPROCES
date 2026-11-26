
import api from "./api";

// Enviar mensaje al asistente.
const enviarMensaje = async (mensaje) => {
    const { data } = await api.post("/asistente/chat", {
        mensaje,
    });

    return data;
};

// Reiniciar la conversación.
const reiniciarConversacion = async () => {
    const { data } = await api.delete("/asistente/chat");

    return data;
};

const AsistenteService = {
    enviarMensaje,
    reiniciarConversacion,
};

export default AsistenteService;
