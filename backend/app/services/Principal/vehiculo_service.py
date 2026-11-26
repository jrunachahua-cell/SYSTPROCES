
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.repositories.Principal.vehiculo_repository import VehiculoRepository


class VehiculoService:

    def __init__(self):
        self.repository = VehiculoRepository()

    # =====================================================
    # UTILIDADES
    # =====================================================

    @staticmethod
    def _datos_modelo(solicitud):
        return (
            solicitud.model_dump(exclude_unset=True)
            if hasattr(solicitud, "model_dump")
            else dict(solicitud)
        )

    @staticmethod
    def _normalizar_tipo_padron(tipo_padron="TURISTICO"):
        tipo = str(tipo_padron or "TURISTICO").strip().upper()
        tipo = tipo.replace("-", "_").replace(" ", "_")

        if tipo not in VehiculoRepository.PADRONES:
            raise ValueError(
                f"El tipo de padrón '{tipo_padron}' no está disponible."
            )

        return tipo

    # =====================================================
    # VALIDACIONES
    # =====================================================

    @staticmethod
    def _validar_datos_vehiculo(datos, existentes=None):
        """
        Valida el estado final del vehículo.

        Combina los datos existentes con los cambios enviados.
        Los años son opcionales individualmente, pero al menos
        uno debe tener valor.

        Asientos y pasajeros son opcionales.
        """

        finales = dict(existentes or {})
        finales.update(datos or {})

        fabricacion = finales.get("anio_fabricacion")
        modificacion = finales.get("anio_modificacion")
        asientos = finales.get("numero_asientos")
        pasajeros = finales.get("numero_pasajeros")

        if fabricacion is None and modificacion is None:
            raise ValueError(
                "Debe ingresar el año de fabricación o el año de modificación."
            )

        for nombre, valor in (
            ("fabricación", fabricacion),
            ("modificación", modificacion),
        ):
            if valor is not None and not 1950 <= valor <= 2100:
                raise ValueError(
                    f"El año de {nombre} debe estar entre 1950 y 2100."
                )

        if fabricacion is not None and modificacion is not None:
            if modificacion < fabricacion:
                raise ValueError(
                    "El año de modificación no puede ser menor que el año de fabricación."
                )

            if modificacion > fabricacion + 1:
                raise ValueError(
                    "El año de modificación no puede superar en más de un año al año de fabricación."
                )

        if asientos is not None and asientos <= 0:
            raise ValueError(
                "El número de asientos debe ser mayor que cero."
            )

        if pasajeros is not None and pasajeros < 0:
            raise ValueError(
                "El número de pasajeros no puede ser negativo."
            )

        if (
            asientos is not None
            and pasajeros is not None
            and pasajeros >= asientos
        ):
            raise ValueError(
                "El número de pasajeros debe ser menor que el número de asientos."
            )

    # =====================================================
    # TRADUCIR ERRORES SQL
    # =====================================================

    @staticmethod
    def _traducir_integridad(error):
        mensaje = str(error.orig).lower()

        # Índice global: un vehículo solo puede tener
        # una asignación activa entre todas las modalidades.
        if "ux_padronvehiculo_activo_global" in mensaje:
            return (
                "El vehículo ya tiene una asignación activa "
                "en otro padrón o modalidad."
            )

        if "uq_vehiculo_placa" in mensaje or "placa" in mensaje:
            return "La placa ya se encuentra registrada."

        if "foreign key" in mensaje or "conflicted" in mensaje:
            return (
                "Uno de los datos seleccionados no existe "
                "o no está disponible."
            )

        if "check constraint" in mensaje or "ck_vehiculo" in mensaje:
            return (
                "Los datos del vehículo no cumplen "
                "las reglas de validación."
            )

        return (
            "No se pudo guardar la operación "
            "por una restricción de integridad."
        )

    # =====================================================
    # BUSCAR VEHÍCULO POR PLACA
    # =====================================================

    def buscar_vehiculo_por_placa(self, placa):
        try:
            datos = self.repository.buscar_vehiculo_por_placa(placa)

            if not datos:
                return {
                    "resultado": "NUEVO_VEHICULO",
                    "mensaje": (
                        "La placa no está registrada. "
                        "Puede registrar un vehículo nuevo."
                    ),
                    "vehiculo": None,
                    "padron": None,
                    "asignacion": None,
                    "datos_anteriores": None,
                }

            vehiculo = {
                "id_vehiculo": datos["IdVehiculo"],
                "placa": datos["Placa"],
                "anio_fabricacion": datos["AnioFabricacion"],
                "anio_modificacion": datos["AnioModificacion"],
                "numero_asientos": datos["NumeroAsientos"],
                "numero_pasajeros": datos["NumeroPasajeros"],
                "observaciones": datos["Observaciones"],
            }

            if datos.get("IdAsignacionActiva"):
                tipo = self._normalizar_tipo_padron(
                    datos["TipoPadronActivo"]
                )

                padron = {
                    "tipo_padron": tipo,
                    "id_padron": datos["IdPadronActivo"],
                    "codigo_nuevo": datos["CodigoNuevo"],
                    "codigo_anterior": datos["CodigoAnterior"],
                    "numero_autorizacion": datos["NumeroAutorizacionPadron"],
                    "fecha_emision": datos["FechaEmision"],
                    "fecha_vigencia": datos["FechaVigencia"],
                    "id_empresa": datos["IdEmpresa"],
                    "razon_social": datos["RazonSocial"],
                    "estado": datos["EstadoPadron"],
                }

                asignacion = {
                    "id_asignacion": datos["IdAsignacionActiva"],
                    "tipo_padron": tipo,
                    "id_tipo_propiedad": datos["IdTipoPropiedad"],
                    "tipo_propiedad": datos["NombreTipoPropiedad"],
                    "titulo_habilitante": datos["TituloHabilitante"],
                    "fecha_expedicion": datos["FechaExpedicion"],
                    "fecha_vencimiento": datos["FechaVencimiento"],
                    "id_tipo_documento_autorizacion": (
                        datos["IdTipoDocumentoAutorizacion"]
                    ),
                    "tipo_documento_autorizacion": (
                        datos["NombreTipoDocumento"]
                    ),
                    "numero_autorizacion": datos["NumeroAutorizacion"],
                    "fecha_inicio": datos["FechaInicio"],
                    "fecha_fin": datos["FechaFin"],
                    "estado_asignacion": datos["EstadoAsignacion"],
                    "observacion": datos["ObservacionAsignacion"],
                }

                return {
                    "resultado": "VEHICULO_OCUPADO",
                    "mensaje": (
                        f"El vehículo ya está asignado al padrón "
                        f"{tipo}: {datos['NumeroAutorizacionPadron']}."
                    ),
                    "vehiculo": vehiculo,
                    "padron": padron,
                    "asignacion": asignacion,
                    "datos_anteriores": None,
                }

            return {
                "resultado": "HISTORIAL_ENCONTRADO",
                "mensaje": (
                    "El vehículo existe y no tiene una asignación activa. "
                    "Puede asignarlo a un padrón."
                ),
                "vehiculo": vehiculo,
                "padron": None,
                "asignacion": None,
                "datos_anteriores": {
                    "tipo_padron": datos.get("TipoUltimoPadron"),
                    "id_padron": datos.get("IdUltimoPadron"),
                    "estado_asignacion": datos.get(
                        "EstadoUltimaAsignacion"
                    ),
                    "fecha_inicio": datos.get(
                        "FechaInicioUltimaAsignacion"
                    ),
                    "fecha_fin": datos.get(
                        "FechaFinUltimaAsignacion"
                    ),
                },
            }

        except ValueError:
            raise
        except SQLAlchemyError as error:
            raise RuntimeError(
                "No fue posible buscar el vehículo."
            ) from error

    # =====================================================
    # CREAR VEHÍCULO NUEVO Y ASIGNAR
    # =====================================================

    def crear_vehiculo_en_padron(
        self,
        solicitud,
        id_usuario,
        tipo_padron,
    ):
        tipo_padron = self._normalizar_tipo_padron(tipo_padron)
        datos = self._datos_modelo(solicitud)

        vehiculo = dict(datos["vehiculo"])
        asignacion = vehiculo.pop("asignacion")

        self._validar_datos_vehiculo(vehiculo)

        try:
            resultado = self.repository.crear_vehiculo_en_padron(
                datos["id_padron"],
                {
                    **vehiculo,
                    "asignacion": asignacion,
                },
                id_usuario,
                tipo_padron,
            )

            return {
                "mensaje": "Vehículo registrado y asignado correctamente.",
                **resultado,
                "estado_asignacion": "ACTIVO",
            }

        except ValueError:
            raise
        except IntegrityError as error:
            raise ValueError(
                self._traducir_integridad(error)
            ) from error
        except SQLAlchemyError as error:
            raise RuntimeError(
                "No fue posible registrar y asignar el vehículo."
            ) from error

    # =====================================================
    # ASIGNAR VEHÍCULO EXISTENTE
    # =====================================================

    def asignar_vehiculo_existente(
        self,
        solicitud,
        id_usuario,
        tipo_padron,
    ):
        tipo_padron = self._normalizar_tipo_padron(tipo_padron)
        datos = self._datos_modelo(solicitud)

        datos_vehiculo = datos.get("vehiculo") or None

        try:
            if datos_vehiculo:
                actuales = self.repository.obtener_datos_vehiculo(
                    datos["id_vehiculo"]
                )

                if not actuales:
                    raise ValueError(
                        "El vehículo seleccionado no existe."
                    )

                self._validar_datos_vehiculo(
                    datos_vehiculo,
                    actuales,
                )

            resultado = self.repository.asignar_vehiculo_existente(
                datos["id_padron"],
                datos["id_vehiculo"],
                datos["asignacion"],
                id_usuario,
                datos_vehiculo,
                tipo_padron,
            )

            return {
                "mensaje": (
                    "Vehículo actualizado y reasignado correctamente."
                    if datos_vehiculo
                    else "Vehículo existente asignado correctamente."
                ),
                **resultado,
                "estado_asignacion": "ACTIVO",
            }

        except ValueError:
            raise
        except IntegrityError as error:
            raise ValueError(
                self._traducir_integridad(error)
            ) from error
        except SQLAlchemyError as error:
            raise RuntimeError(
                "No fue posible asignar el vehículo existente."
            ) from error

    # =====================================================
    # DAR DE BAJA ASIGNACIÓN
    # =====================================================

    def dar_baja_vehiculo(
        self,
        placa,
        observacion,
        id_usuario,
        tipo_padron=None,
    ):
        try:
            datos = self.repository.buscar_vehiculo_por_placa(placa)

            if not datos:
                raise ValueError(
                    "No existe un vehículo registrado con esa placa."
                )

            if not datos.get("IdAsignacionActiva"):
                raise ValueError(
                    "El vehículo no tiene una asignación activa."
                )

            tipo_activo = self._normalizar_tipo_padron(
                datos["TipoPadronActivo"]
            )

            tipo = self._normalizar_tipo_padron(
                tipo_padron or tipo_activo
            )

            if tipo != tipo_activo:
                raise ValueError(
                    f"La asignación activa del vehículo pertenece "
                    f"al padrón {tipo_activo}."
                )

            resultado = self.repository.dar_baja_vehiculo(
                datos["IdPadronActivo"],
                datos["IdAsignacionActiva"],
                observacion,
                id_usuario,
                tipo,
            )

            if not resultado:
                raise ValueError(
                    "No se encontró la asignación activa del vehículo."
                )

            return {
                "mensaje": (
                    f"La asignación {tipo.lower()} "
                    "fue dada de baja correctamente."
                ),
                **resultado,
            }

        except ValueError:
            raise
        except IntegrityError as error:
            raise ValueError(
                self._traducir_integridad(error)
            ) from error
        except SQLAlchemyError as error:
            raise RuntimeError(
                "No fue posible dar de baja la asignación."
            ) from error

    # =====================================================
    # HISTORIAL POR PLACA
    # =====================================================

    def obtener_historial_por_placa(self, placa):
        try:
            resultado = self.repository.obtener_historial_por_placa(
                placa
            )

            if not resultado:
                raise ValueError(
                    "No existe un vehículo registrado con esa placa."
                )

            return resultado

        except ValueError:
            raise
        except SQLAlchemyError as error:
            raise RuntimeError(
                "No fue posible obtener el historial del vehículo."
            ) from error
