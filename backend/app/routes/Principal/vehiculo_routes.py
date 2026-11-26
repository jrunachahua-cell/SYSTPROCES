
from fastapi import APIRouter, Depends, HTTPException, status

from app.auth.dependencies import get_current_user
from app.auth.permissions import requiere_permiso

from app.repositories.Secundario.permiso_repository import (
    PermisoRepository,
)

from app.schemas.Principal.vehiculo_schema import (
    VehiculoEnPadronCreate,
    VehiculoExistenteEnPadronCreate,
    VehiculoBajaRequest,
    VehiculoBusquedaResponse,
    VehiculoRegistroResponse,
    VehiculoBajaResponse,
    VehiculoHistorialResponse,
)

from app.services.Principal.vehiculo_service import VehiculoService


service = VehiculoService()

router = APIRouter(
    prefix="/vehiculos",
    tags=["Vehículos"],
)


# =====================================================
# OBTENER ID DEL USUARIO
# =====================================================

def obtener_id_usuario(usuario_actual):
    if isinstance(usuario_actual, dict):
        id_usuario = (
            usuario_actual.get("id")
            or usuario_actual.get("IdUsuario")
            or usuario_actual.get("id_usuario")
        )
    else:
        id_usuario = (
            getattr(usuario_actual, "id", None)
            or getattr(usuario_actual, "IdUsuario", None)
            or getattr(usuario_actual, "id_usuario", None)
        )

    if id_usuario is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No se pudo identificar al usuario autenticado.",
        )

    return int(id_usuario)


# =====================================================
# PERMISO COMPARTIDO PARA LOS VEHÍCULOS
# =====================================================

def requiere_permiso_vehiculos(accion: str):
    """
    Autoriza si el usuario tiene el permiso solicitado
    en al menos uno de los módulos de padrón.

    Se utiliza para búsqueda, baja e historial.
    """

    if accion not in PermisoRepository.COLUMNAS_ACCION:
        raise ValueError(
            f"Acción de permiso no válida: {accion}"
        )

    modulos = [
        "PadronFlotaTuristica",
        "PadronFlotaPrivada",
        "PadronFlotaAutocolectivo",
        "PadronFlotaRegular",
        "PadronFlotaTrabajadores",
    ]

    def verificar_permiso(usuario_actual=Depends(get_current_user)):
        id_usuario = obtener_id_usuario(usuario_actual)

        autorizado = any(
            PermisoRepository.tiene_permiso(
                id_usuario=id_usuario,
                modulo=modulo,
                accion=accion,
            )
            for modulo in modulos
        )

        if not autorizado:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"No tienes permiso para {accion} "
                    "en los módulos de padrón."
                ),
            )

        return usuario_actual

    return verificar_permiso


# =====================================================
# BÚSQUEDA COMÚN
# =====================================================

@router.get(
    "/buscar/{placa}",
    response_model=VehiculoBusquedaResponse,
)
def buscar_vehiculo(
    placa: str,
    usuario_actual=Depends(
        requiere_permiso_vehiculos("ver")
    ),
):
    try:
        return service.buscar_vehiculo_por_placa(placa)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error),
        ) from error


# =====================================================
# CREAR Y ASIGNAR VEHÍCULO NUEVO
# =====================================================

def crear_y_asignar_vehiculo(
    solicitud,
    usuario_actual,
    tipo_padron,
):
    try:
        return service.crear_vehiculo_en_padron(
            solicitud,
            obtener_id_usuario(usuario_actual),
            tipo_padron=tipo_padron,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error),
        ) from error


# =====================================================
# ASIGNAR VEHÍCULO EXISTENTE
# =====================================================

def asignar_vehiculo_existente(
    solicitud,
    usuario_actual,
    tipo_padron,
):
    try:
        return service.asignar_vehiculo_existente(
            solicitud,
            obtener_id_usuario(usuario_actual),
            tipo_padron=tipo_padron,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error),
        ) from error


# =====================================================
# CREAR Y ASIGNAR - TURÍSTICO
# =====================================================

@router.post(
    "/turistico/asignar",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def crear_y_asignar_vehiculo_turistico(
    solicitud: VehiculoEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaTuristica", "crear")
    ),
):
    return crear_y_asignar_vehiculo(
        solicitud,
        usuario_actual,
        "TURISTICO",
    )


# =====================================================
# CREAR Y ASIGNAR - PRIVADO
# =====================================================

@router.post(
    "/privado/asignar",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def crear_y_asignar_vehiculo_privado(
    solicitud: VehiculoEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaPrivada", "crear")
    ),
):
    return crear_y_asignar_vehiculo(
        solicitud,
        usuario_actual,
        "PRIVADO",
    )


