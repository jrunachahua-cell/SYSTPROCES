
"""
Rutas para consultar RUC y DNI mediante APISPERU.
"""

from fastapi import APIRouter, Depends

from app.auth.permissions import requiere_permiso
from app.schemas.Principal.consulta_ApisPeru_schema import (
    EmpresaPorRUCResponse,
    PersonaPorDNIResponse,
)
from app.services.Principal.consulta_ApisPeru_service import (
    ConsultaDocumentoService,
)


router = APIRouter(
    tags=["Consulta de documentos"]
)


# =========================================================
# CONSULTAR RUC PARA AUTOCOMPLETAR EMPRESA
# Requiere permiso de creación de empresas
# =========================================================

@router.get(
    "/empresas/consulta/ruc/{ruc}",
    response_model=EmpresaPorRUCResponse,
)
def consultar_ruc(
    ruc: str,
    usuario_actual=Depends(
        requiere_permiso("Empresa", "ver")
    ),
):
    return ConsultaDocumentoService.consultar_ruc(ruc)

# =========================================================
# CONSULTAR DNI PARA AUTOCOMPLETAR USUARIO
# Es una consulta; requiere permiso de visualización.
# =========================================================


@router.get(
    "/usuarios/consulta/dni/{dni}",
    response_model=PersonaPorDNIResponse,
)
def consultar_dni_usuario(
    dni: str,
    usuario_actual=Depends(
        requiere_permiso("Usuarios", "ver")
    ),
):
    return ConsultaDocumentoService.consultar_dni(dni)
