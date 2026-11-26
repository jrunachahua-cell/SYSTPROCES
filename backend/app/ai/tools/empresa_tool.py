
"""
Herramienta de consulta de empresas para el asistente.

Responsabilidades:
- Validar el permiso Empresa.PuedeVer.
- Buscar empresas mediante EmpresaService.
- Gestionar coincidencias únicas y múltiples.
- Filtrar los datos entregados al modelo.
- No ejecutar SQL directamente.
"""

from fastapi import HTTPException

from app.repositories.Secundario.permiso_repository import (
    PermisoRepository
)

from app.services.Principal.empresa_service import (
    EmpresaService
)


# =========================================================
# FILTRAR DATOS EMPRESARIALES
# =========================================================

def _filtrar_empresa(empresa: dict) -> dict:

    return {
        "ruc": empresa.get("ruc"),
        "razon_social": empresa.get("razon_social"),
        "nombre_comercial": empresa.get("nombre_comercial"),
        "direccion": empresa.get("direccion"),
        "departamento": empresa.get("departamento"),
        "provincia": empresa.get("provincia"),
        "distrito": empresa.get("distrito"),
        "condicion": empresa.get("condicion"),
        "estado": empresa.get("estado")
    }


# =========================================================
# VALIDAR PERMISO
# =========================================================

def _validar_permiso_empresa(id_usuario: int) -> bool:

    return PermisoRepository.tiene_permiso(
        id_usuario=id_usuario,
        modulo="Empresa",
        accion="ver"
    )


# =========================================================
# BUSCAR EMPRESA
# =========================================================

def buscar_empresa(
    criterio: str,
    id_usuario: int,
    id_empresa: int | None = None
) -> dict:

    criterio = str(criterio or "").strip()

    if len(criterio) > 250:
        return {
            "ok": False,
            "codigo": "CRITERIO_INVALIDO",
            "mensaje": "El criterio de búsqueda es demasiado largo."
        }

    if not criterio and id_empresa is None:
        return {
            "ok": False,
            "codigo": "CRITERIO_VACIO",
            "mensaje": "Debes indicar el nombre, RUC o ID de la empresa."
        }

    # =====================================================
    # 1. VALIDAR PERMISO
    # =====================================================

    try:

        tiene_permiso = _validar_permiso_empresa(
            id_usuario
        )

    except Exception:

        return {
            "ok": False,
            "codigo": "ERROR_PERMISOS",
            "mensaje": "No fue posible verificar tus permisos."
        }

    if not tiene_permiso:

        return {
            "ok": False,
            "codigo": "SIN_PERMISO",
            "mensaje": (
                "No tienes permiso para consultar la información "
                "del módulo de Empresas."
            )
        }

    try:

        # =================================================
        # 2. EMPRESA SELECCIONADA POR EL BACKEND
        # =================================================

        if id_empresa is not None:

            empresa = EmpresaService.buscar(
                int(id_empresa)
            )

            return {
                "ok": True,
                "tipo": "empresa_seleccionada",
                "id_empresa": empresa["id_empresa"],
                "empresa": _filtrar_empresa(empresa)
            }

        # =================================================
        # 3. BÚSQUEDA DIRECTA POR RUC O ID
        # =================================================

        if criterio.isdigit():

            empresa = EmpresaService.buscar(
                criterio
            )

            return {
                "ok": True,
                "tipo": "empresa_encontrada",
                "id_empresa": empresa["id_empresa"],
                "empresa": _filtrar_empresa(empresa)
            }

        # =================================================
        # 4. BÚSQUEDA APROXIMADA POR NOMBRE
        # =================================================

        candidatas = (
            EmpresaService.buscar_similares_asistente(
                criterio=criterio,
                limite=5
            )
        )

        if not candidatas:

            return {
                "ok": False,
                "codigo": "NO_ENCONTRADA",
                "mensaje": (
                    "No se encontró una empresa que coincida "
                    "con el criterio indicado."
                )
            }

        # =================================================
        # 5. UNA SOLA COINCIDENCIA
        # =================================================

        if len(candidatas) == 1:

            empresa = EmpresaService.buscar(
                int(candidatas[0]["id_empresa"])
            )

            return {
                "ok": True,
                "tipo": "empresa_encontrada",
                "id_empresa": empresa["id_empresa"],
                "empresa": _filtrar_empresa(empresa)
            }

        # =================================================
        # 6. VARIAS COINCIDENCIAS
        # =================================================

        empresas = []

        for candidata in candidatas:

            empresas.append({
                "id_empresa": candidata["id_empresa"],
                "razon_social": candidata.get("razon_social"),
                "nombre_comercial": candidata.get("nombre_comercial")
            })

        return {
            "ok": True,
            "tipo": "seleccion_requerida",
            "mensaje": (
                "Se encontraron varias empresas. "
                "El usuario debe seleccionar una."
            ),
            "empresas": empresas
        }

    except HTTPException as exc:

        if exc.status_code == 404:

            return {
                "ok": False,
                "codigo": "NO_ENCONTRADA",
                "mensaje": "No se encontró la empresa solicitada."
            }

        return {
            "ok": False,
            "codigo": "ERROR_CONSULTA",
            "mensaje": "No fue posible consultar la empresa."
        }

    except Exception:

        return {
            "ok": False,
            "codigo": "ERROR_CONSULTA",
            "mensaje": (
                "Ocurrió un error al consultar "
                "la información de la empresa."
            )
        }
