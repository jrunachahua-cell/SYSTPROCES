
"""
=========================================================
Rutas del módulo Empresas
=========================================================
"""

from typing import List

from fastapi import (
    APIRouter,
    Depends,
    File,
    UploadFile
)

from app.auth.permissions import requiere_permiso


from app.schemas.Principal.empresa_schema import (
    EmpresaBuscarParams,
    EmpresaCreate,
    EmpresaCreateResponse,
    EmpresaMessageResponse,
    EmpresaResponse,
    EmpresaUpdate
)


from app.services.Principal.empresa_service import EmpresaService


router = APIRouter(
    prefix="/empresas",
    tags=["Empresas"]
)


# =========================================================
# LISTAR EMPRESAS
# Requiere: PuedeVer
# =========================================================

@router.get(
    "/",
    response_model=List[EmpresaResponse]
)
def listar(
    usuario_actual=Depends(
        requiere_permiso("Empresa", "ver")
    )
):
    return EmpresaService.listar()


# =========================================================
# CARGA MASIVA DESDE EXCEL
# Requiere: PuedeCrear
# =========================================================

@router.post(
    "/importar-excel"
)
async def importar_excel(
    archivo: UploadFile = File(...),
    usuario_actual=Depends(
        requiere_permiso("Empresa", "crear")
    )
):
    return EmpresaService.importar_excel(
        archivo
    )

# =========================================================
# BUSCAR EMPRESA POR ID, RUC O RAZÓN SOCIAL
# Requiere: PuedeVer
# =========================================================


@router.get(
    "/buscar",
    response_model=EmpresaResponse
)
def buscar_empresa(
    parametros: EmpresaBuscarParams = Depends(),
    usuario_actual=Depends(
        requiere_permiso("Empresa", "ver")
    )
):
    return EmpresaService.buscar(
        parametros.criterio
    )

# =========================================================
# CREAR EMPRESA
# Requiere: PuedeCrear
# =========================================================


@router.post(
    "/",
    response_model=EmpresaCreateResponse,
    status_code=201
)
def crear(
    datos: EmpresaCreate,
    usuario_actual=Depends(
        requiere_permiso("Empresa", "crear")
    )
):
    return EmpresaService.crear(
        datos
    )


# =========================================================
# ACTUALIZAR EMPRESA
# Requiere: PuedeEditar
# =========================================================

@router.put(
    "/{id_empresa}",
    response_model=EmpresaMessageResponse
)
def actualizar(
    id_empresa: int,
    datos: EmpresaUpdate,
    usuario_actual=Depends(
        requiere_permiso("Empresa", "editar")
    )
):
    return EmpresaService.actualizar(
        id_empresa,
        datos
    )
