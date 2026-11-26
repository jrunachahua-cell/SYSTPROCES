"""
=========================================================
Schemas de Reportes

Responsabilidad:
- Validar filtros recibidos para los reportes.
- Definir estructuras de respuesta.
=========================================================
"""

from datetime import datetime, date
from pydantic import BaseModel


# =====================================================
# FILTROS REPORTE BAJA DE NÓMINA
# =====================================================

class ReporteBajaNominaFiltros(BaseModel):

    fecha_desde: date | None = None

    fecha_hasta: date | None = None

    estado: str | None = None

    id_empresa: int | None = None

    id_usuario: int | None = None
# =====================================================
# RESPUESTA REPORTE BAJA DE NÓMINA
# =====================================================


class ReporteBajaNominaResponse(BaseModel):

    id_baja_nomina: int

    numero_recepcion: str | None = None

    expediente: str

    nombres: str

    dni: str | None = None

    correo_destinatario: str | None = None

    proveido: str | None = None

    fecha_proveido: date | None = None

    id_empresa: int | None = None

    empresa_ruc: str | None = None

    empresa_razon_social: str | None = None

    empresa_nombre_comercial: str | None = None

    id_usuario: int

    usuario: str | None = None

    estado: str

    fecha_creacion: datetime | None = None
# =====================================================
# FILTROS REPORTE TARJETAS TUC
# =====================================================


class ReporteTarjetaTUCFiltros(BaseModel):
    anio: int | None = None
    id_condicion_tarjeta: int | None = None


# =====================================================
# RESPUESTA REPORTE TARJETAS TUC
# =====================================================

class ReporteTarjetaTUCResponse(BaseModel):
    id_tarjeta_tuc: int
    serie: str
    placa: str
    fecha: date
    empresa_ruc: str
    empresa_razon_social: str
    tipo_servicio: str
    condicion_tarjeta: str
    error_impresion: str | None = None
