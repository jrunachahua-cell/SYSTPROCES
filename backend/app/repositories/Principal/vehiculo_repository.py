
import json

from sqlalchemy import text

from app.database.connection import engine


class VehiculoRepository:
    """
    Repository global de vehículos.

    Responsabilidades:
    - Consultar y registrar vehículos.
    - Administrar asignaciones en dbo.PadronVehiculo.
    - Registrar movimientos en dbo.HistorialVehiculo.
    - Consultar el historial desde dbo.vw_HistorialVehiculo.

    No contiene reglas de negocio propias del Service.
    """

    PADRONES = {
        "REGULAR": {
            "id_tipo_servicio": 1,
            "tabla_detalle": "dbo.PadronFlotaRegular",
        },
        "TRABAJADORES": {
            "id_tipo_servicio": 2,
            "tabla_detalle": "dbo.PadronFlotaTrabajadores",
        },
        "TURISTICO": {
            "id_tipo_servicio": 3,
            "tabla_detalle": "dbo.PadronFlotaTuristica",
        },
        "AUTO_COLECTIVO": {
            "id_tipo_servicio": 4,
            "tabla_detalle": "dbo.PadronFlotaAutocolectivo",
        },
        "PRIVADO": {
            "id_tipo_servicio": 5,
            "tabla_detalle": "dbo.PadronFlotaPrivada",
        },
    }

    TIPOS_POR_ID = {
        1: "REGULAR",
        2: "TRABAJADORES",
        3: "TURISTICO",
        4: "AUTO_COLECTIVO",
        5: "PRIVADO",
    }

    # =====================================================
    # CONFIGURACIÓN
    # =====================================================

    @classmethod
    def _config(cls, tipo_padron="TURISTICO"):
        tipo = str(tipo_padron or "TURISTICO").strip().upper()
        tipo = tipo.replace("-", "_").replace(" ", "_")

        if tipo not in cls.PADRONES:
            raise ValueError(
                f"El tipo de padrón '{tipo_padron}' no está disponible."
            )

        return cls.PADRONES[tipo]

    @classmethod
    def _normalizar_tipo_bd(cls, tipo):
        if tipo is None:
            return None

        normalizado = str(tipo).strip().upper()
        normalizado = normalizado.replace("-", "_").replace(" ", "_")

        return normalizado

    @staticmethod
    def _fila_dict(resultado):
        fila = resultado.mappings().first()
        return dict(fila) if fila else None

    @staticmethod
    def _json_snapshot(datos):
        if not datos:
            return None

        return json.dumps(
            datos,
            ensure_ascii=False,
            default=str,
        )

    # =====================================================
    # SNAPSHOTS
    # =====================================================

    def _snapshot(
        self,
        conn,
        id_vehiculo,
        id_asignacion=None,
        tipo_padron="TURISTICO",
    ):
        """
        Obtiene el estado del vehículo y, si se indica,
        los datos de una asignación específica.
        """

        self._config(tipo_padron)

        consulta = text("""
            SELECT
                V.IdVehiculo AS id_vehiculo,
                V.Placa AS placa,
                V.AnioFabricacion AS anio_fabricacion,
                V.AnioModificacion AS anio_modificacion,
                V.NumeroAsientos AS numero_asientos,
                V.NumeroPasajeros AS numero_pasajeros,
                V.Observaciones AS observaciones_vehiculo,

                PV.IdPadronVehiculo AS id_asignacion,
                P.IdPadron AS id_padron,
                P.CodigoNuevo AS codigo_nuevo,
                P.CodigoAnterior AS codigo_anterior,
                P.NumeroAutorizacion AS numero_autorizacion_padron,

                PV.IdTipoPropiedad AS id_tipo_propiedad,
                TP.NombreTipoPropiedad AS tipo_propiedad,
                PV.TituloHabilitante AS titulo_habilitante,
                PV.FechaExpedicion AS fecha_expedicion,
                PV.FechaVencimiento AS fecha_vencimiento,

                PV.IdTipoDocumentoAutorizacion
                    AS id_tipo_documento_autorizacion,
                TDA.NombreTipoDocumento
                    AS tipo_documento_autorizacion,

                PV.NumeroAutorizacion AS numero_autorizacion,
                PV.FechaInicio AS fecha_inicio,
                PV.FechaFin AS fecha_fin,
                PV.EstadoAsignacion AS estado_asignacion,
                PV.Observacion AS observacion_asignacion,

                CASE P.IdTipoServicio
                    WHEN 1 THEN 'REGULAR'
                    WHEN 2 THEN 'TRABAJADORES'
                    WHEN 3 THEN 'TURISTICO'
                    WHEN 4 THEN 'AUTO_COLECTIVO'
                    WHEN 5 THEN 'PRIVADO'
                    ELSE NULL
                END AS tipo_padron

            FROM dbo.Vehiculo V
            LEFT JOIN dbo.PadronVehiculo PV
                ON PV.IdVehiculo = V.IdVehiculo
                AND PV.IdPadronVehiculo = :id_asignacion
            LEFT JOIN dbo.PadronFlota P
                ON P.IdPadron = PV.IdPadron
            LEFT JOIN dbo.TipoPropiedad TP
                ON TP.IdTipoPropiedad = PV.IdTipoPropiedad
            LEFT JOIN dbo.TipoDocumentoAutorizacion TDA
                ON TDA.IdTipoDocumentoAutorizacion =
                    PV.IdTipoDocumentoAutorizacion
            WHERE V.IdVehiculo = :id_vehiculo;
        """)

        return self._fila_dict(
            conn.execute(
                consulta,
                {
                    "id_vehiculo": id_vehiculo,
                    "id_asignacion": id_asignacion,
                },
            )
        )

    @staticmethod
    def _snapshot_vehiculo(conn, id_vehiculo):
        consulta = text("""
            SELECT
                IdVehiculo AS id_vehiculo,
                Placa AS placa,
                AnioFabricacion AS anio_fabricacion,
                AnioModificacion AS anio_modificacion,
                NumeroAsientos AS numero_asientos,
                NumeroPasajeros AS numero_pasajeros,
                Observaciones AS observaciones_vehiculo
            FROM dbo.Vehiculo
            WHERE IdVehiculo = :id_vehiculo;
        """)

        resultado = conn.execute(
            consulta,
            {"id_vehiculo": id_vehiculo},
        )

        return VehiculoRepository._fila_dict(resultado)

    # =====================================================
    # HISTORIAL GLOBAL
    # =====================================================

    def _guardar_historial(
        self,
        conn,
        id_vehiculo,
        id_padron,
        id_asignacion,
        tipo_movimiento,
        datos_anteriores,
        datos_nuevos,
        observacion,
        id_usuario,
    ):
        consulta = text("""
            INSERT INTO dbo.HistorialVehiculo (
                IdVehiculo,
                IdPadron,
                IdPadronVehiculo,
                TipoMovimiento,
                DatosAnteriores,
                DatosNuevos,
                Observacion,
                IdUsuario,
                FechaMovimiento
            )
            VALUES (
                :id_vehiculo,
                :id_padron,
                :id_asignacion,
                :tipo_movimiento,
                :datos_anteriores,
                :datos_nuevos,
                :observacion,
                :id_usuario,
                SYSDATETIME()
            );
        """)

        conn.execute(
            consulta,
            {
                "id_vehiculo": id_vehiculo,
                "id_padron": id_padron,
                "id_asignacion": id_asignacion,
                "tipo_movimiento": tipo_movimiento,
                "datos_anteriores": self._json_snapshot(
                    datos_anteriores
                ),
                "datos_nuevos": self._json_snapshot(datos_nuevos),
                "observacion": observacion,
                "id_usuario": id_usuario,
            },
        )

    # =====================================================
    # CONSULTAR PADRÓN
    # =====================================================

    def obtener_padron(self, id_padron, tipo_padron="TURISTICO"):
        config = self._config(tipo_padron)

        consulta = text(f"""
            SELECT
                P.IdPadron,
                P.IdTipoServicio,
                P.Estado
            FROM dbo.PadronFlota P
            INNER JOIN {config["tabla_detalle"]} D
                ON D.IdPadron = P.IdPadron
            WHERE P.IdPadron = :id_padron
                AND P.IdTipoServicio = :id_tipo_servicio;
        """)

        with engine.connect() as conn:
            return self._fila_dict(
                conn.execute(
                    consulta,
                    {
                        "id_padron": id_padron,
                        "id_tipo_servicio": config["id_tipo_servicio"],
                    },
                )
            )

    def _obtener_padron_bloqueado(
        self,
        conn,
        id_padron,
        tipo_padron="TURISTICO",
    ):
        config = self._config(tipo_padron)

        consulta = text(f"""
            SELECT
                P.IdPadron,
                P.IdTipoServicio,
                P.Estado
            FROM dbo.PadronFlota P WITH (UPDLOCK, HOLDLOCK)
            INNER JOIN {config["tabla_detalle"]} D
                ON D.IdPadron = P.IdPadron
            WHERE P.IdPadron = :id_padron
                AND P.IdTipoServicio = :id_tipo_servicio;
        """)

        return self._fila_dict(
            conn.execute(
                consulta,
                {
                    "id_padron": id_padron,
                    "id_tipo_servicio": config["id_tipo_servicio"],
                },
            )
        )

    # =====================================================
    # ASIGNACIONES GLOBALES
    # =====================================================

    def _buscar_asignacion_activa_global(self, conn, id_vehiculo):
        consulta = text("""
            SELECT
                PV.IdPadronVehiculo AS IdAsignacion,
                PV.IdPadron,
                PV.IdVehiculo,
                PV.NumeroAutorizacion,
                P.CodigoNuevo,
                CASE P.IdTipoServicio
                    WHEN 1 THEN 'REGULAR'
                    WHEN 2 THEN 'TRABAJADORES'
                    WHEN 3 THEN 'TURISTICO'
                    WHEN 4 THEN 'AUTO_COLECTIVO'
                    WHEN 5 THEN 'PRIVADO'
                    ELSE NULL
                END AS TipoPadron
            FROM dbo.PadronVehiculo PV WITH (UPDLOCK, HOLDLOCK)
            INNER JOIN dbo.PadronFlota P
                ON P.IdPadron = PV.IdPadron
            WHERE PV.IdVehiculo = :id_vehiculo
                AND PV.EstadoAsignacion = 'ACTIVO';
        """)

        return self._fila_dict(
            conn.execute(
                consulta,
                {"id_vehiculo": id_vehiculo},
            )
        )

    @staticmethod
    def _obtener_ultima_asignacion_global(conn, id_vehiculo):
        consulta = text("""
            SELECT TOP (1)
                CASE P.IdTipoServicio
                    WHEN 1 THEN 'REGULAR'
                    WHEN 2 THEN 'TRABAJADORES'
                    WHEN 3 THEN 'TURISTICO'
                    WHEN 4 THEN 'AUTO_COLECTIVO'
                    WHEN 5 THEN 'PRIVADO'
                    ELSE NULL
                END AS TipoPadron,
                PV.IdPadron,
                PV.IdPadronVehiculo AS IdAsignacion,
                PV.EstadoAsignacion,
                PV.FechaInicio,
                PV.FechaFin
            FROM dbo.PadronVehiculo PV
            INNER JOIN dbo.PadronFlota P
                ON P.IdPadron = PV.IdPadron
            WHERE PV.IdVehiculo = :id_vehiculo
            ORDER BY
                PV.FechaInicio DESC,
                PV.IdPadronVehiculo DESC;
        """)

        return VehiculoRepository._fila_dict(
            conn.execute(
                consulta,
                {"id_vehiculo": id_vehiculo},
            )
        )

    # =====================================================
    # BÚSQUEDA POR PLACA
    # =====================================================

    def buscar_vehiculo_por_placa(self, placa):
        placa = str(placa).strip().upper()

        consulta_vehiculo = text("""
            SELECT
                IdVehiculo,
                Placa,
                AnioFabricacion,
                AnioModificacion,
                NumeroAsientos,
                NumeroPasajeros,
                Observaciones
            FROM dbo.Vehiculo
            WHERE Placa = :placa;
        """)

        consulta_asignacion = text("""
            SELECT TOP (1)
                PV.IdPadronVehiculo AS IdAsignacionActiva,
                CASE P.IdTipoServicio
                    WHEN 1 THEN 'REGULAR'
                    WHEN 2 THEN 'TRABAJADORES'
                    WHEN 3 THEN 'TURISTICO'
                    WHEN 4 THEN 'AUTO_COLECTIVO'
                    WHEN 5 THEN 'PRIVADO'
                    ELSE NULL
                END AS TipoPadronActivo,

                PV.IdPadron AS IdPadronActivo,
                PV.IdTipoPropiedad,
                TP.NombreTipoPropiedad,
                PV.TituloHabilitante,
                PV.FechaExpedicion,
                PV.FechaVencimiento,
                PV.IdTipoDocumentoAutorizacion,
                TDA.NombreTipoDocumento,
                PV.NumeroAutorizacion,
                PV.FechaInicio,
                PV.FechaFin,
                PV.EstadoAsignacion,
                PV.Observacion AS ObservacionAsignacion,

                P.CodigoNuevo,
                P.CodigoAnterior,
                P.NumeroAutorizacion AS NumeroAutorizacionPadron,
                P.FechaEmision,
                P.FechaVigencia,
                P.Estado AS EstadoPadron,

                P.IdEmpresa,
                E.RazonSocial

            FROM dbo.PadronVehiculo PV
            INNER JOIN dbo.PadronFlota P
                ON P.IdPadron = PV.IdPadron
            INNER JOIN dbo.Empresa E
                ON E.IdEmpresa = P.IdEmpresa
            LEFT JOIN dbo.TipoPropiedad TP
                ON TP.IdTipoPropiedad = PV.IdTipoPropiedad
            LEFT JOIN dbo.TipoDocumentoAutorizacion TDA
                ON TDA.IdTipoDocumentoAutorizacion =
                    PV.IdTipoDocumentoAutorizacion
            WHERE PV.IdVehiculo = :id_vehiculo
                AND PV.EstadoAsignacion = 'ACTIVO'
            ORDER BY
                PV.FechaInicio DESC,
                PV.IdPadronVehiculo DESC;
        """)

        with engine.connect() as conn:
            vehiculo = self._fila_dict(
                conn.execute(
                    consulta_vehiculo,
                    {"placa": placa},
                )
            )

            if not vehiculo:
                return None

            asignacion = self._fila_dict(
                conn.execute(
                    consulta_asignacion,
                    {"id_vehiculo": vehiculo["IdVehiculo"]},
                )
            )

            ultima = self._obtener_ultima_asignacion_global(
                conn,
                vehiculo["IdVehiculo"],
            )

        resultado = dict(vehiculo)

        # Mantener las claves esperadas por el Service actual.
        campos_asignacion = [
            "IdAsignacionActiva",
            "TipoPadronActivo",
            "IdPadronActivo",
            "IdTipoPropiedad",
            "NombreTipoPropiedad",
            "TituloHabilitante",
            "FechaExpedicion",
            "FechaVencimiento",
            "IdTipoDocumentoAutorizacion",
            "NombreTipoDocumento",
            "NumeroAutorizacion",
            "FechaInicio",
            "FechaFin",
            "EstadoAsignacion",
            "ObservacionAsignacion",
            "CodigoNuevo",
            "CodigoAnterior",
            "NumeroAutorizacionPadron",
            "FechaEmision",
            "FechaVigencia",
            "EstadoPadron",
            "IdEmpresa",
            "RazonSocial",
        ]

        for campo in campos_asignacion:
            resultado[campo] = (
                asignacion.get(campo)
                if asignacion
                else None
            )

        resultado.update({
            "TipoUltimoPadron": (
                ultima.get("TipoPadron") if ultima else None
            ),
            "IdUltimoPadron": (
                ultima.get("IdPadron") if ultima else None
            ),
            "EstadoUltimaAsignacion": (
                ultima.get("EstadoAsignacion") if ultima else None
            ),
            "FechaInicioUltimaAsignacion": (
                ultima.get("FechaInicio") if ultima else None
            ),
            "FechaFinUltimaAsignacion": (
                ultima.get("FechaFin") if ultima else None
            ),
        })

        return resultado

    # =====================================================
    # INSERTAR ASIGNACIÓN GLOBAL
    # =====================================================

    def _insertar_asignacion(
        self,
        conn,
        id_padron,
        id_vehiculo,
        datos,
        tipo_padron="TURISTICO",
    ):
        self._config(tipo_padron)

        consulta_validar_propiedad = text("""
            SELECT 1
            FROM dbo.TipoPropiedad
            WHERE IdTipoPropiedad = :id
                AND Estado = 1;
        """)

        consulta_validar_documento = text("""
            SELECT 1
            FROM dbo.TipoDocumentoAutorizacion
            WHERE IdTipoDocumentoAutorizacion = :id
                AND Estado = 1;
        """)

        id_tipo_propiedad = datos["id_tipo_propiedad"]
        id_tipo_documento = datos["id_tipo_documento_autorizacion"]

        if not conn.execute(
            consulta_validar_propiedad,
            {"id": id_tipo_propiedad},
        ).first():
            raise ValueError(
                "El tipo de propiedad seleccionado no existe o está inactivo."
            )

        if not conn.execute(
            consulta_validar_documento,
            {"id": id_tipo_documento},
        ).first():
            raise ValueError(
                "El tipo de documento de autorización no existe o está inactivo."
            )

        consulta_insertar = text("""
            INSERT INTO dbo.PadronVehiculo (
                IdPadron,
                IdVehiculo,
                IdTipoPropiedad,
                TituloHabilitante,
                FechaExpedicion,
                FechaVencimiento,
                IdTipoDocumentoAutorizacion,
                NumeroAutorizacion,
                Observacion,
                EstadoAsignacion
            )
            OUTPUT INSERTED.IdPadronVehiculo
            VALUES (
                :id_padron,
                :id_vehiculo,
                :id_tipo_propiedad,
                :titulo_habilitante,
                :fecha_expedicion,
                :fecha_vencimiento,
                :id_tipo_documento_autorizacion,
                :numero_autorizacion,
                :observacion,
                'ACTIVO'
            );
        """)

        resultado = conn.execute(
            consulta_insertar,
            {
                "id_padron": id_padron,
                "id_vehiculo": id_vehiculo,
                "id_tipo_propiedad": id_tipo_propiedad,
                "titulo_habilitante": datos["titulo_habilitante"],
                "fecha_expedicion": datos["fecha_expedicion"],
                "fecha_vencimiento": datos["fecha_vencimiento"],
                "id_tipo_documento_autorizacion": id_tipo_documento,
                "numero_autorizacion": datos["numero_autorizacion"],
                "observacion": (
                    datos.get("observacion_asignacion")
                    or datos.get("observacion")
                ),
            },
        )

        return resultado.scalar_one()

    # =====================================================
    # CREAR VEHÍCULO NUEVO Y ASIGNAR
    # =====================================================

    def crear_vehiculo_en_padron(
        self,
        id_padron,
        datos,
        id_usuario,
        tipo_padron="TURISTICO",
    ):
        tipo = self._normalizar_tipo_bd(tipo_padron)
        self._config(tipo)

        with engine.begin() as conn:
            padron = self._obtener_padron_bloqueado(
                conn,
                id_padron,
                tipo,
            )

            if not padron:
                raise ValueError(
                    "El padrón seleccionado no existe o no corresponde al tipo indicado."
                )

            if not padron["Estado"]:
                raise ValueError(
                    "No se puede asignar un vehículo a un padrón inactivo."
                )

            placa = str(datos["placa"]).strip().upper()

            # Bloqueo para evitar registros simultáneos de la misma placa.
            existente = conn.execute(
                text("""
                    SELECT IdVehiculo
                    FROM dbo.Vehiculo WITH (UPDLOCK, HOLDLOCK)
                    WHERE Placa = :placa;
                """),
                {"placa": placa},
            ).first()

            if existente:
                raise ValueError(
                    "La placa ya se encuentra registrada."
                )

            insertar_vehiculo = text("""
                INSERT INTO dbo.Vehiculo (
                    Placa,
                    AnioFabricacion,
                    AnioModificacion,
                    NumeroAsientos,
                    NumeroPasajeros,
                    Observaciones
                )
                OUTPUT INSERTED.IdVehiculo
                VALUES (
                    :placa,
                    :anio_fabricacion,
                    :anio_modificacion,
                    :numero_asientos,
                    :numero_pasajeros,
                    :observaciones
                );
            """)

            id_vehiculo = conn.execute(
                insertar_vehiculo,
                {
                    "placa": placa,
                    "anio_fabricacion": datos.get("anio_fabricacion"),
                    "anio_modificacion": datos.get("anio_modificacion"),
                    "numero_asientos": datos.get("numero_asientos"),
                    "numero_pasajeros": datos.get("numero_pasajeros"),
                    "observaciones": datos.get("observaciones"),
                },
            ).scalar_one()

            id_asignacion = self._insertar_asignacion(
                conn,
                id_padron,
                id_vehiculo,
                datos["asignacion"],
                tipo,
            )

            snapshot = self._snapshot(
                conn,
                id_vehiculo,
                id_asignacion,
                tipo,
            )

            self._guardar_historial(
                conn=conn,
                id_vehiculo=id_vehiculo,
                id_padron=id_padron,
                id_asignacion=id_asignacion,
                tipo_movimiento="ASIGNACION",
                datos_anteriores=None,
                datos_nuevos=snapshot,
                observacion=datos.get("observaciones"),
                id_usuario=id_usuario,
            )

            return {
                "id_vehiculo": id_vehiculo,
                "id_asignacion": id_asignacion,
                "placa": placa,
                "tipo_padron": tipo,
            }

    # =====================================================
    # CONSULTAR DATOS DEL VEHÍCULO
    # =====================================================

    def obtener_datos_vehiculo(self, id_vehiculo):
        consulta = text("""
            SELECT
                IdVehiculo AS id_vehiculo,
                Placa AS placa,
                AnioFabricacion AS anio_fabricacion,
                AnioModificacion AS anio_modificacion,
                NumeroAsientos AS numero_asientos,
                NumeroPasajeros AS numero_pasajeros,
                Observaciones AS observaciones
            FROM dbo.Vehiculo
            WHERE IdVehiculo = :id_vehiculo;
        """)

        with engine.connect() as conn:
            return self._fila_dict(
                conn.execute(
                    consulta,
                    {"id_vehiculo": id_vehiculo},
                )
            )

    # =====================================================
    # ASIGNAR VEHÍCULO EXISTENTE
    # =====================================================

    def asignar_vehiculo_existente(
        self,
        id_padron,
        id_vehiculo,
        datos_asignacion,
        id_usuario,
        datos_vehiculo=None,
        tipo_padron="TURISTICO",
    ):
        tipo = self._normalizar_tipo_bd(tipo_padron)
        self._config(tipo)

        with engine.begin() as conn:
            padron = self._obtener_padron_bloqueado(
                conn,
                id_padron,
                tipo,
            )

            if not padron:
                raise ValueError(
                    "El padrón seleccionado no existe o no corresponde al tipo indicado."
                )

            if not padron["Estado"]:
                raise ValueError(
                    "No se puede asignar un vehículo a un padrón inactivo."
                )

            # Bloquear primero el vehículo para respetar el orden
            # de bloqueo usado por las operaciones globales.
            vehiculo = conn.execute(
                text("""
                    SELECT IdVehiculo
                    FROM dbo.Vehiculo WITH (UPDLOCK, HOLDLOCK)
                    WHERE IdVehiculo = :id_vehiculo;
                """),
                {"id_vehiculo": id_vehiculo},
            ).first()

            if not vehiculo:
                raise ValueError(
                    "El vehículo seleccionado no existe."
                )

            asignacion_activa = self._buscar_asignacion_activa_global(
                conn,
                id_vehiculo,
            )

            if asignacion_activa:
                tipo_activo = asignacion_activa.get("TipoPadron")
                raise ValueError(
                    f"El vehículo ya tiene una asignación activa en el padrón {tipo_activo}."
                )

            ultima = self._obtener_ultima_asignacion_global(
                conn,
                id_vehiculo,
            )

            if ultima:
                snapshot_anterior = self._snapshot(
                    conn,
                    id_vehiculo,
                    ultima["IdAsignacion"],
                    ultima.get("TipoPadron") or tipo,
                )
            else:
                snapshot_anterior = self._snapshot_vehiculo(
                    conn,
                    id_vehiculo,
                )

            if datos_vehiculo:
                campos_permitidos = {
                    "anio_fabricacion": "AnioFabricacion",
                    "anio_modificacion": "AnioModificacion",
                    "numero_asientos": "NumeroAsientos",
                    "numero_pasajeros": "NumeroPasajeros",
                    "observaciones": "Observaciones",
                }

                valores = {
                    clave: valor
                    for clave, valor in datos_vehiculo.items()
                    if clave in campos_permitidos
                }

                if valores:
                    asignaciones_sql = ", ".join(
                        f"{campos_permitidos[clave]} = :{clave}"
                        for clave in valores
                    )

                    conn.execute(
                        text(f"""
                            UPDATE dbo.Vehiculo
                            SET {asignaciones_sql},
                                FechaActualizacion = SYSDATETIME()
                            WHERE IdVehiculo = :id_vehiculo;
                        """),
                        {
                            **valores,
                            "id_vehiculo": id_vehiculo,
                        },
                    )

            id_asignacion = self._insertar_asignacion(
                conn,
                id_padron,
                id_vehiculo,
                datos_asignacion,
                tipo,
            )

            snapshot_nuevo = self._snapshot(
                conn,
                id_vehiculo,
                id_asignacion,
                tipo,
            )

            movimiento = "REASIGNACION" if ultima else "ASIGNACION"

            observacion_historial = (
                datos_asignacion.get("observacion_asignacion")
                or datos_asignacion.get("observacion")
            )

            self._guardar_historial(
                conn=conn,
                id_vehiculo=id_vehiculo,
                id_padron=id_padron,
                id_asignacion=id_asignacion,
                tipo_movimiento=movimiento,
                datos_anteriores=snapshot_anterior,
                datos_nuevos=snapshot_nuevo,
                observacion=observacion_historial,
                id_usuario=id_usuario,
            )

            return {
                "id_vehiculo": id_vehiculo,
                "id_asignacion": id_asignacion,
                "placa": snapshot_nuevo["placa"],
                "tipo_padron": tipo,
            }

    # =====================================================
    # DAR DE BAJA ASIGNACIÓN
    # =====================================================

    def dar_baja_vehiculo(
        self,
        id_padron,
        id_asignacion,
        observacion,
        id_usuario,
        tipo_padron="TURISTICO",
    ):
        tipo = self._normalizar_tipo_bd(tipo_padron)
        self._config(tipo)

        with engine.begin() as conn:
            # Primero se identifica el vehículo asociado.
            referencia = conn.execute(
                text("""
                    SELECT IdVehiculo
                    FROM dbo.PadronVehiculo
                    WHERE IdPadron = :id_padron
                        AND IdPadronVehiculo = :id_asignacion;
                """),
                {
                    "id_padron": id_padron,
                    "id_asignacion": id_asignacion,
                },
            ).first()

            if not referencia:
                return None

            id_vehiculo = referencia[0]

            # Bloquear primero el vehículo.
            conn.execute(
                text("""
                    SELECT IdVehiculo
                    FROM dbo.Vehiculo WITH (UPDLOCK, HOLDLOCK)
                    WHERE IdVehiculo = :id_vehiculo;
                """),
                {"id_vehiculo": id_vehiculo},
            ).first()

            # Después se bloquea la asignación.
            asignacion = self._fila_dict(
                conn.execute(
                    text("""
                        SELECT
                            IdPadronVehiculo,
                            IdPadron,
                            IdVehiculo,
                            EstadoAsignacion
                        FROM dbo.PadronVehiculo WITH (UPDLOCK, HOLDLOCK)
                        WHERE IdPadron = :id_padron
                            AND IdPadronVehiculo = :id_asignacion;
                    """),
                    {
                        "id_padron": id_padron,
                        "id_asignacion": id_asignacion,
                    },
                )
            )

            if not asignacion:
                return None

            if asignacion["EstadoAsignacion"] != "ACTIVO":
                raise ValueError(
                    "La asignación del vehículo ya se encuentra dada de baja."
                )

            snapshot_anterior = self._snapshot(
                conn,
                id_vehiculo,
                id_asignacion,
                tipo,
            )

            conn.execute(
                text("""
                    UPDATE dbo.PadronVehiculo
                    SET
                        EstadoAsignacion = 'BAJA',
                        FechaFin = CONVERT(DATE, SYSDATETIME()),
                        Observacion = COALESCE(
                            :observacion,
                            Observacion
                        ),
                        FechaActualizacion = SYSDATETIME()
                    WHERE IdPadronVehiculo = :id_asignacion
                        AND IdPadron = :id_padron;
                """),
                {
                    "observacion": observacion,
                    "id_asignacion": id_asignacion,
                    "id_padron": id_padron,
                },
            )

            snapshot_nuevo = self._snapshot(
                conn,
                id_vehiculo,
                id_asignacion,
                tipo,
            )

            self._guardar_historial(
                conn=conn,
                id_vehiculo=id_vehiculo,
                id_padron=id_padron,
                id_asignacion=id_asignacion,
                tipo_movimiento="BAJA",
                datos_anteriores=snapshot_anterior,
                datos_nuevos=snapshot_nuevo,
                observacion=observacion,
                id_usuario=id_usuario,
            )

            return {
                "id_vehiculo": id_vehiculo,
                "id_padron": id_padron,
                "id_asignacion": id_asignacion,
                "placa": snapshot_nuevo["placa"],
                "estado_asignacion": "BAJA",
                "tipo_padron": tipo,
            }

    # =====================================================
    # HISTORIAL DE UN VEHÍCULO
    # =====================================================

    def obtener_historial(self, id_vehiculo):
        consulta = text("""
            SELECT
                IdHistorial AS id_historial,
                IdVehiculo AS id_vehiculo,
                Placa AS placa,
                IdPadron AS id_padron,
                CodigoPadron AS codigo_padron,
                IdAsignacion AS id_asignacion,
                TipoPadron AS tipo_padron,
                TipoMovimiento AS tipo_movimiento,
                DatosAnteriores AS datos_anteriores,
                DatosNuevos AS datos_nuevos,
                Observacion AS observacion,
                IdUsuario AS id_usuario,
                FechaMovimiento AS fecha_movimiento
            FROM dbo.vw_HistorialVehiculo
            WHERE IdVehiculo = :id_vehiculo
            ORDER BY
                FechaMovimiento DESC,
                IdHistorial DESC;
        """)

        with engine.connect() as conn:
            filas = conn.execute(
                consulta,
                {"id_vehiculo": id_vehiculo},
            ).mappings().all()

        historial = []

        for fila in filas:
            item = dict(fila)

            item["tipo_padron"] = self._normalizar_tipo_bd(
                item.get("tipo_padron")
            )

            for campo in ("datos_anteriores", "datos_nuevos"):
                valor = item.get(campo)

                if isinstance(valor, str) and valor.strip():
                    try:
                        item[campo] = json.loads(valor)
                    except (json.JSONDecodeError, TypeError):
                        item[campo] = None
                elif not valor:
                    item[campo] = None

            historial.append(item)

        return historial

    def obtener_historial_por_placa(self, placa):
        datos = self.buscar_vehiculo_por_placa(placa)

        if not datos:
            return None

        vehiculo = {
            "id_vehiculo": datos["IdVehiculo"],
            "placa": datos["Placa"],
            "anio_fabricacion": datos["AnioFabricacion"],
            "anio_modificacion": datos["AnioModificacion"],
            "numero_asientos": datos["NumeroAsientos"],
            "numero_pasajeros": datos["NumeroPasajeros"],
            "observaciones": datos["Observaciones"],
        }

        historial = self.obtener_historial(
            datos["IdVehiculo"]
        )

        return {
            "vehiculo": vehiculo,
            "historial": historial,
        }
