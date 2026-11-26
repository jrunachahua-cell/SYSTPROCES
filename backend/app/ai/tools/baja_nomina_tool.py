
"""
=========================================================
Herramienta IA - Baja de Nómina de Conductores

Responsabilidad:
- Validar permiso de consulta.
- Buscar bajas de nómina por conductor.
- Entregar resultados al asistente.
- Mantener los identificadores internos para
  que el backend pueda resolver selecciones.
=========================================================
"""

from fastapi import HTTPException

from app.repositories.Secundario.permiso_repository import (
    PermisoRepository
)

from app.services.Principal.baja_nomina_service import (
    BajaNominaService
)


def _validar_permiso_baja_nomina(id_usuario: int) -> bool:
    """
    Valida el permiso de consulta del módulo BajaNomina.
    """

    return PermisoRepository.tiene_permiso(
        id_usuario=id_usuario,
        modulo="BajaNomina",
        accion="ver"
    )


def buscar_baja_nomina(
    criterio: str,
    id_usuario: int
) -> dict:
    """
    Busca registros de baja de nómina por nombre,
    DNI o expediente del conductor.

    El id_usuario procede exclusivamente del backend.
    Nunca debe ser proporcionado por el modelo.
    """

    criterio = str(criterio or "").strip()

    # -------------------------------------------------
    # VALIDAR CRITERIO
    # -------------------------------------------------

    if not criterio:
        return {
            "ok": False,
            "codigo": "CRITERIO_INVALIDO",
            "mensaje": "Indica el nombre del conductor que deseas consultar."
        }

    if len(criterio) > 250:
        return {
            "ok": False,
            "codigo": "CRITERIO_INVALIDO",
            "mensaje": "El criterio de búsqueda no puede superar 250 caracteres."
        }

    # -------------------------------------------------
    # VALIDAR PERMISO
    # -------------------------------------------------

    try:
        autorizado = _validar_permiso_baja_nomina(id_usuario)

    except Exception:
        return {
            "ok": False,
            "codigo": "ERROR_PERMISOS",
            "mensaje": "No fue posible verificar el permiso para consultar las bajas de nómina."
        }

    if not autorizado:
        return {
            "ok": False,
            "codigo": "SIN_PERMISO",
            "mensaje": "No cuenta con autorización para consultar las bajas de nómina."
        }

    # -------------------------------------------------
    # BUSCAR REGISTROS
    # -------------------------------------------------

    try:
        resultado = BajaNominaService.buscar_para_asistente(
            criterio=criterio
        )

        if not resultado:
            return {
                "ok": True,
                "tipo": "no_encontrado",
                "mensaje": "No se encontró ningún registro de baja de nómina para el conductor indicado."
            }

        registros = [
            dict(registro)
            for registro in resultado
        ]

        # ---------------------------------------------
        # UN SOLO REGISTRO
        # ---------------------------------------------

        if len(registros) == 1:
            return {
                "ok": True,
                "tipo": "registro_encontrado",
                "registro": registros[0]
            }

        # ---------------------------------------------
        # VARIOS REGISTROS
        # ---------------------------------------------

        opciones = []

        for registro in registros:
            opciones.append({
                "id_baja_nomina": registro.get("id_baja_nomina"),
                "nombres": registro.get("nombres"),
                "dni": registro.get("dni"),
                "empresa": (
                    registro.get("empresa_razon_social")
                    or registro.get("empresa_nombre_comercial")
                ),
                "expediente": registro.get("expediente"),
                "fecha_creacion": registro.get("fecha_creacion"),
                "estado": registro.get("estado"),
                "nombre_observado": registro.get("nombre_observado")
            })

        return {
            "ok": True,
            "tipo": "seleccion_requerida",
            "mensaje": (
                "Se encontraron varios registros de baja de nómina "
                "para el criterio indicado. Solicita al usuario que "
                "seleccione el registro correcto."
            ),
            "registros": opciones
        }

    except HTTPException as exc:
        return {
            "ok": False,
            "codigo": "ERROR_CONSULTA",
            "mensaje": str(exc.detail)
        }

    except Exception:
        return {
            "ok": False,
            "codigo": "ERROR_INTERNO",
            "mensaje": "Ocurrió un error al consultar los registros de baja de nómina."
        }
