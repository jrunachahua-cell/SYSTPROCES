"""
=========================================================
Repository de Baja de Nómina de Conductores

Responsabilidad:
- Acceder a SQL Server.
- Ejecutar consultas SQL.
- No contiene lógica de negocio.
=========================================================
"""

from sqlalchemy import text
from datetime import datetime
from app.database.connection import engine


class BajaNominaRepository:

    # =====================================================
    # CREAR
    # =====================================================

    @staticmethod
    def crear(
        id_usuario: int,
        datos: dict
    ):

        with engine.begin() as conn:

            sql = text("""
                INSERT INTO dbo.BajaNomina
                (
                    IdUsuario,
                    Expediente,
                    Nombres,
                    DNI,
                    CorreoDestinatario,
                    Proveido,
                    FechaProveido,
                    IdEmpresa
                )

                OUTPUT INSERTED.IdBajaNomina

                VALUES
                (
                    :id_usuario,
                    :expediente,
                    :nombres,
                    :dni,
                    :correo_destinatario,
                    :proveido,
                    :fecha_proveido,
                    :id_empresa
                )
            """)

            resultado = conn.execute(
                sql,
                {
                    "id_usuario": id_usuario,
                    "expediente": datos["expediente"],
                    "nombres": datos["nombres"],
                    "dni": datos["dni"],
                    "correo_destinatario": (
                        datos["correo_destinatario"]
                    ),
                    "proveido": datos["proveido"],
                    "fecha_proveido": (
                        datos["fecha_proveido"]
                    ),
                    "id_empresa": datos["id_empresa"]
                }
            )

            return resultado.scalar_one()

    # =====================================================
    # ACTUALIZAR
    # =====================================================

    @staticmethod
    def actualizar(
        id_baja_nomina,
        datos
    ):

        campos = []

        parametros = {
            "id_baja_nomina": id_baja_nomina
        }

        # -------------------------------------------------
        # NÚMERO DE RECEPCIÓN
        #
        # IMPORTANTE:
        # No se utiliza este método para completar.
        # La finalización se realiza mediante completar().
        # -------------------------------------------------

        if datos.get("numero_recepcion") is not None:

            campos.append(
                "NumeroRecepcion = :numero_recepcion"
            )

            parametros["numero_recepcion"] = (
                datos["numero_recepcion"]
            )

        # -------------------------------------------------
        # DNI
        # -------------------------------------------------

        if datos.get("dni") is not None:

            campos.append(
                "DNI = :dni"
            )

            parametros["dni"] = datos["dni"]

        # -------------------------------------------------
        # NOMBRES
        # -------------------------------------------------

        if datos.get("nombres") is not None:

            campos.append(
                "Nombres = :nombres"
            )

            parametros["nombres"] = datos["nombres"]

        # -------------------------------------------------
        # CORREO DESTINATARIO
        # -------------------------------------------------

        if datos.get("correo_destinatario") is not None:

            campos.append(
                "CorreoDestinatario = :correo_destinatario"
            )

            parametros["correo_destinatario"] = (
                datos["correo_destinatario"]
            )

        # -------------------------------------------------
        # PROVEÍDO
        # -------------------------------------------------

        if datos.get("proveido") is not None:

            campos.append(
                "Proveido = :proveido"
            )

            parametros["proveido"] = datos["proveido"]

        # -------------------------------------------------
        # FECHA DE PROVEÍDO
        # -------------------------------------------------

        if datos.get("fecha_proveido") is not None:

            campos.append(
                "FechaProveido = :fecha_proveido"
            )

            parametros["fecha_proveido"] = (
                datos["fecha_proveido"]
            )

        # -------------------------------------------------
        # EMPRESA
        # -------------------------------------------------

        if datos.get("id_empresa") is not None:

            campos.append(
                "IdEmpresa = :id_empresa"
            )

            parametros["id_empresa"] = (
                datos["id_empresa"]
            )

        # -------------------------------------------------
        # FECHA DE ACTUALIZACIÓN
        # -------------------------------------------------

        campos.append(
            "FechaActualizacion = GETDATE()"
        )

        # -------------------------------------------------
        # NO HAY CAMPOS
        # -------------------------------------------------

        if len(campos) == 1:

            return False

        # -------------------------------------------------
        # UPDATE
        # -------------------------------------------------

        sql = text(f"""
            UPDATE dbo.BajaNomina

            SET
                {", ".join(campos)}

            WHERE
                IdBajaNomina = :id_baja_nomina
        """)

        with engine.begin() as conn:

            resultado = conn.execute(
                sql,
                parametros
            )

            return resultado.rowcount > 0

    # =====================================================
    # OBTENER POR ID
    # =====================================================

    @staticmethod
    def obtener_por_id(
        id_baja_nomina: int
    ):

        with engine.connect() as conn:

            sql = text("""
                SELECT

                    BN.IdBajaNomina AS id_baja_nomina,
                    BN.IdUsuario AS id_usuario,

                    CONCAT(
                        U.Nombres,
                        ' ',
                        U.Apellidos
                    ) AS usuario_nombre,

                    BN.NumeroRecepcion AS numero_recepcion,
                    BN.Expediente AS expediente,
                    BN.Nombres AS nombres,
                    BN.DNI AS dni,
                    BN.CorreoDestinatario AS correo_destinatario,
                    BN.Proveido AS proveido,
                    BN.FechaProveido AS fecha_proveido,

                    BN.IdEmpresa AS id_empresa,

                    E.RUC AS empresa_ruc,
                    E.RazonSocial AS empresa_razon_social,
                    E.NombreComercial AS empresa_nombre_comercial,

                    BN.IdObservado AS id_observado,

                    O.NombreObservado AS nombre_observado,
                    O.Mensaje AS observacion,

                    BN.EstadoOperativo AS estado_operativo,
                    BN.Respuesta AS respuesta,
                    BN.Detalles AS detalles,

                    BN.Estado AS estado,
                    BN.FechaCreacion AS fecha_creacion,
                    BN.FechaActualizacion AS fecha_actualizacion

                FROM dbo.BajaNomina BN

                LEFT JOIN dbo.Empresa E
                    ON BN.IdEmpresa = E.IdEmpresa

                LEFT JOIN dbo.Usuario U
                    ON BN.IdUsuario = U.IdUsuario

                LEFT JOIN dbo.Observado O
                    ON BN.IdObservado = O.IdObservado

                WHERE
                    BN.IdBajaNomina = :id_baja_nomina
            """)

            resultado = conn.execute(
                sql,
                {
                    "id_baja_nomina": id_baja_nomina
                }
            )

            return resultado.mappings().first()

    # =====================================================
    # OBTENER POR EXPEDIENTE
    # =====================================================

    @staticmethod
    def obtener_por_expediente(
        expediente: str
    ):

        with engine.connect() as conn:

            sql = text("""
                SELECT

                    BN.IdBajaNomina AS id_baja_nomina,
                    BN.IdUsuario AS id_usuario,

                    CONCAT(
                        U.Nombres,
                        ' ',
                        U.Apellidos
                    ) AS usuario_nombre,

                    BN.NumeroRecepcion AS numero_recepcion,
                    BN.Expediente AS expediente,
                    BN.Nombres AS nombres,
                    BN.DNI AS dni,
                    BN.CorreoDestinatario AS correo_destinatario,
                    BN.Proveido AS proveido,
                    BN.FechaProveido AS fecha_proveido,

                    BN.IdEmpresa AS id_empresa,

                    E.RUC AS empresa_ruc,
                    E.RazonSocial AS empresa_razon_social,
                    E.NombreComercial AS empresa_nombre_comercial,

                    BN.IdObservado AS id_observado,

                    O.NombreObservado AS nombre_observado,
                    O.Mensaje AS observacion,

                    BN.EstadoOperativo AS estado_operativo,
                    BN.Respuesta AS respuesta,
                    BN.Detalles AS detalles,

                    BN.Estado AS estado,
                    BN.FechaCreacion AS fecha_creacion,
                    BN.FechaActualizacion AS fecha_actualizacion

                FROM dbo.BajaNomina BN

                LEFT JOIN dbo.Empresa E
                    ON BN.IdEmpresa = E.IdEmpresa

                LEFT JOIN dbo.Usuario U
                    ON BN.IdUsuario = U.IdUsuario

                LEFT JOIN dbo.Observado O
                    ON BN.IdObservado = O.IdObservado

                WHERE
                    BN.Expediente = :expediente
            """)

            resultado = conn.execute(
                sql,
                {
                    "expediente": expediente
                }
            )

            return resultado.mappings().first()

    # =====================================================
    # OBTENER POR PROVEÍDO
    # =====================================================

    @staticmethod
    def obtener_por_proveido(proveido: str):
        with engine.connect() as conn:
            sql = text("""
                SELECT IdBajaNomina AS id_baja_nomina
                FROM dbo.BajaNomina
                WHERE UPPER(LTRIM(RTRIM(Proveido))) = :proveido
            """)

            resultado = conn.execute(
                sql,
                {"proveido": proveido.strip().upper()}
            )

            return resultado.mappings().first()

    # =====================================================
    # OBTENER POR NÚMERO DE RECEPCIÓN
    # =====================================================

    @staticmethod
    def obtener_por_numero_recepcion(numero_recepcion: str):
        with engine.connect() as conn:
            sql = text("""
                SELECT IdBajaNomina AS id_baja_nomina
                FROM dbo.BajaNomina
                WHERE NumeroRecepcion IS NOT NULL
                  AND UPPER(LTRIM(RTRIM(NumeroRecepcion))) = :numero_recepcion
            """)

            resultado = conn.execute(
                sql,
                {
                    "numero_recepcion":
                        numero_recepcion.strip().upper()
                }
            )

            return resultado.mappings().first()

    # =====================================================
    # OBTENER TODOS
    # =====================================================
    @staticmethod
    def obtener_todas(anio: int | None = None):

        fecha_inicio = (
            datetime(anio, 1, 1)
            if anio is not None
            else None
        )

        fecha_fin = (
            datetime(anio + 1, 1, 1)
            if anio is not None
            else None
        )

        sql = text("""
            SELECT

                BN.IdBajaNomina AS id_baja_nomina,
                BN.IdUsuario AS id_usuario,

                CONCAT(
                    U.Nombres,
                    ' ',
                    U.Apellidos
                ) AS usuario_nombre,

                BN.NumeroRecepcion AS numero_recepcion,
                BN.Expediente AS expediente,
                BN.Nombres AS nombres,
                BN.DNI AS dni,
                BN.CorreoDestinatario AS correo_destinatario,
                BN.Proveido AS proveido,
                BN.FechaProveido AS fecha_proveido,

                BN.IdEmpresa AS id_empresa,

                E.RUC AS empresa_ruc,
                E.RazonSocial AS empresa_razon_social,
                E.NombreComercial AS empresa_nombre_comercial,

                BN.IdObservado AS id_observado,

                O.NombreObservado AS nombre_observado,
                O.Mensaje AS observacion,

                BN.EstadoOperativo AS estado_operativo,
                BN.Respuesta AS respuesta,
                BN.Detalles AS detalles,

                BN.Estado AS estado,
                BN.FechaCreacion AS fecha_creacion,
                BN.FechaActualizacion AS fecha_actualizacion

            FROM dbo.BajaNomina BN

            LEFT JOIN dbo.Empresa E
                ON BN.IdEmpresa = E.IdEmpresa

            LEFT JOIN dbo.Usuario U
                ON BN.IdUsuario = U.IdUsuario

            LEFT JOIN dbo.Observado O
                ON BN.IdObservado = O.IdObservado

            WHERE
                (
                    :fecha_inicio IS NULL
                    OR (
                        BN.FechaCreacion >= :fecha_inicio
                        AND BN.FechaCreacion < :fecha_fin
                    )
                )

            ORDER BY
                BN.FechaCreacion DESC
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {
                    "fecha_inicio": fecha_inicio,
                    "fecha_fin": fecha_fin
                }
            )

            return resultado.mappings().all()
    # =====================================================
    # OBTENER POR USUARIO
    # =====================================================

    @staticmethod
    def obtener_por_usuario(
        id_usuario: int
    ):

        with engine.connect() as conn:

            sql = text("""
                SELECT

                    BN.IdBajaNomina AS id_baja_nomina,
                    BN.IdUsuario AS id_usuario,

                    CONCAT(
                        U.Nombres,
                        ' ',
                        U.Apellidos
                    ) AS usuario_nombre,

                    BN.NumeroRecepcion AS numero_recepcion,
                    BN.Expediente AS expediente,
                    BN.Nombres AS nombres,
                    BN.DNI AS dni,
                    BN.CorreoDestinatario AS correo_destinatario,
                    BN.Proveido AS proveido,
                    BN.FechaProveido AS fecha_proveido,

                    BN.IdEmpresa AS id_empresa,

                    E.RUC AS empresa_ruc,
                    E.RazonSocial AS empresa_razon_social,
                    E.NombreComercial AS empresa_nombre_comercial,

                    BN.IdObservado AS id_observado,

                    O.NombreObservado AS nombre_observado,
                    O.Mensaje AS observacion,

                    BN.EstadoOperativo AS estado_operativo,
                    BN.Respuesta AS respuesta,
                    BN.Detalles AS detalles,

                    BN.Estado AS estado,
                    BN.FechaCreacion AS fecha_creacion,
                    BN.FechaActualizacion AS fecha_actualizacion

                FROM dbo.BajaNomina BN

                LEFT JOIN dbo.Empresa E
                    ON BN.IdEmpresa = E.IdEmpresa

                LEFT JOIN dbo.Usuario U
                    ON BN.IdUsuario = U.IdUsuario

                LEFT JOIN dbo.Observado O
                    ON BN.IdObservado = O.IdObservado

                WHERE
                    BN.IdUsuario = :id_usuario

                ORDER BY
                    BN.FechaCreacion DESC
            """)

            resultado = conn.execute(
                sql,
                {
                    "id_usuario": id_usuario
                }
            )

            return resultado.mappings().all()

    # =====================================================
    # OBSERVACIONES ACTIVAS
    # =====================================================

    @staticmethod
    def obtener_observados():

        with engine.connect() as conn:

            sql = text("""
                SELECT

                    O.IdObservado AS id_observado,
                    O.NombreObservado AS nombre_observado,
                    O.Mensaje AS mensaje,
                    O.EstadoOperativo AS estado_operativo,
                    O.Estado AS estado,
                    O.FechaRegistro AS fecha_registro

                FROM dbo.Observado O

                WHERE
                    O.Estado = 1

                ORDER BY
                    O.IdObservado
            """)

            resultado = conn.execute(sql)

            return resultado.mappings().all()

    # =====================================================
    # OBSERVACIÓN POR ID
    # =====================================================

    @staticmethod
    def obtener_observado_por_id(
        id_observado: int
    ):

        with engine.connect() as conn:

            sql = text("""
                SELECT

                    O.IdObservado AS id_observado,
                    O.NombreObservado AS nombre_observado,
                    O.Mensaje AS mensaje,
                    O.EstadoOperativo AS estado_operativo,
                    O.Estado AS estado,
                    O.FechaRegistro AS fecha_registro,

                    PD.IdPlantillaDetalle
                        AS id_plantilla_detalle,

                    PD.NombrePlantilla
                        AS nombre_plantilla,

                    PD.Plantilla
                        AS plantilla

                FROM dbo.Observado O

                LEFT JOIN dbo.PlantillaDetalle PD
                    ON PD.IdObservado = O.IdObservado
                    AND PD.Estado = 1

                WHERE
                    O.IdObservado = :id_observado
                    AND O.Estado = 1
            """)

            resultado = conn.execute(
                sql,
                {
                    "id_observado": id_observado
                }
            )

            return resultado.mappings().first()
    # =====================================================
    # RESTAURAR FECHA DE ACTUALIZACIÓN IMPORTADA
    # =====================================================

    @staticmethod
    def establecer_fecha_actualizacion_importada(
        id_baja_nomina: int,
        fecha_actualizacion
    ):

        sql = text("""
            UPDATE dbo.BajaNomina
            SET FechaActualizacion = :fecha_actualizacion
            WHERE IdBajaNomina = :id_baja_nomina
        """)

        with engine.begin() as conn:

            resultado = conn.execute(
                sql,
                {
                    "id_baja_nomina": id_baja_nomina,
                    "fecha_actualizacion": fecha_actualizacion
                }
            )

            return resultado.rowcount > 0
    # =====================================================
    # PROCESAR BAJA
    # =====================================================

    @staticmethod
    def procesar(
        id_baja_nomina: int,
        id_observado: int,
        estado_operativo: str,
        respuesta: str,
        detalles: str
    ):

        with engine.begin() as conn:

            sql_baja = text("""
                UPDATE dbo.BajaNomina

                SET
                    IdObservado = :id_observado,
                    EstadoOperativo = :estado_operativo,
                    Respuesta = :respuesta,
                    Detalles = :detalles,
                    FechaActualizacion = GETDATE()

                WHERE
                    IdBajaNomina = :id_baja_nomina
                    AND Estado = 'EN PROCESO'
                    AND IdObservado IS NULL
            """)

            resultado = conn.execute(
                sql_baja,
                {
                    "id_baja_nomina": id_baja_nomina,
                    "id_observado": id_observado,
                    "estado_operativo": estado_operativo,
                    "respuesta": respuesta,
                    "detalles": detalles
                }
            )

            return resultado.rowcount > 0

    # =====================================================
    # COMPLETAR
    # =====================================================

    @staticmethod
    def completar(
        id_baja_nomina: int,
        numero_recepcion: str
    ):

        with engine.begin() as conn:

            sql = text("""
                UPDATE dbo.BajaNomina

                SET
                    NumeroRecepcion = :numero_recepcion,
                    Estado = 'COMPLETADO',
                    FechaActualizacion = GETDATE()

                WHERE
                    IdBajaNomina = :id_baja_nomina
                    AND Estado = 'EN PROCESO'
                    AND NumeroRecepcion IS NULL
                    AND IdObservado IS NOT NULL
            """)

            resultado = conn.execute(
                sql,
                {
                    "id_baja_nomina": id_baja_nomina,
                    "numero_recepcion": numero_recepcion
                }
            )

            return resultado.rowcount > 0

    # =====================================================
    # OBTENER EMPRESA POR RUC **
    # =====================================================
    @staticmethod
    def obtener_observado_por_nombre(nombre: str):

        sql = text("""
            SELECT TOP 2

                O.IdObservado AS id_observado,
                O.NombreObservado AS nombre_observado,
                O.Mensaje AS mensaje,
                O.EstadoOperativo AS estado_operativo,
                O.Estado AS estado,

                PD.IdPlantillaDetalle AS id_plantilla_detalle,
                PD.NombrePlantilla AS nombre_plantilla,
                PD.Plantilla AS plantilla

            FROM dbo.Observado O

            LEFT JOIN dbo.PlantillaDetalle PD
                ON PD.IdObservado = O.IdObservado
                AND PD.Estado = 1

            WHERE
                UPPER(LTRIM(RTRIM(O.NombreObservado)))
                    = :nombre
                AND O.Estado = 1

            ORDER BY PD.IdPlantillaDetalle
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {"nombre": nombre.strip().upper()}
            )

            return [
                dict(fila)
                for fila in resultado.mappings().all()
            ]

    @staticmethod
    def obtener_usuario_por_nombre(usuario: str):

        sql = text("""
            SELECT
                IdUsuario AS id_usuario,
                Usuario AS usuario,
                Nombres AS nombres,
                Apellidos AS apellidos

            FROM dbo.Usuario

            WHERE
                UPPER(LTRIM(RTRIM(Usuario))) = :usuario
                AND Estado = 1
                AND Eliminado = 0
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {"usuario": usuario.strip().upper()}
            )

            fila = resultado.mappings().first()

            return dict(fila) if fila else None

    @staticmethod
    def obtener_empresa_por_ruc(ruc: str):

        sql = text("""
            SELECT
                IdEmpresa AS id_empresa,
                RUC AS ruc,
                RazonSocial AS razon_social,
                NombreComercial AS nombre_comercial

            FROM dbo.Empresa

            WHERE LTRIM(RTRIM(RUC)) = :ruc
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {"ruc": ruc}
            )

            fila = resultado.mappings().first()

            return dict(fila) if fila else None

    # =====================================================
    # OBTENER EMPRESA POR NOMBRE
    # =====================================================

    @staticmethod
    def obtener_empresa_por_nombre(nombre: str):

        sql = text("""
            SELECT TOP 2

                IdEmpresa AS id_empresa,
                RUC AS ruc,
                RazonSocial AS razon_social,
                NombreComercial AS nombre_comercial

            FROM dbo.Empresa

            WHERE
                LTRIM(RTRIM(RazonSocial))
                    COLLATE Latin1_General_100_CI_AI
                    =
                LTRIM(RTRIM(:nombre))
                    COLLATE Latin1_General_100_CI_AI

                OR

                LTRIM(RTRIM(NombreComercial))
                    COLLATE Latin1_General_100_CI_AI
                    =
                LTRIM(RTRIM(:nombre))
                    COLLATE Latin1_General_100_CI_AI
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {"nombre": nombre}
            )

            return [
                dict(fila)
                for fila in resultado.mappings().all()
            ]

    # =====================================================
    # OBTENER EXPEDIENTES Y PROVEÍDOS EXISTENTES
    # =====================================================

    @staticmethod
    def obtener_identificadores_existentes():

        sql = text("""
            SELECT
                Expediente AS expediente,
                Proveido AS proveido

            FROM dbo.BajaNomina
        """)

        with engine.connect() as conn:

            resultado = conn.execute(sql)

            return resultado.mappings().all()
    # =====================================================
    # CREACIÓN MASIVA
    # =====================================================

    @staticmethod
    def crear_masivo(registros: list[dict]):

        sql = text("""
            SET NOCOUNT ON;

            INSERT INTO dbo.BajaNomina
            (
                IdUsuario,
                Expediente,
                Nombres,
                DNI,
                CorreoDestinatario,
                Proveido,
                FechaProveido,
                FechaCreacion,
                FechaActualizacion,
                IdEmpresa
            )

            OUTPUT INSERTED.IdBajaNomina

            VALUES
            (
                :id_usuario,
                :expediente,
                :nombres,
                :dni,
                :correo_destinatario,
                :proveido,
                :fecha_proveido,
                :fecha_creacion,
                :fecha_actualizacion,
                :id_empresa
            )
        """)

        resultados = []

        with engine.begin() as conn:

            for registro in registros:

                try:

                    with conn.begin_nested():

                        resultado = conn.execute(
                            sql,
                            {
                                "id_usuario": registro["id_usuario"],
                                "expediente": registro["expediente"],
                                "nombres": registro["nombres"],
                                "dni": registro["dni"],
                                "correo_destinatario": registro["correo_destinatario"],
                                "proveido": registro["proveido"],
                                "fecha_proveido": registro["fecha_proveido"],
                                "fecha_creacion": registro["fecha_creacion"],
                                "fecha_actualizacion": registro["fecha_actualizacion"],
                                "id_empresa": registro["id_empresa"]
                            }
                        )

                        id_baja_nomina = resultado.scalar_one()

                    resultados.append({
                        "fila": registro["fila_excel"],
                        "expediente": registro["expediente"],
                        "proveido": registro["proveido"],
                        "id_baja_nomina": int(id_baja_nomina),
                        "insertado": True,
                        "error": None
                    })

                except Exception as error:

                    mensaje = str(error).casefold()

                    es_duplicado = (
                        "duplicate" in mensaje
                        or "unique" in mensaje
                        or "2601" in mensaje
                        or "2627" in mensaje
                    )

                    resultados.append({
                        "fila": registro["fila_excel"],
                        "expediente": registro["expediente"],
                        "proveido": registro["proveido"],
                        "id_baja_nomina": None,
                        "insertado": False,
                        "duplicado": es_duplicado,
                        "error": (
                            "El expediente o proveído ya existe."
                            if es_duplicado
                            else "No se pudo insertar el registro."
                        )
                    })

        return resultados
    # =====================================================
    # BUSCAR BAJAS DE NÓMINA PARA EL ASISTENTE IA
    # =====================================================

    @staticmethod
    def buscar_para_asistente(criterio: str):
        """
        Busca registros por:
        - Nombre del conductor.
        - DNI.
        - Expediente.

        Devuelve como máximo 20 coincidencias.
        No filtra por usuario creador.

        La prioridad es:
        1. Coincidencia exacta de nombre.
        2. Coincidencia exacta de DNI.
        3. Coincidencia exacta de expediente.
        4. Coincidencias parciales más recientes.
        """

        criterio = str(criterio or "").strip()

        if not criterio:
            return []

        # Escapar caracteres especiales de LIKE.
        criterio_escapado = (
            criterio
            .replace("\\", "\\\\")
            .replace("%", "\\%")
            .replace("_", "\\_")
            .replace("[", "\\[")
        )

        criterio_like = f"%{criterio_escapado}%"

        with engine.connect() as conn:

            sql = text("""
                SELECT TOP 20

                    BN.IdBajaNomina AS id_baja_nomina,

                    BN.NumeroRecepcion AS numero_recepcion,
                    BN.Expediente AS expediente,
                    BN.Nombres AS nombres,
                    BN.DNI AS dni,
                    BN.CorreoDestinatario AS correo_destinatario,
                    BN.Proveido AS proveido,
                    BN.FechaProveido AS fecha_proveido,

                    E.RUC AS empresa_ruc,
                    E.RazonSocial AS empresa_razon_social,
                    E.NombreComercial AS empresa_nombre_comercial,

                    O.NombreObservado AS nombre_observado,
                    O.Mensaje AS observacion,

                    BN.EstadoOperativo AS estado_operativo,
                    BN.Respuesta AS respuesta,
                    BN.Detalles AS detalles,

                    BN.Estado AS estado,
                    BN.FechaCreacion AS fecha_creacion,
                    BN.FechaActualizacion AS fecha_actualizacion

                FROM dbo.BajaNomina BN

                LEFT JOIN dbo.Empresa E
                    ON BN.IdEmpresa = E.IdEmpresa

                LEFT JOIN dbo.Observado O
                    ON BN.IdObservado = O.IdObservado

                WHERE

                    BN.Nombres COLLATE Latin1_General_100_CI_AI
                        LIKE :criterio_like ESCAPE '\\'

                    OR

                    BN.DNI LIKE :criterio_like ESCAPE '\\'

                    OR

                    BN.Expediente COLLATE Latin1_General_100_CI_AI
                        LIKE :criterio_like ESCAPE '\\'

                ORDER BY

                    CASE
                        WHEN
                            LTRIM(RTRIM(BN.Nombres))
                                COLLATE Latin1_General_100_CI_AI
                            =
                            :criterio_exacto
                                COLLATE Latin1_General_100_CI_AI
                        THEN 0

                        WHEN
                            BN.DNI = :criterio_exacto
                            OR BN.Expediente = :criterio_exacto
                        THEN 1

                        ELSE 2
                    END,

                    BN.FechaCreacion DESC,

                    BN.IdBajaNomina DESC
            """)

            resultado = conn.execute(
                sql,
                {
                    "criterio_like": criterio_like,
                    "criterio_exacto": criterio
                }
            )

            return resultado.mappings().all()
