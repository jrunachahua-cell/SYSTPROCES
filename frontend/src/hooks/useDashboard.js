import { useEffect, useState } from "react";

import dashboardService from "../services/dashboardService";

function useDashboard() {

    const [

        estado,

        setEstado

    ] = useState({

        api: "Cargando...",

        sql_server: "Cargando...",

        jwt: "Cargando...",

        usuarios: 0,

        respuesta_ms: 0

    });


    const [

        loading,

        setLoading

    ] = useState(true);


    const cargarEstado = async () => {

        try {

            setLoading(true);

            const data = await dashboardService.obtenerEstadoSistema();

            setEstado(data);

        }

        catch (error) {

            console.error(
                "Error cargando dashboard:",
                error
            );

            setEstado({

                api: "No disponible",

                sql_server: "No disponible",

                jwt: "No disponible",

                usuarios: 0,

                respuesta_ms: 0

            });

        }

        finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        cargarEstado();

    }, []);


    return {

        estado,

        loading,

        cargarEstado

    };

}

export default useDashboard;