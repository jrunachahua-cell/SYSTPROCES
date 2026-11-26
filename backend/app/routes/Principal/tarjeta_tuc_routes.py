
"""
RUTAS DEL MÓDULO TARJETA TUC
"""
from app.services.Principal.tarjeta_tuc_service import (
    TarjetaTUCService,
)
from app.schemas.Principal.tarjeta_tuc_schema import (
    TarjetaTUCCreate,
    TarjetaTUCUpdate,
    TarjetaTUCResponse,
    ResultadoImportacionTarjetaTUC,
)
from app.auth.permissions import requiere_permiso
from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
)
from typing import List
import logging

logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/tarjetas-tuc",
    tags=["Tarjeta TUC"],
)


# =====================================================
# LISTAR
# =====================================================

@router.get("", response_model=List[TarjetaTUCResponse])
def listar_tarjetas_tuc(
    usuario_actual=Depends(
        requiere_permiso("tarjetaTUC", "ver")
    ),
):
    return TarjetaTUCService.listar()


# =====================================================
# OBTENER POR ID
# =====================================================

@router.get(
    "/{id_tarjeta_tuc}",
    response_model=TarjetaTUCResponse,
)
def obtener_tarjeta_tuc(
    id_tarjeta_tuc: int,
    usuario_actual=Depends(
        requiere_permiso("tarjetaTUC", "ver")
    ),
):
    return TarjetaTUCService.obtener_por_id(id_tarjeta_tuc)


# =====================================================
# CREAR
# =====================================================

@router.post(
    "",
    response_model=TarjetaTUCResponse,
    status_code=201,
)
def crear_tarjeta_tuc(
    datos: TarjetaTUCCreate,
    usuario_actual=Depends(
        requiere_permiso("tarjetaTUC", "crear")
    ),
):
    return TarjetaTUCService.crear(datos)


# =====================================================
# ACTUALIZAR
# =====================================================

@router.put(
    "/{id_tarjeta_tuc}",
    response_model=TarjetaTUCResponse,
)
def actualizar_tarjeta_tuc(
    id_tarjeta_tuc: int,
    datos: TarjetaTUCUpdate,
    usuario_actual=Depends(
        requiere_permiso("tarjetaTUC", "editar")
    ),
):
    return TarjetaTUCService.actualizar(
        id_tarjeta_tuc,
        datos,
    )


# =====================================================
# IMPORTAR EXCEL
# =====================================================

@router.post(
    "/importar-excel",
    response_model=ResultadoImportacionTarjetaTUC,
)
async def importar_tarjetas_excel(
    archivo: UploadFile = File(...),
    usuario_actual=Depends(
        requiere_permiso("tarjetaTUC", "crear")
    ),
):
    # -------------------------------------------------
    # VALIDAR EXTENSIÓN
    # -------------------------------------------------

    if (
        not archivo.filename
        or not archivo.filename.lower().endswith(".xlsx")
    ):
        raise HTTPException(
            status_code=400,
            detail="Debe cargar un archivo Excel con extensión .xlsx.",
        )

    try:
        contenido = await archivo.read()

        if not contenido:
            raise HTTPException(
                status_code=400,
                detail="El archivo Excel está vacío.",
            )

        # -------------------------------------------------
        # PROCESAR IMPORTACIÓN
        # -------------------------------------------------

        return TarjetaTUCService.importar_excel(contenido)

    except HTTPException:
        raise

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )
    except Exception:
        logger.exception(
            "Error inesperado al importar tarjetas TUC desde Excel."
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Ocurrió un error al procesar el archivo Excel. "
                "Revisa los registros del backend."
            ),
        )
    finally:
        await archivo.close()