# =====================================================
# CREAR Y ASIGNAR - AUTO COLECTIVO
# =====================================================

@router.post(
    "/auto-colectivo/asignar",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def crear_y_asignar_vehiculo_autocolectivo(
    solicitud: VehiculoEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaAutocolectivo", "crear")
    ),
):
    return crear_y_asignar_vehiculo(
        solicitud,
        usuario_actual,
        "AUTO_COLECTIVO",
    )


# =====================================================
# CREAR Y ASIGNAR - REGULAR
# =====================================================

@router.post(
    "/regular/asignar",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def crear_y_asignar_vehiculo_regular(
    solicitud: VehiculoEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaRegular", "crear")
    ),
):
    return crear_y_asignar_vehiculo(
        solicitud,
        usuario_actual,
        "REGULAR",
    )


# =====================================================
# CREAR Y ASIGNAR - TRABAJADORES
# =====================================================

@router.post(
    "/trabajadores/asignar",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def crear_y_asignar_vehiculo_trabajadores(
    solicitud: VehiculoEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaTrabajadores", "crear")
    ),
):
    return crear_y_asignar_vehiculo(
        solicitud,
        usuario_actual,
        "TRABAJADORES",
    )


# =====================================================
# ASIGNAR EXISTENTE - TURÍSTICO
# =====================================================

@router.post(
    "/turistico/asignar-existente",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def asignar_vehiculo_existente_turistico(
    solicitud: VehiculoExistenteEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaTuristica", "crear")
    ),
):
    return asignar_vehiculo_existente(
        solicitud,
        usuario_actual,
        "TURISTICO",
    )


# =====================================================
# ASIGNAR EXISTENTE - PRIVADO
# =====================================================

@router.post(
    "/privado/asignar-existente",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def asignar_vehiculo_existente_privado(
    solicitud: VehiculoExistenteEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaPrivada", "crear")
    ),
):
    return asignar_vehiculo_existente(
        solicitud,
        usuario_actual,
        "PRIVADO",
    )


# =====================================================
# ASIGNAR EXISTENTE - AUTO COLECTIVO
# =====================================================

@router.post(
    "/auto-colectivo/asignar-existente",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def asignar_vehiculo_existente_autocolectivo(
    solicitud: VehiculoExistenteEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaAutocolectivo", "crear")
    ),
):
    return asignar_vehiculo_existente(
        solicitud,
        usuario_actual,
        "AUTO_COLECTIVO",
    )


# =====================================================
# ASIGNAR EXISTENTE - REGULAR
# =====================================================

@router.post(
    "/regular/asignar-existente",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def asignar_vehiculo_existente_regular(
    solicitud: VehiculoExistenteEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaRegular", "crear")
    ),
):
    return asignar_vehiculo_existente(
        solicitud,
        usuario_actual,
        "REGULAR",
    )


# =====================================================
# ASIGNAR EXISTENTE - TRABAJADORES
# =====================================================

@router.post(
    "/trabajadores/asignar-existente",
    response_model=VehiculoRegistroResponse,
    status_code=status.HTTP_201_CREATED,
)
def asignar_vehiculo_existente_trabajadores(
    solicitud: VehiculoExistenteEnPadronCreate,
    usuario_actual=Depends(
        requiere_permiso("PadronFlotaTrabajadores", "crear")
    ),
):
    return asignar_vehiculo_existente(
        solicitud,
        usuario_actual,
        "TRABAJADORES",
    )


# =====================================================
# DAR DE BAJA: TODAS LAS MODALIDADES
# =====================================================

@router.patch(
    "/{placa}/baja",
    response_model=VehiculoBajaResponse,
)
def dar_baja_vehiculo(
    placa: str,
    solicitud: VehiculoBajaRequest,
    usuario_actual=Depends(
        requiere_permiso_vehiculos("editar")
    ),
):
    try:
        return service.dar_baja_vehiculo(
            placa,
            solicitud.observacion,
            obtener_id_usuario(usuario_actual),
        )

    except ValueError as error:
        mensaje = str(error)

        codigo = (
            status.HTTP_404_NOT_FOUND
            if "no existe" in mensaje.lower()
            else status.HTTP_400_BAD_REQUEST
        )

        raise HTTPException(
            status_code=codigo,
            detail=mensaje,
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error),
        ) from error


# =====================================================
# HISTORIAL: TODAS LAS MODALIDADES
# =====================================================

@router.get(
    "/{placa}/historial",
    response_model=VehiculoHistorialResponse,
)
def obtener_historial_vehiculo(
    placa: str,
    usuario_actual=Depends(
        requiere_permiso_vehiculos("ver")
    ),
):
    try:
        return service.obtener_historial_por_placa(placa)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error

    except RuntimeError as error:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(error),
        ) from error
