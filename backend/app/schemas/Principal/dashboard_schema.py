
"""
=========================================================
SCHEMAS DEL DASHBOARD
=========================================================
"""

from typing import Optional

from pydantic import BaseModel, Field


# =========================================================
# RESUMEN GENERAL DEL DASHBOARD
# =========================================================

class DashboardResumenGeneral(BaseModel):

    usuarios_activos: int = Field(..., ge=0)

    empresas_activas: int = Field(..., ge=0)

    bajas_nomina: int = Field(..., ge=0)

    codigos_empresa_activos: int = Field(..., ge=0)

    padrones_vehiculares_activos: int = Field(..., ge=0)

    tarjetas_tuc_registradas: int = Field(..., ge=0)

# =========================================================
# ESTADO DEL SISTEMA
# =========================================================


class DashboardEstadoSistema(BaseModel):
    api: str
    sql_server: str
    jwt: str
    usuarios: Optional[int] = Field(default=None, ge=0)
    respuesta_ms: int = Field(..., ge=0)

# =========================================================
# PROVINCIA Y TOTAL DE EMPRESAS ACTIVAS
# =========================================================


class DashboardEmpresasPorProvincia(BaseModel):
    id_departamento: int
    departamento: str
    id_provincia: int
    provincia: str
    total_empresas: int = Field(..., ge=0)

# =========================================================
# RESUMEN GENERAL
# =========================================================


class DashboardEmpresasActivasResponse(BaseModel):
    total_empresas_activas: int = Field(..., ge=0)
    provincias: list[DashboardEmpresasPorProvincia]

# =========================================================
# EMPRESA ACTIVA
# =========================================================


class DashboardEmpresaActivaItem(BaseModel):
    id_empresa: int
    departamento: str
    provincia: str
    ruc: Optional[str] = None
    razon_social: str

# =========================================================
# DETALLE POR PROVINCIA
# =========================================================


class DashboardEmpresasActivasDetalle(BaseModel):
    id_departamento: int
    departamento: str
    id_provincia: int
    provincia: str
    total_empresas: int = Field(..., ge=0)
    empresas: list[DashboardEmpresaActivaItem]
# =========================================================
# CÓDIGOS ACTIVOS POR TIPO DE SERVICIO *
# =========================================================


class DashboardCodigosPorTipoItem(BaseModel):

    id_tipo_servicio: int

    tipo_servicio: str

    total_codigos: int = Field(..., ge=0)


class DashboardCodigosPorTipoResponse(BaseModel):

    total_codigos_activos: int = Field(..., ge=0)

    tipos_servicio: list[DashboardCodigosPorTipoItem]


# =========================================================
# DETALLE DE CÓDIGOS ACTIVOS
# =========================================================

class DashboardCodigoActivoItem(BaseModel):

    codigo_nuevo: str

    codigo_anterior: Optional[str] = None

    razon_social: str


class DashboardCodigosPorTipoDetalle(BaseModel):

    id_tipo_servicio: int

    tipo_servicio: str

    total_codigos: int = Field(..., ge=0)

    codigos: list[DashboardCodigoActivoItem]

# =====================================================
# TARJETAS TUC - RESUMEN *
# =====================================================


class DashboardTarjetasTUCResumen(BaseModel):
    total_tarjetas: int = Field(..., ge=0)
    tarjetas_devuelta_baja: int = Field(..., ge=0)
    tarjetas_error_impresion: int = Field(..., ge=0)


# =====================================================
# TARJETAS TUC - ERRORES DE IMPRESIÓN
# =====================================================

class DashboardErrorImpresionItem(BaseModel):
    id_tipo_error_impresion: int
    tipo_error: str
    total_tarjetas: int = Field(..., ge=0)


class DashboardErroresImpresionResponse(BaseModel):
    total_tarjetas: int = Field(..., ge=0)
    errores: list[DashboardErrorImpresionItem]


# =====================================================
# TARJETAS TUC - DETALLE POR ERROR
# =====================================================

class DashboardTarjetaTUCDetalleItem(BaseModel):
    serie: str
    placa: str
    razon_social: str
    tipo_servicio: str


class DashboardTarjetasTUCDetalle(BaseModel):
    id_tipo_error_impresion: int
    tipo_error: str
    total_tarjetas: int = Field(..., ge=0)
    tarjetas: list[DashboardTarjetaTUCDetalleItem]

# =====================================================
# BAJAS DE NÓMINA - RESUMEN **
# =====================================================


class DashboardBajasNominaResumen(BaseModel):
    total: int = Field(..., ge=0)
    ejecutados: int = Field(..., ge=0)
    no_ejecutados: int = Field(..., ge=0)
    en_proceso: int = Field(..., ge=0)


# =====================================================
# BAJAS DE NÓMINA - DETALLE
# =====================================================

class DashboardBajaNominaDetalleItem(BaseModel):
    numero_recepcion: Optional[str] = None
    expediente: Optional[str] = None
    empresa: str
    conductor: str
    usuario: str


class DashboardBajasNominaDetalle(BaseModel):
    categoria: str
    total: int = Field(..., ge=0)
    registros: list[DashboardBajaNominaDetalleItem]
