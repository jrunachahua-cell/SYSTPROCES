
"""
RUTAS DEL MÓDULO BAJA DE NÓMINA
"""

from typing import List

from fastapi import (
    APIRouter,
    Depends,
    status,
    UploadFile,
    File,
    Query
)

from app.auth.permissions import requiere_permiso

from app.schemas.Principal.baja_nomina_schema import (
    BajaNominaCreate,
    BajaNominaResponse,
    BajaNominaUpdate,
    BajaNominaProcesar,
    ObservadoResponse,
    BajaNominaCompletar,
)

from app.services.Principal.baja_nomina_service import (
    BajaNominaService,
)


router = APIRouter(
    prefix="/baja-nomina",
    tags=["Baja de Nómina"],
)


# CREAR
@router.post(
    "/",
    response_model=BajaNominaResponse,
    status_code=status.HTTP_201_CREATED,
)
def crear(
    datos: BajaNominaCreate,
    usuario_actual=Depends(
        requiere_permiso("BajaNomina", "crear")
    ),
):
    return BajaNominaService.crear(datos, usuario_actual)
# LISTAR


@router.get("/", response_model=List[BajaNominaResponse])
def listar(
    anio: int | None = Query(
        default=None,
        ge=2000
    ),
    usuario_actual=Depends(
        requiere_permiso("BajaNomina", "ver")
    ),
):
    return BajaNominaService.listar(
        usuario_actual,
        anio
    )

# LISTAR OBSERVADOS


@router.get("/observados", response_model=List[ObservadoResponse])
def listar_observados(
    usuario_actual=Depends(
        requiere_permiso("BajaNomina", "ver")
    ),
):
    return BajaNominaService.obtener_observados()


# OBTENER POR ID
@router.get(
    "/{id_baja_nomina}",
    response_model=BajaNominaResponse,
)
def obtener(
    id_baja_nomina: int,
    usuario_actual=Depends(
        requiere_permiso("BajaNomina", "ver")
    ),
):
    return BajaNominaService.obtener(
        id_baja_nomina,
        usuario_actual,
    )


# PROCESAR
@router.post(
    "/{id_baja_nomina}/procesar",
    response_model=BajaNominaResponse,
)
def procesar(
    id_baja_nomina: int,
    datos: BajaNominaProcesar,
    usuario_actual=Depends(
        requiere_permiso("BajaNomina", "editar")
    ),
):
    return BajaNominaService.procesar(
        id_baja_nomina,
        datos,
        usuario_actual,
    )


# COMPLETAR
@router.post(
    "/{id_baja_nomina}/completar",
    response_model=BajaNominaResponse,
)
def completar(
    id_baja_nomina: int,
    datos: BajaNominaCompletar,
    usuario_actual=Depends(
        requiere_permiso("BajaNomina", "editar")
    ),
):
    return BajaNominaService.completar(
        id_baja_nomina,
        datos.numero_recepcion,
        usuario_actual,
    )

# =====================================================
# IMPORTAR DESDE EXCEL
# =====================================================


@router.post(
    "/importar-excel",
    status_code=status.HTTP_200_OK
)
def importar_excel(
    archivo: UploadFile = File(...),

    usuario_actual=Depends(
        requiere_permiso("BajaNomina", "crear")
    ),

    permiso_editar=Depends(
        requiere_permiso("BajaNomina", "editar")
    ),
):
    return BajaNominaService.importar_excel(
        archivo,
        usuario_actual
    )

# ACTUALIZAR


@router.put(
    "/{id_baja_nomina}",
    response_model=BajaNominaResponse,
)
def actualizar(
    id_baja_nomina: int,
    datos: BajaNominaUpdate,
    usuario_actual=Depends(
        requiere_permiso("BajaNomina", "editar")
    ),
):
    return BajaNominaService.actualizar(
        id_baja_nomina,
        datos,
        usuario_actual,
    )
