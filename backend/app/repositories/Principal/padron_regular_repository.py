from sqlalchemy import text

from app.database.connection import engine


class PadronRegularRepository:

    ID_TIPO_SERVICIO = 1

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
            INNER JOIN dbo.PadronFlotaRegular pr
                ON pr.IdPadron = p.IdPadron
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

    def _obtener_ruta(self, id_padron: int):
        query = text("""
            SELECT
                rp.IdRutaPadron,
                rp.IdPadron,
                rp.IdDistritoOrigen,
                d1.NombreDistrito AS DistritoOrigen,
                pr1.NombreProvincia AS ProvinciaOrigen,
                dep1.NombreDepartamento AS DepartamentoOrigen,
                rp.LocalidadOrigen,
                rp.IdDistritoDestino,
                d2.NombreDistrito AS DistritoDestino,
                pr2.NombreProvincia AS ProvinciaDestino,
                dep2.NombreDepartamento AS DepartamentoDestino,
                rp.LocalidadDestino,
                rp.FechaCreacion,
                rp.FechaActualizacion
            FROM dbo.RutaPadron rp
            INNER JOIN dbo.Distrito d1
                ON d1.IdDistrito = rp.IdDistritoOrigen
            INNER JOIN dbo.Provincia pr1
                ON pr1.IdProvincia = d1.IdProvincia
            INNER JOIN dbo.Departamento dep1
                ON dep1.IdDepartamento = pr1.IdDepartamento
            INNER JOIN dbo.Distrito d2
                ON d2.IdDistrito = rp.IdDistritoDestino
            INNER JOIN dbo.Provincia pr2
                ON pr2.IdProvincia = d2.IdProvincia
            INNER JOIN dbo.Departamento dep2
                ON dep2.IdDepartamento = pr2.IdDepartamento
            WHERE rp.IdPadron = :id_padron
              AND rp.IdTipoServicio = :id_tipo_servicio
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

    def _obtener_vehiculos(self, id_padron: int):
        query = text("""
            SELECT
                pv.IdPadronVehiculo AS id_padron_vehiculo,
                pv.IdPadron AS id_padron,
                v.IdVehiculo AS id_vehiculo,
                v.Placa AS placa,
                v.AnioFabricacion AS anio_fabricacion,
                v.AnioModificacion AS anio_modificacion,
                v.NumeroAsientos AS numero_asientos,
                v.NumeroPasajeros AS numero_pasajeros,
                v.Observaciones AS observaciones,

                pv.IdTipoPropiedad AS id_tipo_propiedad,
                tp.NombreTipoPropiedad AS tipo_propiedad,

                pv.TituloHabilitante AS titulo_habilitante,
                pv.FechaExpedicion AS fecha_expedicion,
                pv.FechaVencimiento AS fecha_vencimiento,

                pv.IdTipoDocumentoAutorizacion
                    AS id_tipo_documento_autorizacion,
                td.NombreTipoDocumento AS tipo_documento,

                pv.NumeroAutorizacion AS numero_autorizacion,
                pv.FechaInicio AS fecha_inicio,
                pv.FechaFin AS fecha_fin,
                pv.EstadoAsignacion AS estado_asignacion,
                pv.Observacion AS observacion_asignacion

            FROM dbo.PadronVehiculo pv

            INNER JOIN dbo.Vehiculo v
                ON v.IdVehiculo = pv.IdVehiculo

            LEFT JOIN dbo.TipoPropiedad tp
                ON tp.IdTipoPropiedad = pv.IdTipoPropiedad

            LEFT JOIN dbo.TipoDocumentoAutorizacion td
                ON td.IdTipoDocumentoAutorizacion =
                    pv.IdTipoDocumentoAutorizacion

            WHERE pv.IdPadron = :id_padron
            AND pv.EstadoAsignacion = 'ACTIVO'

            ORDER BY v.Placa;
        """)

        with engine.connect() as conn:
            rows = conn.execute(
                query,
                {"id_padron": id_padron}
            ).mappings().all()

        return [dict(row) for row in rows]

    def obtener_ids_distritos_activos(self, ids_distritos: list[int]):
        if not ids_distritos:
            return []

        from sqlalchemy import bindparam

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

    def obtener_por_id(self, id_padron: int):
        datos = self._obtener_datos(id_padron)

        if not datos:
            return None

        datos["Ruta"] = self._obtener_ruta(id_padron)
        datos["Vehiculos"] = self._obtener_vehiculos(id_padron)

        return datos

    def listar(self):
        query = text("""
            SELECT p.IdPadron
            FROM dbo.PadronFlota p
            INNER JOIN dbo.PadronFlotaRegular pr
                ON pr.IdPadron = p.IdPadron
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
                    INSERT INTO dbo.PadronFlotaRegular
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
                    "localidad_destino": datos.get("localidad_destino")
                }
            )

        return self.obtener_por_id(id_padron)

    def actualizar(self, id_padron: int, datos: dict):
        campos = {
            "codigo_nuevo": datos.get("codigo_nuevo"),
            "codigo_anterior": datos.get("codigo_anterior"),
            "numero_autorizacion": datos.get("numero_autorizacion"),
            "fecha_emision": datos.get("fecha_emision"),
            "observacion": datos.get("observacion"),
            "estado": datos.get("estado")
        }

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
                    **campos,
                    "id_padron": id_padron,
                    "id_tipo_servicio": self.ID_TIPO_SERVICIO,

                    "actualizar_codigo_anterior":
                        1 if "codigo_anterior" in datos else 0,

                    "actualizar_observacion":
                        1 if "observacion" in datos else 0,

                    "actualizar_estado":
                        1 if "estado" in datos else 0
                }
            )

            actualizar_ruta = any(
                campo in datos
                for campo in (
                    "id_distrito_origen",
                    "localidad_origen",
                    "id_distrito_destino",
                    "localidad_destino"
                )
            )

            if actualizar_ruta:
                conn.execute(
                    text("""
                        UPDATE dbo.RutaPadron
                        SET
                            IdDistritoOrigen = COALESCE(
                                :id_distrito_origen, IdDistritoOrigen
                            ),

                            LocalidadOrigen = CASE
                                WHEN :actualizar_localidad_origen = 1
                                THEN :localidad_origen
                                ELSE LocalidadOrigen
                            END,

                            IdDistritoDestino = COALESCE(
                                :id_distrito_destino, IdDistritoDestino
                            ),

                            LocalidadDestino = CASE
                                WHEN :actualizar_localidad_destino = 1
                                THEN :localidad_destino
                                ELSE LocalidadDestino
                            END,

                            FechaActualizacion = SYSDATETIME()

                        WHERE IdPadron = :id_padron
                        AND IdTipoServicio = :id_tipo_servicio
                    """),
                    {
                        "id_padron": id_padron,
                        "id_tipo_servicio": self.ID_TIPO_SERVICIO,

                        "id_distrito_origen":
                            datos.get("id_distrito_origen"),

                        "localidad_origen":
                            datos.get("localidad_origen"),

                        "actualizar_localidad_origen":
                            1 if "localidad_origen" in datos else 0,

                        "id_distrito_destino":
                            datos.get("id_distrito_destino"),

                        "localidad_destino":
                            datos.get("localidad_destino"),

                        "actualizar_localidad_destino":
                            1 if "localidad_destino" in datos else 0
                    }
                )

        return self.obtener_por_id(id_padron)
