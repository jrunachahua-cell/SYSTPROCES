
from sqlalchemy import bindparam, text
from app.database.connection import engine


class PadronTuristicoRepository:

    ID_TIPO_SERVICIO = 3

    # =====================================================
    # DATOS DEL PADRÓN
    # =====================================================

    @staticmethod
    def _obtener_datos(conn, id_padron: int):

        fila = conn.execute(text("""
            SELECT
                P.IdPadron AS id_padron,
                P.CodigoNuevo AS codigo_nuevo,
                P.CodigoAnterior AS codigo_anterior,
                P.IdEmpresa AS id_empresa,
                E.RazonSocial AS razon_social,

                P.RegionServicio AS region_servicio,

                P.NumeroAutorizacion AS numero_autorizacion,
                P.FechaEmision AS fecha_emision,
                P.FechaVigencia AS fecha_vigencia,
                P.Observacion AS observacion,
                P.Estado AS estado,
                P.FechaCreacion AS fecha_registro,
                P.FechaCreacion AS fecha_creacion,

                COALESCE(
                    P.FechaActualizacion,
                    P.FechaCreacion
                ) AS fecha_actualizacion

            FROM dbo.PadronFlota P

            INNER JOIN dbo.PadronFlotaTuristica PT
                ON PT.IdPadron = P.IdPadron
               AND PT.IdTipoServicio = P.IdTipoServicio

            INNER JOIN dbo.Empresa E
                ON E.IdEmpresa = P.IdEmpresa

            WHERE P.IdPadron = :id_padron
              AND P.IdTipoServicio = 3
        """), {
            "id_padron": id_padron
        }).mappings().first()

        if not fila:
            return None

        resultado = dict(fila)

        resultado["ids_rutas_turisticas"] = (
            PadronTuristicoRepository._obtener_rutas(
                conn, id_padron
            )
        )

        resultado["vehiculos"] = (
            PadronTuristicoRepository._obtener_vehiculos(
                conn, id_padron
            )
        )

        return resultado

    # =====================================================
    # RUTAS TURÍSTICAS
    # =====================================================

    @staticmethod
    def _obtener_rutas(conn, id_padron: int):

        filas = conn.execute(text("""
            SELECT
                R.IdRutaTuristica AS id_ruta_turistica,
                R.NombreRuta AS nombre_ruta

            FROM dbo.PadronRutaTuristica PR

            INNER JOIN dbo.RutaTuristica R
                ON R.IdRutaTuristica = PR.IdRutaTuristica

            WHERE PR.IdPadron = :id_padron
              AND R.Estado = 1

            ORDER BY R.NombreRuta
        """), {
            "id_padron": id_padron
        }).mappings().all()

        return [dict(fila) for fila in filas]

    def obtener_ids_rutas_activas(self) -> list[int]:

        with engine.connect() as conn:

            filas = conn.execute(text("""
                SELECT IdRutaTuristica
                FROM dbo.RutaTuristica
                WHERE Estado = 1
                ORDER BY IdRutaTuristica
            """)).scalars().all()

            return list(filas)

    def ruta_activa_existe(self, id_ruta_turistica: int) -> bool:

        with engine.connect() as conn:

            return conn.execute(text("""
                SELECT 1
                FROM dbo.RutaTuristica
                WHERE IdRutaTuristica = :id_ruta_turistica
                  AND Estado = 1
            """), {
                "id_ruta_turistica": id_ruta_turistica
            }).first() is not None

    # =====================================================
    # VEHÍCULOS ACTIVOS ASIGNADOS AL PADRÓN
    # =====================================================

    @staticmethod
    def _obtener_vehiculos(conn, id_padron: int):

        filas = conn.execute(text("""
            SELECT
                PV.IdPadronVehiculo AS id_padron_vehiculo,

                V.IdVehiculo AS id_vehiculo,
                V.Placa AS placa,
                V.AnioFabricacion AS anio_fabricacion,
                V.AnioModificacion AS anio_modificacion,
                V.NumeroAsientos AS numero_asientos,
                V.NumeroPasajeros AS numero_pasajeros,
                V.Observaciones AS observaciones,

                PV.IdTipoPropiedad AS id_tipo_propiedad,
                TP.NombreTipoPropiedad AS tipo_propiedad,

                PV.TituloHabilitante AS titulo_habilitante,
                PV.FechaExpedicion AS fecha_expedicion,
                PV.FechaVencimiento AS fecha_vencimiento,

                PV.IdTipoDocumentoAutorizacion
                    AS id_tipo_documento_autorizacion,

                TDA.NombreTipoDocumento AS tipo_documento,

                PV.NumeroAutorizacion AS numero_autorizacion,
                PV.FechaInicio AS fecha_inicio,
                PV.Observacion AS observacion_asignacion,
                PV.EstadoAsignacion AS estado_asignacion

            FROM dbo.PadronVehiculo PV

            INNER JOIN dbo.Vehiculo V
                ON V.IdVehiculo = PV.IdVehiculo

            LEFT JOIN dbo.TipoPropiedad TP
                ON TP.IdTipoPropiedad = PV.IdTipoPropiedad

            LEFT JOIN dbo.TipoDocumentoAutorizacion TDA
                ON TDA.IdTipoDocumentoAutorizacion =
                   PV.IdTipoDocumentoAutorizacion

            WHERE PV.IdPadron = :id_padron
              AND PV.EstadoAsignacion = 'ACTIVO'

            ORDER BY V.Placa
        """), {
            "id_padron": id_padron
        }).mappings().all()

        return [dict(fila) for fila in filas]

    # =====================================================
    # VALIDACIONES DE REFERENCIAS
    # =====================================================

    def empresa_existe(self, id_empresa: int) -> bool:

        with engine.connect() as conn:

            return conn.execute(text("""
                SELECT 1
                FROM dbo.Empresa
                WHERE IdEmpresa = :id_empresa
            """), {
                "id_empresa": id_empresa
            }).first() is not None

    # =====================================================
    # CONSULTAS
    # =====================================================

    def obtener_por_id(self, id_padron: int, conn=None):

        if conn is not None:
            return self._obtener_datos(conn, id_padron)

        with engine.connect() as conexion:
            return self._obtener_datos(conexion, id_padron)

    def listar(self, solo_activos: bool = False):

        with engine.connect() as conn:

            filas = conn.execute(text("""
                SELECT
                    P.IdPadron AS id_padron,
                    P.CodigoNuevo AS codigo_nuevo,
                    P.CodigoAnterior AS codigo_anterior,
                    P.IdEmpresa AS id_empresa,
                    E.RazonSocial AS razon_social,

                    P.RegionServicio AS region_servicio,

                    P.NumeroAutorizacion AS numero_autorizacion,
                    P.FechaEmision AS fecha_emision,
                    P.FechaVigencia AS fecha_vigencia,
                    P.Observacion AS observacion,
                    P.Estado AS estado,
                    P.FechaCreacion AS fecha_creacion,
                    P.FechaActualizacion AS fecha_actualizacion

                FROM dbo.PadronFlota P

                INNER JOIN dbo.PadronFlotaTuristica PT
                    ON PT.IdPadron = P.IdPadron
                   AND PT.IdTipoServicio = P.IdTipoServicio

                INNER JOIN dbo.Empresa E
                    ON E.IdEmpresa = P.IdEmpresa

                WHERE P.IdTipoServicio = 3
                  AND (:solo_activos = 0 OR P.Estado = 1)

                ORDER BY P.FechaCreacion DESC, P.IdPadron DESC
            """), {
                "solo_activos": solo_activos
            }).mappings().all()

            padrones = [dict(fila) for fila in filas]

            if not padrones:
                return []

            ids = [fila["id_padron"] for fila in padrones]

            # Obtener rutas de todos los padrones en una consulta.
            consulta_rutas = text("""
                SELECT
                    PR.IdPadron,
                    R.IdRutaTuristica AS id_ruta_turistica,
                    R.NombreRuta AS nombre_ruta

                FROM dbo.PadronRutaTuristica PR

                INNER JOIN dbo.RutaTuristica R
                    ON R.IdRutaTuristica = PR.IdRutaTuristica

                WHERE PR.IdPadron IN :ids
                  AND R.Estado = 1

                ORDER BY R.NombreRuta
            """).bindparams(
                bindparam("ids", expanding=True)
            )

            rutas = conn.execute(
                consulta_rutas,
                {"ids": ids}
            ).mappings().all()

            por_padron = {}

            for ruta in rutas:

                por_padron.setdefault(
                    ruta["IdPadron"], []
                ).append({
                    "id_ruta_turistica": ruta["id_ruta_turistica"],
                    "nombre_ruta": ruta["nombre_ruta"],
                })

            for padron in padrones:

                padron["ids_rutas_turisticas"] = (
                    por_padron.get(padron["id_padron"], [])
                )

                padron["vehiculos"] = (
                    self._obtener_vehiculos(
                        conn,
                        padron["id_padron"]
                    )
                )

            return padrones

    # =====================================================
    # CREAR
    # =====================================================

    def crear(self, datos: dict):

        with engine.begin() as conn:

            # 1. Crear los datos generales del padrón.
            id_padron = conn.execute(text("""
                INSERT INTO dbo.PadronFlota
                (
                    IdTipoServicio,
                    IdEmpresa,
                    CodigoNuevo,
                    CodigoAnterior,
                    NumeroAutorizacion,
                    FechaEmision,
                    Observacion
                )

                OUTPUT INSERTED.IdPadron

                VALUES
                (
                    3,
                    :id_empresa,
                    :codigo_nuevo,
                    :codigo_anterior,
                    :numero_autorizacion,
                    :fecha_emision,
                    :observacion
                )
            """), {
                "id_empresa": datos["id_empresa"],
                "codigo_nuevo": datos["codigo_nuevo"],
                "codigo_anterior": datos.get("codigo_anterior"),
                "numero_autorizacion": datos["numero_autorizacion"],
                "fecha_emision": datos["fecha_emision"],
                "observacion": datos.get("observacion"),
            }).scalar_one()

            # 2. Registrar el detalle de modalidad turística.
            conn.execute(text("""
                INSERT INTO dbo.PadronFlotaTuristica
                (
                    IdPadron
                )
                VALUES
                (
                    :id_padron
                )
            """), {
                "id_padron": id_padron
            })

            # 3. Asociar las rutas turísticas seleccionadas.
            for id_ruta in datos.get("ids_rutas_turisticas", []):

                conn.execute(text("""
                    INSERT INTO dbo.PadronRutaTuristica
                    (
                        IdPadron,
                        IdRutaTuristica
                    )
                    VALUES
                    (
                        :id_padron,
                        :id_ruta
                    )
                """), {
                    "id_padron": id_padron,
                    "id_ruta": id_ruta
                })

            return self._obtener_datos(conn, id_padron)

    # =====================================================
    # ACTUALIZAR
    # =====================================================

    def actualizar(self, id_padron: int, cambios: dict):

        campos = {
            "codigo_nuevo": "CodigoNuevo",
            "codigo_anterior": "CodigoAnterior",
            "id_empresa": "IdEmpresa",
            "numero_autorizacion": "NumeroAutorizacion",
            "fecha_emision": "FechaEmision",
            "observacion": "Observacion",
            "estado": "Estado",
        }

        with engine.begin() as conn:

            # Bloquear y comprobar que exista un padrón turístico.
            actual = conn.execute(text("""
                SELECT P.IdPadron
                FROM dbo.PadronFlota P WITH (UPDLOCK, HOLDLOCK)

                INNER JOIN dbo.PadronFlotaTuristica PT
                    ON PT.IdPadron = P.IdPadron
                   AND PT.IdTipoServicio = P.IdTipoServicio

                WHERE P.IdPadron = :id_padron
                  AND P.IdTipoServicio = 3
            """), {
                "id_padron": id_padron
            }).first()

            if not actual:
                return None

            valores = {
                clave: valor
                for clave, valor in cambios.items()
                if clave in campos
            }

            if valores:

                asignaciones = ", ".join(
                    f"{campos[clave]} = :{clave}"
                    for clave in valores
                )

                valores["id_padron"] = id_padron

                conn.execute(text(f"""
                    UPDATE dbo.PadronFlota

                    SET {asignaciones},
                        FechaActualizacion = SYSDATETIME()

                    WHERE IdPadron = :id_padron
                      AND IdTipoServicio = 3
                """), valores)

            # Actualizar rutas solamente cuando se envíe el campo.
            if "ids_rutas_turisticas" in cambios:

                conn.execute(text("""
                    DELETE FROM dbo.PadronRutaTuristica
                    WHERE IdPadron = :id_padron
                """), {
                    "id_padron": id_padron
                })

                for id_ruta in (
                    cambios["ids_rutas_turisticas"] or []
                ):

                    conn.execute(text("""
                        INSERT INTO dbo.PadronRutaTuristica
                        (
                            IdPadron,
                            IdRutaTuristica
                        )
                        VALUES
                        (
                            :id_padron,
                            :id_ruta
                        )
                    """), {
                        "id_padron": id_padron,
                        "id_ruta": id_ruta
                    })

            return self._obtener_datos(conn, id_padron)
