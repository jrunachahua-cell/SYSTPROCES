
"""
RUTAS DEL MÓDULO CÓDIGO EMPRESA

Responsabilidades:
- Exponer los endpoints del módulo.
- Validar los permisos de cada operación.
- Recibir el archivo Excel para importación masiva.
"""

from fastapi import (
    APIRouter,
    Depends,
    File,
    UploadFile,
)

from app.auth.permissions import requiere_permiso

from app.schemas.Principal.codigo_empresa_schema import (
    CodigoEmpresaResponse,
    CodigoEmpresaCreate,
    CodigoEmpresaUpdate,
    CodigoEmpresaEstado,
    CodigoEmpresaMessageResponse,
    CodigoEmpresaImportacionResponse,
)

from app.services.Principal.codigo_empresa_service import (
    CodigoEmpresaService,
)


router = APIRouter(
    prefix="/codigo-empresa",
    tags=["Código Empresa"],
)


# =====================================================
# LISTAR
# =====================================================

@router.get(
    "/",
    response_model=list[CodigoEmpresaResponse],
)
def listar(
    usuario_actual=Depends(
        requiere_permiso("codigoEmpresa", "ver")
    ),
):
    return CodigoEmpresaService.listar()


# =====================================================
# IMPORTAR EXCEL
# =====================================================

@router.post(
    "/importar-excel",
    response_model=CodigoEmpresaImportacionResponse,
    status_code=200,
)
def importar_excel(
    archivo: UploadFile = File(...),
    usuario_actual=Depends(
        requiere_permiso("codigoEmpresa", "crear")
    ),
):
    return CodigoEmpresaService.importar_excel(
        archivo
    )


# =====================================================
# OBTENER POR ID
# =====================================================

@router.get(
    "/{id_codigo_empresa}",
    response_model=CodigoEmpresaResponse,
)
def obtener(
    id_codigo_empresa: int,
    usuario_actual=Depends(
        requiere_permiso("codigoEmpresa", "ver")
    ),
):
    return CodigoEmpresaService.obtener_por_id(
        id_codigo_empresa
    )


# =====================================================
# CREAR
# =====================================================

@router.post(
    "/",
    response_model=CodigoEmpresaResponse,
    status_code=201,
)
def crear(
    datos: CodigoEmpresaCreate,
    usuario_actual=Depends(
        requiere_permiso("codigoEmpresa", "crear")
    ),
):
    return CodigoEmpresaService.crear(
        datos
    )


# =====================================================
# ACTUALIZAR
# =====================================================

@router.put(
    "/{id_codigo_empresa}",
    response_model=CodigoEmpresaMessageResponse,
)
def actualizar(
    id_codigo_empresa: int,
    datos: CodigoEmpresaUpdate,
    usuario_actual=Depends(
        requiere_permiso("codigoEmpresa", "editar")
    ),
):
    return CodigoEmpresaService.actualizar(
        id_codigo_empresa,
        datos,
    )


# =====================================================
# CAMBIAR ESTADO
# =====================================================

@router.patch(
    "/{id_codigo_empresa}/estado",
    response_model=CodigoEmpresaMessageResponse,
)
def cambiar_estado(
    id_codigo_empresa: int,
    datos: CodigoEmpresaEstado,
    usuario_actual=Depends(
        requiere_permiso("codigoEmpresa", "editar")
    ),
):
    return CodigoEmpresaService.cambiar_estado(
        id_codigo_empresa,
        datos.estado,
    )
