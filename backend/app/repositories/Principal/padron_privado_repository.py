
from sqlalchemy import text
from app.database.connection import engine


class PadronPrivadoRepository:

    # =====================================================
    # VEHÍCULOS ACTIVOS DEL PADRÓN
    # =====================================================

    def _obtener_vehiculos(self, conn, id_padron: int):
        query = text("""
            SELECT
                PV.IdPadronVehiculo AS id_padron_vehiculo,
                PV.IdVehiculo AS id_vehiculo,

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

            INNER JOIN dbo.TipoPropiedad TP
                ON TP.IdTipoPropiedad = PV.IdTipoPropiedad

            INNER JOIN dbo.TipoDocumentoAutorizacion TDA
                ON TDA.IdTipoDocumentoAutorizacion =
                   PV.IdTipoDocumentoAutorizacion

            WHERE
                PV.IdPadron = :id_padron
                AND PV.EstadoAsignacion = 'ACTIVO'

            ORDER BY
                PV.FechaInicio DESC,
                PV.IdPadronVehiculo DESC;
        """)

        resultado = conn.execute(
            query,
            {"id_padron": id_padron}
        ).mappings().all()

        return [dict(fila) for fila in resultado]

    # =====================================================
    # CONSULTA INTERNA DEL PADRÓN
    # =====================================================

    def _obtener_datos(self, conn, id_padron: int):
        query = text("""
            SELECT
                P.IdPadron AS id_padron_privado,
                P.CodigoNuevo AS codigo_nuevo,
                P.CodigoAnterior AS codigo_anterior,

                P.IdEmpresa AS id_empresa,
                E.RUC AS ruc,
                E.RazonSocial AS razon_social,
                E.NombreComercial AS nombre_comercial,

                P.NumeroAutorizacion AS numero_autorizacion,
                P.FechaEmision AS fecha_emision,
                P.FechaVigencia AS fecha_vigencia,
                P.RegionServicio AS region_servicio,
                P.Observacion AS observacion,
                P.Estado AS estado,

                P.FechaCreacion AS fecha_creacion,
                P.FechaActualizacion AS fecha_actualizacion

            FROM dbo.PadronFlota P

            INNER JOIN dbo.PadronFlotaPrivada DP
                ON DP.IdPadron = P.IdPadron

            INNER JOIN dbo.Empresa E
                ON E.IdEmpresa = P.IdEmpresa

            WHERE
                P.IdPadron = :id_padron
                AND P.IdTipoServicio = 5;
        """)

        resultado = conn.execute(
            query,
            {"id_padron": id_padron}
        ).mappings().first()

        if not resultado:
            return None

        datos = dict(resultado)

        datos["vehiculos"] = self._obtener_vehiculos(
            conn,
            id_padron
        )

        return datos

    # =====================================================
    # VALIDACIÓN DE REFERENCIAS
    # =====================================================

    def empresa_existe(self, id_empresa: int) -> bool:
        query = text("""
            SELECT 1
            FROM dbo.Empresa
            WHERE IdEmpresa = :id_empresa;
        """)

        with engine.connect() as conn:
            resultado = conn.execute(
                query,
                {"id_empresa": id_empresa}
            ).first()

        return resultado is not None

    # =====================================================
    # OBTENER POR ID
    # =====================================================

    def obtener_por_id(self, id_padron: int):
        with engine.connect() as conn:
            return self._obtener_datos(conn, id_padron)

    # =====================================================
    # LISTAR
    # =====================================================

    def listar(self):
        query = text("""
            SELECT P.IdPadron
            FROM dbo.PadronFlota P

            INNER JOIN dbo.PadronFlotaPrivada DP
                ON DP.IdPadron = P.IdPadron

            WHERE P.IdTipoServicio = 5

            ORDER BY
                P.FechaCreacion DESC,
                P.IdPadron DESC;
        """)

        with engine.connect() as conn:
            ids = conn.execute(query).scalars().all()

            return [
                datos
                for id_padron in ids
                if (
                    datos := self._obtener_datos(conn, id_padron)
                ) is not None
            ]

    # =====================================================
    # CREAR
    # =====================================================

    def crear(self, datos: dict):
        query_padron = text("""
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
                5,
                :id_empresa,
                :codigo_nuevo,
                :codigo_anterior,
                :numero_autorizacion,
                :fecha_emision,
                :observacion
            );
        """)

        query_detalle = text("""
            INSERT INTO dbo.PadronFlotaPrivada
            (
                IdPadron
            )
            VALUES
            (
                :id_padron
            );
        """)

        with engine.begin() as conn:
            resultado = conn.execute(
                query_padron,
                {
                    "codigo_nuevo": datos["codigo_nuevo"],
                    "codigo_anterior": datos.get("codigo_anterior"),
                    "id_empresa": datos["id_empresa"],
                    "numero_autorizacion": datos["numero_autorizacion"],
                    "fecha_emision": datos["fecha_emision"],
                    "observacion": datos.get("observacion")
                }
            )

            id_padron = resultado.scalar_one()

            conn.execute(
                query_detalle,
                {"id_padron": id_padron}
            )

            return self._obtener_datos(conn, id_padron)

    # =====================================================
    # ACTUALIZAR
    # =====================================================

    def actualizar(self, id_padron: int, datos: dict):
        query = text("""
            UPDATE P
            SET
                CodigoNuevo = :codigo_nuevo,
                CodigoAnterior = :codigo_anterior,
                IdEmpresa = :id_empresa,
                NumeroAutorizacion = :numero_autorizacion,
                FechaEmision = :fecha_emision,
                Observacion = :observacion,
                Estado = :estado,
                FechaActualizacion = SYSDATETIME()
            FROM dbo.PadronFlota P
            WHERE
                P.IdPadron = :id_padron
                AND P.IdTipoServicio = 5
                AND EXISTS (
                    SELECT 1
                    FROM dbo.PadronFlotaPrivada DP
                    WHERE DP.IdPadron = P.IdPadron
                );
        """)

        parametros = {
            "id_padron": id_padron,
            "codigo_nuevo": datos["codigo_nuevo"],
            "codigo_anterior": datos.get("codigo_anterior"),
            "id_empresa": datos["id_empresa"],
            "numero_autorizacion": datos["numero_autorizacion"],
            "fecha_emision": datos["fecha_emision"],
            "observacion": datos.get("observacion"),
            "estado": datos["estado"]
        }

        with engine.begin() as conn:
            resultado = conn.execute(query, parametros)

            if resultado.rowcount == 0:
                return None

            return self._obtener_datos(conn, id_padron)
