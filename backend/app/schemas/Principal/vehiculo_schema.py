
from datetime import date, datetime
from typing import Any, Literal

from pydantic import (
    BaseModel,
    Field,
    field_validator,
    model_validator,
)


TIPOS_PADRON = Literal[
    "REGULAR",
    "TRABAJADORES",
    "TURISTICO",
    "AUTO_COLECTIVO",
    "PRIVADO",
]


# =====================================================
# DATOS DE LA ASIGNACIÓN
# =====================================================

class DatosAsignacionVehiculo(BaseModel):
    id_tipo_propiedad: int = Field(gt=0)
    titulo_habilitante: str = Field(min_length=1, max_length=100)
    fecha_expedicion: date
    fecha_vencimiento: date
    id_tipo_documento_autorizacion: int = Field(gt=0)
    numero_autorizacion: str = Field(min_length=1, max_length=100)
    observacion_asignacion: str | None = Field(
        default=None,
        max_length=1000,
    )

    @field_validator(
        "titulo_habilitante",
        "numero_autorizacion",
        mode="before",
    )
    @classmethod
    def limpiar_texto(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("observacion_asignacion")
    @classmethod
    def limpiar_observacion(cls, value):
        if isinstance(value, str):
            return value.strip() or None
        return value

    @model_validator(mode="after")
    def validar_fechas(self):
        if self.fecha_vencimiento < self.fecha_expedicion:
            raise ValueError(
                "La fecha de vencimiento no puede ser anterior "
                "a la fecha de expedición."
            )
        return self


# =====================================================
# DATOS GENERALES DEL VEHÍCULO
# =====================================================

class DatosVehiculoBase(BaseModel):
    placa: str = Field(min_length=5, max_length=10)

    anio_fabricacion: int | None = Field(
        default=None,
        ge=1950,
        le=2100,
    )
    anio_modificacion: int | None = Field(
        default=None,
        ge=1950,
        le=2100,
    )

    numero_asientos: int | None = Field(
        default=None,
        gt=0,
    )
    numero_pasajeros: int | None = Field(
        default=None,
        ge=0,
    )

    observaciones: str | None = Field(
        default=None,
        max_length=1000,
    )

    @field_validator("placa")
    @classmethod
    def normalizar_placa(cls, value):
        return value.strip().upper()

    @field_validator("observaciones")
    @classmethod
    def limpiar_observaciones(cls, value):
        if isinstance(value, str):
            return value.strip() or None
        return value

    @model_validator(mode="after")
    def validar_datos_vehiculo(self):
        if (
            self.anio_fabricacion is None
            and self.anio_modificacion is None
        ):
            raise ValueError(
                "Debe ingresar el año de fabricación "
                "o el año de modificación."
            )

        if (
            self.anio_fabricacion is not None
            and self.anio_modificacion is not None
        ):
            if self.anio_modificacion < self.anio_fabricacion:
                raise ValueError(
                    "El año de modificación no puede ser anterior "
                    "al año de fabricación."
                )

            if self.anio_modificacion > self.anio_fabricacion + 1:
                raise ValueError(
                    "El año de modificación no puede superar "
                    "en más de un año al año de fabricación."
                )

        if (
            self.numero_asientos is not None
            and self.numero_pasajeros is not None
            and self.numero_pasajeros >= self.numero_asientos
        ):
            raise ValueError(
                "El número de pasajeros debe ser menor "
                "al número de asientos."
            )

        return self


# =====================================================
# CREAR VEHÍCULO NUEVO
# =====================================================

class VehiculoCreate(DatosVehiculoBase):
    asignacion: DatosAsignacionVehiculo


# =====================================================
# ACTUALIZAR VEHÍCULO EXISTENTE
# =====================================================

class DatosVehiculoActualizar(BaseModel):
    """
    Actualización parcial de un vehículo existente.

    Los campos omitidos conservan sus valores actuales.
    La placa no se modifica durante una reasignación.
    """

    anio_fabricacion: int | None = Field(
        default=None,
        ge=1950,
        le=2100,
    )
    anio_modificacion: int | None = Field(
        default=None,
        ge=1950,
        le=2100,
    )

    numero_asientos: int | None = Field(
        default=None,
        gt=0,
    )
    numero_pasajeros: int | None = Field(
        default=None,
        ge=0,
    )

    observaciones: str | None = Field(
        default=None,
        max_length=1000,
    )

    @field_validator("observaciones")
    @classmethod
    def limpiar_observaciones(cls, value):
        if isinstance(value, str):
            return value.strip() or None
        return value

    @model_validator(mode="after")
    def validar_campos_enviados(self):
        if (
            self.anio_fabricacion is not None
            and self.anio_modificacion is not None
        ):
            if self.anio_modificacion < self.anio_fabricacion:
                raise ValueError(
                    "El año de modificación no puede ser anterior "
                    "al año de fabricación."
                )

            if self.anio_modificacion > self.anio_fabricacion + 1:
                raise ValueError(
                    "El año de modificación no puede superar "
                    "en más de un año al año de fabricación."
                )

        if (
            self.numero_asientos is not None
            and self.numero_pasajeros is not None
            and self.numero_pasajeros >= self.numero_asientos
        ):
            raise ValueError(
                "El número de pasajeros debe ser menor "
                "al número de asientos."
            )

        return self


# =====================================================
# SOLICITUDES
# =====================================================

class VehiculoEnPadronCreate(BaseModel):
    id_padron: int = Field(gt=0)
    vehiculo: VehiculoCreate


class VehiculoExistenteEnPadronCreate(BaseModel):
    id_padron: int = Field(gt=0)
    id_vehiculo: int = Field(gt=0)
    vehiculo: DatosVehiculoActualizar | None = None
    asignacion: DatosAsignacionVehiculo


# =====================================================
# BAJA
# =====================================================

class VehiculoBajaRequest(BaseModel):
    observacion: str | None = Field(
        default=None,
        max_length=1000,
    )

    @field_validator("observacion")
    @classmethod
    def limpiar_observacion(cls, value):
        if isinstance(value, str):
            return value.strip() or None
        return value


# =====================================================
# RESPUESTAS
# =====================================================

class VehiculoBusquedaResponse(BaseModel):
    resultado: Literal[
        "NUEVO_VEHICULO",
        "HISTORIAL_ENCONTRADO",
        "VEHICULO_OCUPADO",
    ]

    mensaje: str
    vehiculo: dict[str, Any] | None = None
    padron: dict[str, Any] | None = None
    asignacion: dict[str, Any] | None = None
    datos_anteriores: dict[str, Any] | None = None


class VehiculoRegistroResponse(BaseModel):
    mensaje: str
    id_vehiculo: int
    id_asignacion: int
    placa: str
    estado_asignacion: str
    tipo_padron: TIPOS_PADRON


class VehiculoBajaResponse(BaseModel):
    mensaje: str
    placa: str
    id_vehiculo: int
    id_padron: int
    id_asignacion: int
    estado_asignacion: str
    tipo_padron: TIPOS_PADRON


class VehiculoHistorialItem(BaseModel):
    id_historial: int
    tipo_movimiento: str
    fecha_movimiento: datetime
    observacion: str | None = None
    id_usuario: int | None = None
    id_padron: int | None = None
    id_asignacion: int | None = None
    tipo_padron: str | None = None
    datos_anteriores: dict[str, Any] | None = None
    datos_nuevos: dict[str, Any] | None = None


class VehiculoHistorialResponse(BaseModel):
    vehiculo: dict[str, Any]
    historial: list[VehiculoHistorialItem]
