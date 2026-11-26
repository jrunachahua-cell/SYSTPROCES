from typing import List
from datetime import date
from io import BytesIO

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse

from app.auth.permissions import requiere_permiso

from app.schemas.Principal.reporte_schema import (
    ReporteBajaNominaFiltros,
    ReporteBajaNominaResponse,
    ReporteTarjetaTUCFiltros,
    ReporteTarjetaTUCResponse,
)

from app.services.Principal.reporte_service import (
    ReporteService,
)


router = APIRouter(
    prefix="/reportes",
    tags=["Reportes"],
)


# =====================================================
# REPORTE BAJA DE NÓMINA
# Conserva el endpoint actual.
# =====================================================

@router.get(
    "/baja-nomina",
    response_model=List[ReporteBajaNominaResponse],
)
def reporte_baja_nomina(
    fecha_desde: date | None = None,
    fecha_hasta: date | None = None,
    estado: str | None = None,
    id_empresa: int | None = None,
    id_usuario: int | None = None,
    usuario_actual=Depends(
        requiere_permiso("reportes", "ver")
    ),
):
    filtros = ReporteBajaNominaFiltros(
        fecha_desde=fecha_desde,
        fecha_hasta=fecha_hasta,
        estado=estado,
        id_empresa=id_empresa,
        id_usuario=id_usuario,
    )

    return ReporteService.reporte_baja_nomina(
        filtros,
        usuario_actual,
    )
# =====================================================
# REPORTE BAJA DE NÓMINA - EXPORTAR EXCEL / PDF
# =====================================================


@router.get("/baja-nomina/exportar")
def exportar_reporte_baja_nomina(
    formato: str,
    fecha_desde: date | None = None,
    fecha_hasta: date | None = None,
    estado: str | None = None,
    id_empresa: int | None = None,
    id_usuario: int | None = None,
    usuario_actual=Depends(
        requiere_permiso("reportes", "ver")
    ),
):
    # -------------------------------------------------
    # VALIDAR FORMATO
    # -------------------------------------------------

    formato = formato.strip().lower()

    if formato not in ("xlsx", "pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato no válido. Utiliza xlsx o pdf.",
        )

    # -------------------------------------------------
    # CONSTRUIR FILTROS
    # -------------------------------------------------

    filtros = ReporteBajaNominaFiltros(
        fecha_desde=fecha_desde,
        fecha_hasta=fecha_hasta,
        estado=estado,
        id_empresa=id_empresa,
        id_usuario=id_usuario,
    )

    # -------------------------------------------------
    # CONSULTAR CON LOS MISMOS FILTROS Y PERMISOS
    # -------------------------------------------------

    registros = ReporteService.reporte_baja_nomina(
        filtros,
        usuario_actual,
    )

    # -------------------------------------------------
    # EXPORTAR EXCEL
    # -------------------------------------------------

    if formato == "xlsx":

        archivo = ReporteService.exportar_baja_nomina_excel(
            registros
        )

        return StreamingResponse(
            archivo,
            media_type=(
                "application/vnd.openxmlformats-officedocument."
                "spreadsheetml.sheet"
            ),
            headers={
                "Content-Disposition": (
                    'attachment; filename="reporte_baja_nomina.xlsx"'
                )
            },
        )

    # -------------------------------------------------
    # EXPORTAR PDF
    # -------------------------------------------------

    archivo = ReporteService.exportar_baja_nomina_pdf(
        registros
    )

    return StreamingResponse(
        archivo,
        media_type="application/pdf",
        headers={
            "Content-Disposition": (
                'attachment; filename="reporte_baja_nomina.pdf"'
            )
        },
    )

# =====================================================
# REPORTE TARJETAS TUC - CONSULTA JSON
# =====================================================


@router.get(
    "/tarjeta-tuc",
    response_model=List[ReporteTarjetaTUCResponse],
)
def reporte_tarjeta_tuc(
    anio: int | None = None,
    id_condicion_tarjeta: int | None = None,
    usuario_actual=Depends(
        requiere_permiso("reportes", "ver")
    ),
):
    filtros = ReporteTarjetaTUCFiltros(
        anio=anio,
        id_condicion_tarjeta=id_condicion_tarjeta,
    )

    return ReporteService.reporte_tarjeta_tuc(filtros)


# =====================================================
# REPORTE TARJETAS TUC - DESCARGA EXCEL / PDF
# =====================================================

@router.get("/tarjeta-tuc/exportar")
def exportar_reporte_tarjeta_tuc(
    formato: str,
    anio: int | None = None,
    id_condicion_tarjeta: int | None = None,
    usuario_actual=Depends(
        requiere_permiso("reportes", "ver")
    ),
):
    formato = formato.lower().strip()

    if formato not in ("xlsx", "pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato no válido. Utiliza xlsx o pdf.",
        )

    filtros = ReporteTarjetaTUCFiltros(
        anio=anio,
        id_condicion_tarjeta=id_condicion_tarjeta,
    )

    registros = ReporteService.reporte_tarjeta_tuc(filtros)

    if formato == "xlsx":
        archivo = ReporteService.exportar_tarjeta_tuc_excel(
            registros
        )

        return StreamingResponse(
            archivo,
            media_type=(
                "application/vnd.openxmlformats-officedocument."
                "spreadsheetml.sheet"
            ),
            headers={
                "Content-Disposition":
                    'attachment; filename="reporte_tarjetas_tuc.xlsx"'
            },
        )

    archivo = ReporteService.exportar_tarjeta_tuc_pdf(registros)

    return StreamingResponse(
        archivo,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
                'attachment; filename="reporte_tarjetas_tuc.pdf"'
        },
    )
