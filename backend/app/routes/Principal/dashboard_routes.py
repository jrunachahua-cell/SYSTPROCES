
"""
RUTAS DEL DASHBOARD
"""
from fastapi import HTTPException
from fastapi import APIRouter, Depends, status, Query
from app.auth.permissions import requiere_permiso
from app.schemas.Principal.dashboard_schema import (
    DashboardEstadoSistema,
    DashboardEmpresasActivasResponse,
    DashboardEmpresasActivasDetalle,
    DashboardResumenGeneral,
    DashboardCodigosPorTipoResponse,
    DashboardCodigosPorTipoDetalle,
    DashboardTarjetasTUCResumen,
    DashboardErroresImpresionResponse,
    DashboardTarjetasTUCDetalle,
    DashboardBajasNominaResumen,
    DashboardBajasNominaDetalle
)

from app.services.Principal.dashboard_service import (
    DashboardService,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


# =====================================================
# RESUMEN GENERAL DEL DASHBOARD
# =====================================================

@router.get(
    "/resumen-general",
    response_model=DashboardResumenGeneral,
)
def obtener_resumen_general(
    usuario_actual=Depends(
        requiere_permiso("dashboar", "ver")
    ),
):
    return DashboardService.obtener_resumen_general()

# ESTADO DEL SISTEMA


@router.get(
    "/estado-sistema",
    response_model=DashboardEstadoSistema,
)
def obtener_estado_sistema(
    usuario_actual=Depends(
        requiere_permiso("dashboar", "ver")
    ),
):
    return DashboardService.obtener_estado_sistema()


# RESUMEN DE EMPRESAS ACTIVAS POR DEPARTAMENTO
@router.get(
    "/empresas-activas",
    response_model=DashboardEmpresasActivasResponse,
)
def obtener_empresas_activas(
    usuario_actual=Depends(
        requiere_permiso("dashboar", "ver")
    ),
):
    return DashboardService.obtener_empresas_activas()

# DETALLE DE EMPRESAS ACTIVAS POR PROVINCIA


@router.get(
    "/empresas-activas/provincia/{id_provincia}",
    response_model=DashboardEmpresasActivasDetalle,
)
def obtener_empresas_activas_provincia(
    id_provincia: int,
    usuario_actual=Depends(
        requiere_permiso("dashboar", "ver")
    ),
):
    return DashboardService.obtener_empresas_activas_provincia(
        id_provincia
    )
# =====================================================
# RESUMEN DE CÓDIGOS ACTIVOS POR TIPO DE SERVICIO *
# =====================================================


@router.get(
    "/codigos-por-tipo",
    response_model=DashboardCodigosPorTipoResponse,
)
def obtener_codigos_por_tipo(
    usuario_actual=Depends(
        requiere_permiso("dashboar", "ver")
    ),
):
    return DashboardService.obtener_codigos_por_tipo()


# =====================================================
# DETALLE DE CÓDIGOS ACTIVOS POR TIPO DE SERVICIO
# =====================================================

@router.get(
    "/codigos-por-tipo/{id_tipo_servicio}/detalle",
    response_model=DashboardCodigosPorTipoDetalle,
)
def obtener_codigos_por_tipo_detalle(
    id_tipo_servicio: int,
    usuario_actual=Depends(
        requiere_permiso("dashboar", "ver")
    ),
):
    return DashboardService.obtener_codigos_por_tipo_detalle(
        id_tipo_servicio
    )
# =====================================================
# TARJETAS TUC - RESUMEN **
# =====================================================


@router.get(
    "/tarjetas-tuc/resumen",
    response_model=DashboardTarjetasTUCResumen
)
def obtener_resumen_tarjetas_tuc(
    usuario=Depends(requiere_permiso("dashboar", "ver"))
):
    return DashboardService.obtener_resumen_tarjetas_tuc()


# =====================================================
# TARJETAS TUC - ERRORES DE IMPRESIÓN
# =====================================================

@router.get(
    "/tarjetas-tuc/errores-impresion",
    response_model=DashboardErroresImpresionResponse
)
def obtener_errores_impresion_tuc(
    usuario=Depends(requiere_permiso("dashboar", "ver"))
):
    return DashboardService.obtener_errores_impresion_tuc()


# =====================================================
# TARJETAS TUC - DETALLE POR ERROR
# =====================================================

@router.get(
    "/tarjetas-tuc/errores-impresion/{id_tipo_error}/detalle",
    response_model=DashboardTarjetasTUCDetalle
)
def obtener_detalle_tarjetas_tuc_por_error(
    id_tipo_error: int,
    usuario=Depends(requiere_permiso("dashboar", "ver"))
):
    return DashboardService.obtener_detalle_tarjetas_tuc_por_error(
        id_tipo_error
    )

# =====================================================
# BAJAS DE NÓMINA - RESUMEN **
# =====================================================


@router.get(
    "/bajas-nomina/resumen",
    response_model=DashboardBajasNominaResumen
)
def obtener_resumen_bajas_nomina(
    anio: int | None = Query(
        default=None,
        ge=2000
    ),
    usuario_actual=Depends(
        requiere_permiso("dashboar", "ver")
    ),
):
    return DashboardService.obtener_resumen_bajas_nomina(
        usuario_actual,
        anio
    )
# =====================================================
# BAJAS DE NÓMINA - DETALLE POR CATEGORÍA
# =====================================================


@router.get(
    "/bajas-nomina/{categoria}/detalle",
    response_model=DashboardBajasNominaDetalle
)
def obtener_detalle_bajas_nomina(
    categoria: str,
    anio: int | None = Query(
        default=None,
        ge=2000
    ),
    usuario_actual=Depends(
        requiere_permiso("dashboar", "ver")
    ),
):
    return DashboardService.obtener_detalle_bajas_nomina(
        categoria,
        usuario_actual,
        anio
    )
