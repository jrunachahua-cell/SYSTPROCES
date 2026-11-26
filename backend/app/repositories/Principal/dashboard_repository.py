
"""
=========================================================
REPOSITORY DEL DASHBOARD
=========================================================

Responsabilidad:
- Realizar consultas directamente a SQL Server.
- No contener lógica de presentación.
- No devolver información sensible innecesaria.
=========================================================
"""
from datetime import datetime
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database.connection import engine


class DashboardRepository:

    # =====================================================
    # VERIFICAR CONEXIÓN
    # =====================================================

    @staticmethod
    def verificar_conexion() -> bool:
        """
        Verifica si existe conexión con SQL Server.
        """

        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))

            return True

        except SQLAlchemyError:
            return False

    # =====================================================
    # RESUMEN GENERAL DEL DASHBOARD
    # =====================================================
    @staticmethod
    def obtener_resumen_general():
        """
        Obtiene las seis estadísticas principales del sistema.
        Los padrones se contabilizan desde la tabla común PadronFlota.
        Una empresa se considera activa si tiene al menos un código
        activo cuya condición sea VIGENTE.
        """

        sql = text("""
            SELECT

                -- USUARIOS ACTIVOS
                (
                    SELECT COUNT(*)
                    FROM dbo.Usuario
                    WHERE Eliminado = 0
                ) AS usuarios_activos,

                -- EMPRESAS ACTIVAS
                (
                    SELECT COUNT(*)
                    FROM dbo.Empresa E
                    WHERE EXISTS (
                        SELECT 1
                        FROM dbo.CodigoEmpresa CE
                        INNER JOIN dbo.Condicion C
                            ON C.IdCondicion = CE.IdCondicion
                        WHERE CE.IdEmpresa = E.IdEmpresa
                          AND CE.Estado = 1
                          AND UPPER(
                              LTRIM(RTRIM(C.NombreCondicion))
                          ) = 'VIGENTE'
                    )
                ) AS empresas_activas,

                -- BAJAS DE NÓMINA REGISTRADAS
                (
                    SELECT COUNT(*)
                    FROM dbo.BajaNomina
                ) AS bajas_nomina,

                -- CÓDIGOS DE EMPRESA ACTIVOS Y VIGENTES
                (
                    SELECT COUNT(*)
                    FROM dbo.CodigoEmpresa CE
                    INNER JOIN dbo.Condicion C
                        ON C.IdCondicion = CE.IdCondicion
                    WHERE CE.Estado = 1
                      AND UPPER(
                          LTRIM(RTRIM(C.NombreCondicion))
                      ) = 'VIGENTE'
                ) AS codigos_empresa_activos,

                -- TODOS LOS PADRONES ACTIVOS
                (
                    SELECT COUNT(*)
                    FROM dbo.PadronFlota
                    WHERE Estado = 1
                ) AS padrones_vehiculares_activos,

                -- TARJETAS TUC REGISTRADAS
                (
                    SELECT COUNT(*)
                    FROM dbo.TarjetaTUC
                ) AS tarjetas_tuc_registradas
        """)

        with engine.connect() as connection:
            resultado = connection.execute(sql)
            fila = resultado.mappings().one()

            return {
                "usuarios_activos": int(fila["usuarios_activos"]),
                "empresas_activas": int(fila["empresas_activas"]),
                "bajas_nomina": int(fila["bajas_nomina"]),
                "codigos_empresa_activos": int(
                    fila["codigos_empresa_activos"]
                ),
                "padrones_vehiculares_activos": int(
                    fila["padrones_vehiculares_activos"]
                ),
                "tarjetas_tuc_registradas": int(
                    fila["tarjetas_tuc_registradas"]
                ),
            }
    # =====================================================
    # CONTAR USUARIOS
    # =====================================================

    @staticmethod
    def contar_usuarios() -> int | None:
        """
        Cuenta los usuarios que no están eliminados.
        """

        try:
            with engine.connect() as connection:
                resultado = connection.execute(
                    text("""
                        SELECT COUNT(*)
                        FROM dbo.Usuario
                        WHERE Eliminado = 0
                    """)
                )

                return int(resultado.scalar_one())

        except SQLAlchemyError:
            return None

    # =====================================================
    # CONTAR TODAS LAS EMPRESAS ACTIVAS
    # =====================================================
    @staticmethod
    def contar_empresas_activas() -> int:
        """
        Cuenta las empresas que tienen al menos un código
        activo con condición VIGENTE.
        """

        sql = text("""
            SELECT COUNT(*)
            FROM dbo.Empresa E
            WHERE EXISTS (
                SELECT 1
                FROM dbo.CodigoEmpresa CE
                INNER JOIN dbo.Condicion C
                    ON C.IdCondicion = CE.IdCondicion
                WHERE CE.IdEmpresa = E.IdEmpresa
                  AND CE.Estado = 1
                  AND UPPER(
                      LTRIM(RTRIM(C.NombreCondicion))
                  ) = 'VIGENTE'
            )
        """)

        with engine.connect() as connection:
            resultado = connection.execute(sql)
            return int(resultado.scalar_one())

    # =====================================================
    # RESUMEN DE EMPRESAS ACTIVAS AGRUPADAS POR PROVINCIA
    # =====================================================

    @staticmethod
    def listar_resumen_empresas_activas_por_provincia():

        sql = text("""
            SELECT
                D.IdDepartamento AS id_departamento,
                D.NombreDepartamento AS departamento,

                P.IdProvincia AS id_provincia,
                P.NombreProvincia AS provincia,

                COUNT(DISTINCT E.IdEmpresa) AS total_empresas

            FROM dbo.Empresa E

            INNER JOIN dbo.Distrito DT
                ON DT.IdDistrito = E.IdDistrito

            INNER JOIN dbo.Provincia P
                ON P.IdProvincia = DT.IdProvincia

            INNER JOIN dbo.Departamento D
                ON D.IdDepartamento = P.IdDepartamento

            WHERE
                EXISTS (
                    SELECT 1
                    FROM dbo.CodigoEmpresa CE
                    INNER JOIN dbo.Condicion C
                        ON C.IdCondicion = CE.IdCondicion
                    WHERE CE.IdEmpresa = E.IdEmpresa
                    AND CE.Estado = 1
                    AND UPPER(
                        LTRIM(RTRIM(C.NombreCondicion))
                    ) = 'VIGENTE'
                )
                AND DT.Estado = 1
                AND P.Estado = 1
                AND D.Estado = 1

            GROUP BY
                D.IdDepartamento,
                D.NombreDepartamento,
                P.IdProvincia,
                P.NombreProvincia

            ORDER BY
                D.NombreDepartamento ASC,
                P.NombreProvincia ASC
        """)

        with engine.connect() as connection:
            resultado = connection.execute(sql)

            return [
                dict(fila)
                for fila in resultado.mappings().all()
            ]
    # =====================================================
    # DETALLE DE EMPRESAS ACTIVAS DE UNA PROVINCIA
    # =====================================================

    @staticmethod
    def listar_empresas_activas_provincia(
        id_provincia: int
    ):

        sql = text("""
            SELECT
                D.IdDepartamento AS id_departamento,
                D.NombreDepartamento AS departamento,

                P.IdProvincia AS id_provincia,
                P.NombreProvincia AS provincia,

                E.IdEmpresa AS id_empresa,
                E.RUC AS ruc,
                E.RazonSocial AS razon_social

            FROM dbo.Empresa E

            INNER JOIN dbo.Distrito DT
                ON DT.IdDistrito = E.IdDistrito

            INNER JOIN dbo.Provincia P
                ON P.IdProvincia = DT.IdProvincia

            INNER JOIN dbo.Departamento D
                ON D.IdDepartamento = P.IdDepartamento

            WHERE
                EXISTS (
                    SELECT 1
                    FROM dbo.CodigoEmpresa CE
                    INNER JOIN dbo.Condicion C
                        ON C.IdCondicion = CE.IdCondicion
                    WHERE CE.IdEmpresa = E.IdEmpresa
                    AND CE.Estado = 1
                    AND UPPER(
                        LTRIM(RTRIM(C.NombreCondicion))
                    ) = 'VIGENTE'
                )
                AND P.IdProvincia = :id_provincia
                AND DT.Estado = 1
                AND P.Estado = 1
                AND D.Estado = 1

            ORDER BY
                E.RazonSocial ASC,
                E.RUC ASC
        """)

        with engine.connect() as connection:
            resultado = connection.execute(
                sql,
                {"id_provincia": id_provincia}
            )

            return [
                dict(fila)
                for fila in resultado.mappings().all()
            ]
    # =====================================================
    # CÓDIGOS ACTIVOS AGRUPADOS POR TIPO DE SERVICIO
    # =====================================================

    @staticmethod
    def listar_codigos_activos_por_tipo_servicio():
        """
        Devuelve todos los tipos de servicio activos
        y la cantidad de códigos de empresa vigentes
        asociados a cada uno.

        Los tipos sin códigos también aparecen con total 0.
        """

        sql = text("""
            SELECT

                TS.IdTipoServicio AS id_tipo_servicio,

                TS.NombreTipoServicio AS tipo_servicio,

                COUNT(CE.IdCodigoEmpresa) AS total_codigos

            FROM dbo.TipoServicio TS

            LEFT JOIN dbo.CodigoEmpresa CE
                ON CE.IdTipoServicio = TS.IdTipoServicio
                AND CE.Estado = 1
                AND EXISTS (
                    SELECT 1
                    FROM dbo.Condicion C
                    WHERE
                        C.IdCondicion = CE.IdCondicion
                        AND UPPER(
                            LTRIM(RTRIM(C.NombreCondicion))
                        ) = 'VIGENTE'
                )

            WHERE TS.Estado = 1

            GROUP BY
                TS.IdTipoServicio,
                TS.NombreTipoServicio

            ORDER BY
                TS.NombreTipoServicio ASC
        """)

        with engine.connect() as connection:

            resultado = connection.execute(sql)

            return [
                dict(fila)
                for fila in resultado.mappings().all()
            ]
    # =====================================================
    # OBTENER TIPO DE SERVICIO ACTIVO
    # =====================================================

    @staticmethod
    def obtener_tipo_servicio_activo(id_tipo_servicio):
        """
        Obtiene un tipo de servicio activo por su ID.
        """

        sql = text("""
            SELECT

                IdTipoServicio AS id_tipo_servicio,

                NombreTipoServicio AS tipo_servicio

            FROM dbo.TipoServicio

            WHERE
                IdTipoServicio = :id_tipo_servicio
                AND Estado = 1
        """)

        with engine.connect() as connection:

            resultado = connection.execute(
                sql,
                {
                    "id_tipo_servicio": id_tipo_servicio
                }
            )

            fila = resultado.mappings().first()

            return dict(fila) if fila else None
    # =====================================================
    # DETALLE DE CÓDIGOS ACTIVOS POR TIPO DE SERVICIO
    # =====================================================

    @staticmethod
    def listar_codigos_activos_por_tipo(
        id_tipo_servicio
    ):
        """
        Devuelve los códigos activos y vigentes
        asociados a un tipo de servicio.

        Incluye el código nuevo, anterior y razón social.
        """

        sql = text("""
            SELECT

                CE.NuevoCodigo AS codigo_nuevo,

                CE.CodigoAnterior AS codigo_anterior,

                E.RazonSocial AS razon_social

            FROM dbo.CodigoEmpresa CE

            INNER JOIN dbo.Empresa E
                ON E.IdEmpresa = CE.IdEmpresa

            INNER JOIN dbo.Condicion C
                ON C.IdCondicion = CE.IdCondicion

            WHERE
                CE.IdTipoServicio = :id_tipo_servicio
                AND CE.Estado = 1
                AND UPPER(
                    LTRIM(RTRIM(C.NombreCondicion))
                ) = 'VIGENTE'

            ORDER BY
                E.RazonSocial ASC,
                CE.NuevoCodigo ASC
        """)

        with engine.connect() as connection:

            resultado = connection.execute(
                sql,
                {
                    "id_tipo_servicio": id_tipo_servicio
                }
            )

            return [
                dict(fila)
                for fila in resultado.mappings().all()
            ]

    # =====================================================
    # TARJETAS TUC - RESUMEN PARA GRÁFICA DE DONA *
    # =====================================================

    @staticmethod
    def obtener_resumen_tarjetas_tuc():
        query = text("""
            SELECT
                COUNT(*) AS total_tarjetas,

                SUM(
                    CASE
                        WHEN CT.IdCondicionTarjeta = 1 THEN 1
                        ELSE 0
                    END
                ) AS tarjetas_devuelta_baja,

                SUM(
                    CASE
                        WHEN CT.IdCondicionTarjeta = 2 THEN 1
                        ELSE 0
                    END
                ) AS tarjetas_error_impresion

            FROM dbo.TarjetaTUC T
            INNER JOIN dbo.CondicionTarjeta CT
                ON CT.IdCondicionTarjeta = T.IdCondicionTarjeta
        """)

        with engine.connect() as conn:
            resultado = conn.execute(query).mappings().first()

        return dict(resultado) if resultado else {
            "total_tarjetas": 0,
            "tarjetas_devuelta_baja": 0,
            "tarjetas_error_impresion": 0
        }

    # =====================================================
    # TARJETAS TUC - ERRORES DE IMPRESIÓN POR TIPO
    # =====================================================

    @staticmethod
    def listar_errores_impresion_tuc():
        query = text("""
            SELECT
                TE.IdTipoErrorImpresion AS id_tipo_error_impresion,
                TE.NombreErrorImpresion AS tipo_error,
                COUNT(T.IdTarjetaTUC) AS total_tarjetas

            FROM dbo.TipoErrorImpresion TE

            LEFT JOIN dbo.TarjetaTUC T
                ON T.IdTipoErrorImpresion = TE.IdTipoErrorImpresion
                AND T.IdCondicionTarjeta = 2

            WHERE TE.Estado = 1

            GROUP BY
                TE.IdTipoErrorImpresion,
                TE.NombreErrorImpresion

            ORDER BY
                TE.IdTipoErrorImpresion ASC
        """)

        with engine.connect() as conn:
            resultados = conn.execute(query).mappings().all()

        return [dict(fila) for fila in resultados]

    # =====================================================
    # TARJETAS TUC - VERIFICAR TIPO DE ERROR ACTIVO
    # =====================================================

    @staticmethod
    def obtener_tipo_error_impresion_activo(id_tipo_error):
        query = text("""
            SELECT
                IdTipoErrorImpresion AS id_tipo_error_impresion,
                NombreErrorImpresion AS tipo_error

            FROM dbo.TipoErrorImpresion

            WHERE IdTipoErrorImpresion = :id_tipo_error
              AND Estado = 1
        """)

        with engine.connect() as conn:
            resultado = conn.execute(
                query,
                {"id_tipo_error": id_tipo_error}
            ).mappings().first()

        return dict(resultado) if resultado else None

    # =====================================================
    # TARJETAS TUC - DETALLE POR TIPO DE ERROR
    # =====================================================

    @staticmethod
    def listar_tarjetas_tuc_por_error(id_tipo_error):
        query = text("""
            SELECT
                T.Serie AS serie,
                T.Placa AS placa,
                E.RazonSocial AS razon_social,
                TS.NombreTipoServicio AS tipo_servicio

            FROM dbo.TarjetaTUC T

            INNER JOIN dbo.Empresa E
                ON E.IdEmpresa = T.IdEmpresa

            INNER JOIN dbo.TipoServicio TS
                ON TS.IdTipoServicio = T.IdTipoServicio

            WHERE T.IdTipoErrorImpresion = :id_tipo_error
              AND T.IdCondicionTarjeta = 2

            ORDER BY
                T.Serie ASC
        """)

        with engine.connect() as conn:
            resultados = conn.execute(
                query,
                {"id_tipo_error": id_tipo_error}
            ).mappings().all()

        return [dict(fila) for fila in resultados]

    # =====================================================
    # BAJAS DE NÓMINA - RESUMEN PARA GRÁFICA DE DONA **
    # =====================================================
    @staticmethod
    def obtener_resumen_bajas_nomina(
        id_usuario: int = None,
        anio: int = None
    ):
        fecha_inicio = (
            datetime(anio, 1, 1)
            if anio is not None
            else None
        )

        fecha_fin = (
            datetime(anio + 1, 1, 1)
            if anio is not None
            else None
        )

        sql = text("""
            SELECT
                COUNT(*) AS total,

                SUM(
                    CASE
                        WHEN UPPER(LTRIM(RTRIM(BN.Estado))) = 'COMPLETADO'
                        AND UPPER(LTRIM(RTRIM(
                            ISNULL(BN.EstadoOperativo, '')
                        ))) = 'EJECUTADO'
                        THEN 1 ELSE 0
                    END
                ) AS ejecutados,

                SUM(
                    CASE
                        WHEN UPPER(LTRIM(RTRIM(BN.Estado))) = 'COMPLETADO'
                        AND UPPER(LTRIM(RTRIM(
                            ISNULL(BN.EstadoOperativo, '')
                        ))) = 'NO EJECUTADO'
                        THEN 1 ELSE 0
                    END
                ) AS no_ejecutados,

                SUM(
                    CASE
                        WHEN UPPER(LTRIM(RTRIM(BN.Estado))) = 'EN PROCESO'
                        THEN 1 ELSE 0
                    END
                ) AS en_proceso

            FROM dbo.BajaNomina BN

            WHERE
                (:id_usuario IS NULL OR BN.IdUsuario = :id_usuario)

                AND (
                    :fecha_inicio IS NULL
                    OR (
                        BN.FechaCreacion >= :fecha_inicio
                        AND BN.FechaCreacion < :fecha_fin
                    )
                )
        """)

        with engine.connect() as conn:
            fila = conn.execute(
                sql,
                {
                    "id_usuario": id_usuario,
                    "fecha_inicio": fecha_inicio,
                    "fecha_fin": fecha_fin,
                }
            ).mappings().first()

        return {
            "total": int(fila["total"] or 0),
            "ejecutados": int(fila["ejecutados"] or 0),
            "no_ejecutados": int(fila["no_ejecutados"] or 0),
            "en_proceso": int(fila["en_proceso"] or 0),
        }
    # =====================================================
    # BAJAS DE NÓMINA - DETALLE POR CATEGORÍA
    # =====================================================

    @staticmethod
    def listar_detalle_bajas_nomina(
        categoria: str,
        id_usuario: int = None,
        anio: int = None
    ):
        fecha_inicio = (
            datetime(anio, 1, 1)
            if anio is not None
            else None
        )

        fecha_fin = (
            datetime(anio + 1, 1, 1)
            if anio is not None
            else None
        )

        sql = text("""
            SELECT
                BN.NumeroRecepcion AS numero_recepcion,
                BN.Expediente AS expediente,

                COALESCE(
                    NULLIF(LTRIM(RTRIM(E.RazonSocial)), ''),
                    NULLIF(LTRIM(RTRIM(E.NombreComercial)), ''),
                    'SIN EMPRESA'
                ) AS empresa,

                BN.Nombres AS conductor,

                LTRIM(RTRIM(
                    CONCAT(U.Nombres, ' ', U.Apellidos)
                )) AS usuario

            FROM dbo.BajaNomina BN

            LEFT JOIN dbo.Empresa E
                ON E.IdEmpresa = BN.IdEmpresa

            LEFT JOIN dbo.Usuario U
                ON U.IdUsuario = BN.IdUsuario

            WHERE
                (:id_usuario IS NULL OR BN.IdUsuario = :id_usuario)

                AND (
                    :fecha_inicio IS NULL
                    OR (
                        BN.FechaCreacion >= :fecha_inicio
                        AND BN.FechaCreacion < :fecha_fin
                    )
                )

                AND (
                    (
                        :categoria = 'EN PROCESO'
                        AND UPPER(LTRIM(RTRIM(BN.Estado))) = 'EN PROCESO'
                    )

                    OR

                    (
                        :categoria = 'EJECUTADO'
                        AND UPPER(LTRIM(RTRIM(BN.Estado))) = 'COMPLETADO'
                        AND UPPER(LTRIM(RTRIM(
                            ISNULL(BN.EstadoOperativo, '')
                        ))) = 'EJECUTADO'
                    )

                    OR

                    (
                        :categoria = 'NO EJECUTADO'
                        AND UPPER(LTRIM(RTRIM(BN.Estado))) = 'COMPLETADO'
                        AND UPPER(LTRIM(RTRIM(
                            ISNULL(BN.EstadoOperativo, '')
                        ))) = 'NO EJECUTADO'
                    )
                )

            ORDER BY BN.FechaCreacion DESC
        """)

        with engine.connect() as conn:
            resultados = conn.execute(
                sql,
                {
                    "categoria": categoria,
                    "id_usuario": id_usuario,
                    "fecha_inicio": fecha_inicio,
                    "fecha_fin": fecha_fin,
                }
            ).mappings().all()

        return [dict(fila) for fila in resultados]
