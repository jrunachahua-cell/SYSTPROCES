
"""
=========================================================
SERVICE DEL DASHBOARD
=========================================================

Responsabilidad:
- Coordinar el repositorio.
- Preparar los datos de respuesta.
- Gestionar los casos sin resultados.
- No ejecutar consultas SQL directamente.
=========================================================
"""

from time import perf_counter

from fastapi import HTTPException

from app.repositories.Principal.dashboard_repository import (
    DashboardRepository,
)


class DashboardService:

    # =====================================================
    # RESUMEN GENERAL DEL DASHBOARD *
    # =====================================================

    @staticmethod
    def obtener_resumen_general():
        """
        Devuelve las estadísticas reales del dashboard.
        """

        return DashboardRepository.obtener_resumen_general()

    # =====================================================
    # ESTADO DEL SISTEMA
    # =====================================================

    @staticmethod
    def obtener_estado_sistema():
        inicio = perf_counter()

        sql_conectado = DashboardRepository.verificar_conexion()

        usuarios = None

        if sql_conectado:
            usuarios = DashboardRepository.contar_usuarios()

        tiempo_ms = round(
            (perf_counter() - inicio) * 1000
        )

        return {
            "api": "En línea",
            "sql_server": (
                "Conectado"
                if sql_conectado
                else "No disponible"
            ),
            "jwt": "Activo",
            "usuarios": usuarios,
            "respuesta_ms": tiempo_ms,
        }

    # =====================================================
    # RESUMEN DE EMPRESAS ACTIVAS POR PROVINCIA
    # =====================================================

    @staticmethod
    def obtener_empresas_activas():
        """
        Devuelve el total general y el resumen por provincia.
        """

        total_empresas = (
            DashboardRepository.contar_empresas_activas()
        )

        provincias = (
            DashboardRepository
            .listar_resumen_empresas_activas_por_provincia()
        )

        return {
            "total_empresas_activas": total_empresas,
            "provincias": provincias,
        }

    # =====================================================
    # DETALLE DE EMPRESAS ACTIVAS POR PROVINCIA
    # =====================================================

    @staticmethod
    def obtener_empresas_activas_provincia(
        id_provincia: int
    ):
        """
        Devuelve las empresas activas de una provincia.
        """

        if id_provincia <= 0:
            raise HTTPException(
                status_code=400,
                detail="El ID de provincia debe ser válido."
            )

        filas = (
            DashboardRepository
            .listar_empresas_activas_provincia(
                id_provincia
            )
        )

        if not filas:
            raise HTTPException(
                status_code=404,
                detail=(
                    "No se encontraron empresas activas "
                    "en la provincia solicitada."
                ),
            )

        primera_fila = filas[0]

        empresas = [
            {
                "id_empresa": fila["id_empresa"],
                "departamento": fila["departamento"],
                "provincia": fila["provincia"],
                "ruc": fila["ruc"],
                "razon_social": fila["razon_social"],
            }
            for fila in filas
        ]

        return {
            "id_departamento": primera_fila["id_departamento"],
            "departamento": primera_fila["departamento"],
            "id_provincia": primera_fila["id_provincia"],
            "provincia": primera_fila["provincia"],
            "total_empresas": len(empresas),
            "empresas": empresas,
        }
    # =====================================================
    # RESUMEN DE CÓDIGOS ACTIVOS POR TIPO DE SERVICIO *
    # =====================================================

    @staticmethod
    def obtener_codigos_por_tipo():
        """
        Devuelve los tipos de servicio activos
        con sus respectivos totales de códigos vigentes.
        """

        tipos = (
            DashboardRepository
            .listar_codigos_activos_por_tipo_servicio()
        )

        total_general = sum(
            fila["total_codigos"]
            for fila in tipos
        )

        return {
            "total_codigos_activos": total_general,
            "tipos_servicio": tipos
        }
    # =====================================================
    # DETALLE DE CÓDIGOS ACTIVOS POR TIPO DE SERVICIO
    # =====================================================

    @staticmethod
    def obtener_codigos_por_tipo_detalle(
        id_tipo_servicio: int
    ):
        """
        Devuelve los códigos activos de un tipo de servicio.
        """

        if id_tipo_servicio <= 0:
            raise HTTPException(
                status_code=400,
                detail="El ID del tipo de servicio debe ser válido."
            )

        tipo = (
            DashboardRepository
            .obtener_tipo_servicio_activo(
                id_tipo_servicio
            )
        )

        if not tipo:
            raise HTTPException(
                status_code=404,
                detail="El tipo de servicio no existe o está inactivo."
            )

        codigos = (
            DashboardRepository
            .listar_codigos_activos_por_tipo(
                id_tipo_servicio
            )
        )

        return {
            "id_tipo_servicio": tipo["id_tipo_servicio"],
            "tipo_servicio": tipo["tipo_servicio"],
            "total_codigos": len(codigos),
            "codigos": codigos
        }

    # =====================================================
    # TARJETAS TUC - RESUMEN **
    # =====================================================

    @staticmethod
    def obtener_resumen_tarjetas_tuc():
        return DashboardRepository.obtener_resumen_tarjetas_tuc()

    # =====================================================
    # TARJETAS TUC - ERRORES DE IMPRESIÓN
    # =====================================================

    @staticmethod
    def obtener_errores_impresion_tuc():
        errores = DashboardRepository.listar_errores_impresion_tuc()

        total_general = sum(
            item["total_tarjetas"] for item in errores
        )

        return {
            "total_tarjetas": total_general,
            "errores": errores
        }

    # =====================================================
    # TARJETAS TUC - DETALLE POR ERROR
    # =====================================================

    @staticmethod
    def obtener_detalle_tarjetas_tuc_por_error(id_tipo_error: int):

        if id_tipo_error <= 0:
            raise HTTPException(
                status_code=400,
                detail="El ID del tipo de error debe ser válido."
            )

        tipo_error = (
            DashboardRepository.obtener_tipo_error_impresion_activo(
                id_tipo_error
            )
        )

        if not tipo_error:
            raise HTTPException(
                status_code=404,
                detail="El tipo de error no existe o está inactivo."
            )

        tarjetas = (
            DashboardRepository.listar_tarjetas_tuc_por_error(
                id_tipo_error
            )
        )

        return {
            "id_tipo_error_impresion": tipo_error[
                "id_tipo_error_impresion"
            ],
            "tipo_error": tipo_error["tipo_error"],
            "total_tarjetas": len(tarjetas),
            "tarjetas": tarjetas
        }

    # =====================================================
    # BAJAS DE NÓMINA - RESUMEN
    # =====================================================

    @staticmethod
    def obtener_resumen_bajas_nomina(
        usuario_actual,
        anio: int | None = None
    ):
        return DashboardRepository.obtener_resumen_bajas_nomina(
            id_usuario=None,
            anio=anio
        )

    # =====================================================
    # BAJAS DE NÓMINA - DETALLE POR CATEGORÍA
    # =====================================================

    @staticmethod
    def obtener_detalle_bajas_nomina(
        categoria: str,
        usuario_actual,
        anio: int | None = None
    ):
        """
        Todos los usuarios autorizados pueden visualizar
        el detalle general de bajas de nómina.
        """

        categoria_normalizada = " ".join(
            categoria.strip().lower().replace("-", " ").split()
        )

        categorias_permitidas = {
            "ejecutado": "EJECUTADO",
            "ejecutados": "EJECUTADO",

            "no ejecutado": "NO EJECUTADO",
            "no ejecutados": "NO EJECUTADO",

            "en proceso": "EN PROCESO"
        }

        categoria_sql = categorias_permitidas.get(
            categoria_normalizada
        )

        if not categoria_sql:
            raise HTTPException(
                status_code=400,
                detail="La categoría de baja de nómina no es válida."
            )

        registros = DashboardRepository.listar_detalle_bajas_nomina(
            categoria=categoria_sql,
            id_usuario=None,
            anio=anio
        )

        return {
            "categoria": categoria_sql,
            "total": len(registros),
            "registros": registros
        }
