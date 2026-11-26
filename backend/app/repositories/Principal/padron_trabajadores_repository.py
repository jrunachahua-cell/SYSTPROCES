
from sqlalchemy import text, bindparam

from app.database.connection import engine


class PadronTrabajadoresRepository:

    ID_TIPO_SERVICIO = 2

    def _obtener_datos(self, id_padron: int):
        query = text("""
            SELECT
                p.IdPadron,
                p.IdTipoServicio,
                p.IdEmpresa,
                e.RazonSocial,
                p.CodigoNuevo,
                p.CodigoAnterior,
                p.NumeroAutorizacion,
                p.FechaEmision,
                p.FechaVigencia,
                p.Observacion,
                p.Estado,
                p.FechaCreacion,
                p.FechaActualizacion
            FROM dbo.PadronFlota p
            INNER JOIN dbo.PadronFlotaTrabajadores pt
                ON pt.IdPadron = p.IdPadron
            INNER JOIN dbo.Empresa e
                ON e.IdEmpresa = p.IdEmpresa
            WHERE p.IdPadron = :id_padron
              AND p.IdTipoServicio = :id_tipo_servicio
        """)

        with engine.connect() as conn:
            row = conn.execute(
                query,
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO
                }
            ).mappings().first()

        return dict(row) if row else None

    # =========================================================
    # PUNTOS DE ORIGEN Y DESTINO
    # =========================================================

    def _obtener_puntos(self, id_padron: int):
        query = text("""
            SELECT
                ppt.IdPunto,
                ppt.IdPadron,
                ppt.IdTipoServicio,
                ppt.TipoPunto,
                ppt.IdDistrito,
                d.NombreDistrito AS Distrito,
                p.NombreProvincia AS Provincia,
                dep.NombreDepartamento AS Departamento,
                ppt.Localidad,
                ppt.OrdenPunto,
                ppt.FechaCreacion,
                ppt.FechaActualizacion
            FROM dbo.PuntoPadronTrabajadores ppt
            INNER JOIN dbo.Distrito d
                ON d.IdDistrito = ppt.IdDistrito
            INNER JOIN dbo.Provincia p
                ON p.IdProvincia = d.IdProvincia
            INNER JOIN dbo.Departamento dep
                ON dep.IdDepartamento = p.IdDepartamento
            WHERE ppt.IdPadron = :id_padron
              AND ppt.IdTipoServicio = :id_tipo_servicio
            ORDER BY
                CASE ppt.TipoPunto
                    WHEN 'ORIGEN' THEN 1
                    WHEN 'DESTINO' THEN 2
                END,
                ppt.OrdenPunto,
                ppt.IdPunto
        """)

        with engine.connect() as conn:
            rows = conn.execute(
                query,
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO
                }
            ).mappings().all()

        return [dict(row) for row in rows]

    # =========================================================
    # VEHÍCULOS
    # =========================================================

    def _obtener_vehiculos(self, id_padron: int):
        query = text("""
            SELECT
                pv.IdPadronVehiculo AS IdAsignacion,
                pv.IdPadron,
                v.IdVehiculo,
                v.Placa,
                v.AnioFabricacion,
                v.AnioModificacion,
                v.NumeroAsientos,
                v.NumeroPasajeros,
                v.Observaciones,

                pv.IdTipoPropiedad,
                tp.NombreTipoPropiedad AS TipoPropiedad,

                pv.TituloHabilitante,
                pv.FechaExpedicion,
                pv.FechaVencimiento,
                pv.IdTipoDocumentoAutorizacion,
                pv.NumeroAutorizacion,
                pv.FechaInicio,
                pv.FechaFin,
                pv.EstadoAsignacion,
                pv.Observacion AS ObservacionAsignacion

            FROM dbo.PadronVehiculo pv

            INNER JOIN dbo.Vehiculo v
                ON v.IdVehiculo = pv.IdVehiculo

            LEFT JOIN dbo.TipoPropiedad tp
                ON tp.IdTipoPropiedad = pv.IdTipoPropiedad

            WHERE pv.IdPadron = :id_padron
            AND pv.EstadoAsignacion = 'ACTIVO'

            ORDER BY v.Placa
        """)

        with engine.connect() as conn:
            rows = conn.execute(
                query,
                {"id_padron": id_padron}
            ).mappings().all()

        return [dict(row) for row in rows]

    # =========================================================
    # VALIDACIONES
    # =========================================================

    def obtener_ids_distritos_activos(
        self,
        ids_distritos: list[int]
    ):
        if not ids_distritos:
            return []

        query = text("""
            SELECT DISTINCT d.IdDistrito
            FROM dbo.Distrito d
            INNER JOIN dbo.Provincia p
                ON p.IdProvincia = d.IdProvincia
            INNER JOIN dbo.Departamento dep
                ON dep.IdDepartamento = p.IdDepartamento
            WHERE d.IdDistrito IN :ids
              AND d.Estado = 1
              AND p.Estado = 1
              AND dep.Estado = 1
              AND UPPER(LTRIM(RTRIM(dep.NombreDepartamento))) = 'LA LIBERTAD'
        """).bindparams(
            bindparam("ids", expanding=True)
        )

        with engine.connect() as conn:
            rows = conn.execute(
                query,
                {"ids": ids_distritos}
            ).scalars().all()

        return list(rows)

    def empresa_existe(self, id_empresa: int) -> bool:
        query = text("""
            SELECT 1
            FROM dbo.Empresa
            WHERE IdEmpresa = :id_empresa
        """)

        with engine.connect() as conn:
            return conn.execute(
                query,
                {"id_empresa": id_empresa}
            ).first() is not None

    # =========================================================
    # CONSULTAS
    # =========================================================

    def obtener_por_id(self, id_padron: int):
        datos = self._obtener_datos(id_padron)

        if not datos:
            return None

        datos["Puntos"] = self._obtener_puntos(id_padron)
        datos["Vehiculos"] = self._obtener_vehiculos(id_padron)

        return datos

    def listar(self):
        query = text("""
            SELECT p.IdPadron
            FROM dbo.PadronFlota p
            INNER JOIN dbo.PadronFlotaTrabajadores pt
                ON pt.IdPadron = p.IdPadron
            WHERE p.IdTipoServicio = :id_tipo_servicio
            ORDER BY p.FechaCreacion DESC, p.IdPadron DESC
        """)

        with engine.connect() as conn:
            ids = conn.execute(
                query,
                {"id_tipo_servicio": self.ID_TIPO_SERVICIO}
            ).scalars().all()

        return [
            self.obtener_por_id(id_padron)
            for id_padron in ids
        ]

    # =========================================================
    # INSERTAR PUNTOS
    # =========================================================

    def _insertar_puntos(
        self,
        conn,
        id_padron: int,
        puntos: list
    ):
        for punto in puntos:
            conn.execute(
                text("""
                    INSERT INTO dbo.PuntoPadronTrabajadores
                    (
                        IdPadron,
                        IdTipoServicio,
                        TipoPunto,
                        IdDistrito,
                        Localidad,
                        OrdenPunto
                    )
                    VALUES
                    (
                        :id_padron,
                        :id_tipo_servicio,
                        :tipo_punto,
                        :id_distrito,
                        :localidad,
                        :orden_punto
                    )
                """),
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO,
                    "tipo_punto": punto["tipo_punto"].upper(),
                    "id_distrito": punto["id_distrito"],
                    "localidad": punto.get("localidad"),
                    "orden_punto": punto["orden_punto"]
                }
            )

    # =========================================================
    # CREAR PADRÓN
    # =========================================================

    def crear(self, datos: dict):
        with engine.begin() as conn:

            result = conn.execute(
                text("""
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
                        :id_tipo_servicio,
                        :id_empresa,
                        :codigo_nuevo,
                        :codigo_anterior,
                        :numero_autorizacion,
                        :fecha_emision,
                        :observacion
                    )
                """),
                {
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO,
                    "id_empresa": datos["id_empresa"],
                    "codigo_nuevo": datos["codigo_nuevo"],
                    "codigo_anterior": datos.get("codigo_anterior"),
                    "numero_autorizacion": datos["numero_autorizacion"],
                    "fecha_emision": datos["fecha_emision"],
                    "observacion": datos.get("observacion")
                }
            )

            id_padron = result.scalar_one()

            conn.execute(
                text("""
                    INSERT INTO dbo.PadronFlotaTrabajadores
                    (
                        IdPadron,
                        IdTipoServicio
                    )
                    VALUES
                    (
                        :id_padron,
                        :id_tipo_servicio
                    )
                """),
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO
                }
            )

            self._insertar_puntos(
                conn,
                id_padron,
                datos["puntos"]
            )

        return self.obtener_por_id(id_padron)
    # =========================================================
    # ACTUALIZAR PADRÓN
    # =========================================================

    def actualizar(self, id_padron: int, datos: dict):
        with engine.begin() as conn:

            conn.execute(
                text("""
                    UPDATE dbo.PadronFlota
                    SET
                        CodigoNuevo = COALESCE(
                            :codigo_nuevo, CodigoNuevo
                        ),
                        CodigoAnterior = CASE
                            WHEN :actualizar_codigo_anterior = 1
                            THEN :codigo_anterior
                            ELSE CodigoAnterior
                        END,
                        NumeroAutorizacion = COALESCE(
                            :numero_autorizacion, NumeroAutorizacion
                        ),
                        FechaEmision = COALESCE(
                            :fecha_emision, FechaEmision
                        ),
                        Observacion = CASE
                            WHEN :actualizar_observacion = 1
                            THEN :observacion
                            ELSE Observacion
                        END,
                        Estado = CASE
                            WHEN :actualizar_estado = 1
                            THEN :estado
                            ELSE Estado
                        END,
                        FechaActualizacion = SYSDATETIME()
                    WHERE IdPadron = :id_padron
                      AND IdTipoServicio = :id_tipo_servicio
                """),
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO,

                    "codigo_nuevo": datos.get("codigo_nuevo"),

                    "codigo_anterior": datos.get("codigo_anterior"),
                    "actualizar_codigo_anterior":
                        1 if "codigo_anterior" in datos else 0,

                    "numero_autorizacion":
                        datos.get("numero_autorizacion"),

                    "fecha_emision": datos.get("fecha_emision"),

                    "observacion": datos.get("observacion"),
                    "actualizar_observacion":
                        1 if "observacion" in datos else 0,

                    "estado": datos.get("estado"),
                    "actualizar_estado":
                        1 if "estado" in datos else 0
                }
            )

            if "puntos" in datos:
                # Reemplazar todos los puntos de la configuración.
                conn.execute(
                    text("""
                        DELETE FROM dbo.PuntoPadronTrabajadores
                        WHERE IdPadron = :id_padron
                          AND IdTipoServicio = :id_tipo_servicio
                    """),
                    {
                        "id_padron": id_padron,
                        "id_tipo_servicio": self.ID_TIPO_SERVICIO
                    }
                )

                self._insertar_puntos(
                    conn,
                    id_padron,
                    datos["puntos"]
                )

        return self.obtener_por_id(id_padron)
