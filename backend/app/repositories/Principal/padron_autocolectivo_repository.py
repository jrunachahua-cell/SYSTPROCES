
from sqlalchemy import text
from app.database.connection import engine


class PadronAutocolectivoRepository:

    ID_TIPO_SERVICIO = 4

    def _obtener_datos(self, conn, id_padron: int):
        query = text("""
            SELECT
                PF.IdPadron,
                PF.CodigoNuevo,
                PF.CodigoAnterior,
                PF.IdEmpresa,
                E.RazonSocial,
                PF.NumeroAutorizacion,
                PF.FechaEmision,
                PF.FechaVigencia,
                PF.RegionServicio,
                PF.Observacion,
                PF.Estado,
                PF.FechaCreacion,
                PF.FechaActualizacion,

                RP.IdRutaPadron,
                RP.IdDistritoOrigen,
                DO.NombreDistrito AS DistritoOrigen,
                PO.NombreProvincia AS ProvinciaOrigen,
                DEO.NombreDepartamento AS DepartamentoOrigen,
                RP.LocalidadOrigen,
                RP.IdDistritoDestino,
                DD.NombreDistrito AS DistritoDestino,
                PD.NombreProvincia AS ProvinciaDestino,
                DED.NombreDepartamento AS DepartamentoDestino,
                RP.LocalidadDestino

            FROM dbo.PadronFlota PF
            INNER JOIN dbo.PadronFlotaAutocolectivo PA
                ON PA.IdPadron = PF.IdPadron
                AND PA.IdTipoServicio = PF.IdTipoServicio
            INNER JOIN dbo.Empresa E
                ON E.IdEmpresa = PF.IdEmpresa
            LEFT JOIN dbo.RutaPadron RP
                ON RP.IdPadron = PF.IdPadron
                AND RP.IdTipoServicio = PF.IdTipoServicio

            LEFT JOIN dbo.Distrito DO
                ON DO.IdDistrito = RP.IdDistritoOrigen
            LEFT JOIN dbo.Provincia PO
                ON PO.IdProvincia = DO.IdProvincia
            LEFT JOIN dbo.Departamento DEO
                ON DEO.IdDepartamento = PO.IdDepartamento

            LEFT JOIN dbo.Distrito DD
                ON DD.IdDistrito = RP.IdDistritoDestino
            LEFT JOIN dbo.Provincia PD
                ON PD.IdProvincia = DD.IdProvincia
            LEFT JOIN dbo.Departamento DED
                ON DED.IdDepartamento = PD.IdDepartamento

            WHERE PF.IdPadron = :id_padron
              AND PF.IdTipoServicio = :id_tipo_servicio
        """)

        row = conn.execute(
            query,
            {
                "id_padron": id_padron,
                "id_tipo_servicio": self.ID_TIPO_SERVICIO
            }
        ).mappings().first()

        if not row:
            return None

        datos = dict(row)
        datos["Ruta"] = None

        if datos.get("IdRutaPadron"):
            datos["Ruta"] = {
                "id_ruta_padron": datos["IdRutaPadron"],
                "id_distrito_origen": datos["IdDistritoOrigen"],
                "distrito_origen": datos["DistritoOrigen"],
                "provincia_origen": datos["ProvinciaOrigen"],
                "departamento_origen": datos["DepartamentoOrigen"],
                "localidad_origen": datos["LocalidadOrigen"],
                "id_distrito_destino": datos["IdDistritoDestino"],
                "distrito_destino": datos["DistritoDestino"],
                "provincia_destino": datos["ProvinciaDestino"],
                "departamento_destino": datos["DepartamentoDestino"],
                "localidad_destino": datos["LocalidadDestino"],
            }

        datos["Vehiculos"] = self._obtener_vehiculos(conn, id_padron)

        return datos

    def _obtener_vehiculos(self, conn, id_padron: int):
        query = text("""
            SELECT
                PV.IdPadronVehiculo AS IdAsignacion,
                V.IdVehiculo,
                V.Placa,
                V.AnioFabricacion,
                V.AnioModificacion,
                V.NumeroAsientos,
                V.NumeroPasajeros,
                V.Observaciones AS ObservacionesVehiculo,

                PV.IdTipoPropiedad AS id_tipo_propiedad,
                TP.NombreTipoPropiedad AS tipo_propiedad,
                PV.TituloHabilitante,
                PV.FechaExpedicion,
                PV.FechaVencimiento,

                PV.IdTipoDocumentoAutorizacion,
                TD.NombreTipoDocumento,
                PV.NumeroAutorizacion,
                PV.FechaInicio,
                PV.FechaFin,
                PV.EstadoAsignacion,
                PV.Observacion AS ObservacionAsignacion

            FROM dbo.PadronVehiculo PV
            INNER JOIN dbo.Vehiculo V
                ON V.IdVehiculo = PV.IdVehiculo
            LEFT JOIN dbo.TipoPropiedad TP
                ON TP.IdTipoPropiedad = PV.IdTipoPropiedad
            LEFT JOIN dbo.TipoDocumentoAutorizacion TD
                ON TD.IdTipoDocumentoAutorizacion =
                   PV.IdTipoDocumentoAutorizacion

            WHERE PV.IdPadron = :id_padron
              AND PV.EstadoAsignacion = 'ACTIVO'
            ORDER BY V.Placa
        """)

        rows = conn.execute(
            query,
            {"id_padron": id_padron}
        ).mappings().all()

        return [dict(row) for row in rows]

    def obtener_ids_distritos_activos(self, ids_distritos: list[int]):
        if not ids_distritos:
            return []

        placeholders = ", ".join(
            f":id_{i}" for i in range(len(ids_distritos))
        )

        params = {
            f"id_{i}": id_distrito
            for i, id_distrito in enumerate(ids_distritos)
        }

        query = text(f"""
            SELECT IdDistrito
            FROM dbo.Distrito
            WHERE Estado = 1
              AND IdDistrito IN ({placeholders})
        """)

        with engine.connect() as conn:
            rows = conn.execute(query, params).scalars().all()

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

    def obtener_por_id(self, id_padron: int):
        with engine.connect() as conn:
            return self._obtener_datos(conn, id_padron)

    def listar(self):
        query = text("""
            SELECT PF.IdPadron
            FROM dbo.PadronFlota PF
            INNER JOIN dbo.PadronFlotaAutocolectivo PA
                ON PA.IdPadron = PF.IdPadron
                AND PA.IdTipoServicio = PF.IdTipoServicio
            WHERE PF.IdTipoServicio = :id_tipo_servicio
            ORDER BY PF.FechaCreacion DESC, PF.IdPadron DESC
        """)

        with engine.connect() as conn:
            ids = conn.execute(
                query,
                {"id_tipo_servicio": self.ID_TIPO_SERVICIO}
            ).scalars().all()

            return [
                self._obtener_datos(conn, id_padron)
                for id_padron in ids
            ]

    def crear(self, datos: dict):
        with engine.begin() as conn:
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
                    :id_tipo_servicio,
                    :id_empresa,
                    :codigo_nuevo,
                    :codigo_anterior,
                    :numero_autorizacion,
                    :fecha_emision,
                    :observacion
                )
            """)

            id_padron = conn.execute(
                query_padron,
                {
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO,
                    "id_empresa": datos["id_empresa"],
                    "codigo_nuevo": datos["codigo_nuevo"],
                    "codigo_anterior": datos.get("codigo_anterior"),
                    "numero_autorizacion": datos["numero_autorizacion"],
                    "fecha_emision": datos["fecha_emision"],
                    "observacion": datos.get("observacion"),
                }
            ).scalar_one()

            conn.execute(
                text("""
                    INSERT INTO dbo.PadronFlotaAutocolectivo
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

            conn.execute(
                text("""
                    INSERT INTO dbo.RutaPadron
                    (
                        IdPadron,
                        IdTipoServicio,
                        IdDistritoOrigen,
                        LocalidadOrigen,
                        IdDistritoDestino,
                        LocalidadDestino
                    )
                    VALUES
                    (
                        :id_padron,
                        :id_tipo_servicio,
                        :id_distrito_origen,
                        :localidad_origen,
                        :id_distrito_destino,
                        :localidad_destino
                    )
                """),
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO,
                    "id_distrito_origen": datos["id_distrito_origen"],
                    "localidad_origen": datos.get("localidad_origen"),
                    "id_distrito_destino": datos["id_distrito_destino"],
                    "localidad_destino": datos.get("localidad_destino"),
                }
            )

            return self._obtener_datos(conn, id_padron)

    def actualizar(self, id_padron: int, datos: dict):
        with engine.begin() as conn:
            existe = conn.execute(
                text("""
                    SELECT 1
                    FROM dbo.PadronFlota
                    WHERE IdPadron = :id_padron
                      AND IdTipoServicio = :id_tipo_servicio
                """),
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO
                }
            ).first()

            if not existe:
                return None
            conn.execute(
                text("""
                    UPDATE dbo.PadronFlota
                    SET
                        IdEmpresa = :id_empresa,
                        CodigoNuevo = :codigo_nuevo,
                        CodigoAnterior = :codigo_anterior,
                        NumeroAutorizacion = :numero_autorizacion,
                        FechaEmision = :fecha_emision,
                        Observacion = :observacion,
                        Estado = :estado,
                        FechaActualizacion = SYSDATETIME()
                    WHERE IdPadron = :id_padron
                    AND IdTipoServicio = :id_tipo_servicio
                """),
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO,
                    "id_empresa": datos["id_empresa"],
                    "codigo_nuevo": datos["codigo_nuevo"],
                    "codigo_anterior": datos.get("codigo_anterior"),
                    "numero_autorizacion": datos["numero_autorizacion"],
                    "fecha_emision": datos["fecha_emision"],
                    "observacion": datos.get("observacion"),
                    "estado": datos["estado"],
                }
            )

            conn.execute(
                text("""
                    UPDATE dbo.RutaPadron
                    SET
                        IdDistritoOrigen = :id_distrito_origen,
                        LocalidadOrigen = :localidad_origen,
                        IdDistritoDestino = :id_distrito_destino,
                        LocalidadDestino = :localidad_destino,
                        FechaActualizacion = SYSDATETIME()
                    WHERE IdPadron = :id_padron
                      AND IdTipoServicio = :id_tipo_servicio
                """),
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO,
                    "id_distrito_origen": datos["id_distrito_origen"],
                    "localidad_origen": datos.get("localidad_origen"),
                    "id_distrito_destino": datos["id_distrito_destino"],
                    "localidad_destino": datos.get("localidad_destino"),
                }
            )

            return self._obtener_datos(conn, id_padron)
