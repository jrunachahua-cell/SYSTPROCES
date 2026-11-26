
"""
=========================================================
HERRAMIENTA DE CONSULTA DE CÓDIGOS REGISTRALES
=========================================================

Responsabilidad:

- Validar el permiso del usuario.
- Consultar los códigos registrales.
- Devolver información del sistema.
- No ejecutar SQL directamente.
=========================================================
"""

from app.repositories.Secundario.permiso_repository import (
    PermisoRepository
)

from app.services.Principal.codigo_empresa_service import (
    CodigoEmpresaService
)


def consultar_codigo_empresa(
    id_empresa: int,
    id_usuario: int
) -> dict:

    # =====================================================
    # 1. VALIDAR PERMISO
    # =====================================================

    try:

        autorizado = PermisoRepository.tiene_permiso(
            id_usuario=id_usuario,
            modulo="codigoEmpresa",
            accion="ver"
        )

    except Exception:

        return {
            "ok": False,
            "codigo": "ERROR_PERMISOS",
            "mensaje": (
                "No fue posible verificar tus permisos "
                "para consultar los códigos registrales."
            )
        }

    if not autorizado:

        return {
            "ok": False,
            "codigo": "SIN_PERMISO",
            "mensaje": (
                "No cuentas con autorización para "
                "consultar los códigos registrales."
            )
        }

    # =====================================================
    # 2. CONSULTAR CÓDIGOS REGISTRALES
    # =====================================================

    try:

        resultado = CodigoEmpresaService.consultar_por_empresa(
            id_empresa
        )

        return {
            "ok": True,
            **resultado
        }

    except Exception:

        return {
            "ok": False,
            "codigo": "ERROR_CONSULTA",
            "mensaje": (
                "No fue posible consultar los códigos "
                "registrales de la empresa."
            )
        }
