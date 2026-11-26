"""
=========================================================
REPOSITORY DEL MÓDULO TARJETA TUC
=========================================================

Responsabilidad:

- Acceder a SQL Server.
- Ejecutar consultas SQL.
- No contiene lógica de negocio.

Las consultas de lectura utilizan JOIN para devolver
también los nombres descriptivos de las relaciones.

=========================================================
"""

from typing import Optional

from sqlalchemy import text

from app.database.connection import engine


class TarjetaTUCRepository:
    """
    Repositorio encargado de las operaciones
    sobre la tabla TarjetaTUC.
    """

    # =====================================================
    # OBTENER TODAS
    # =====================================================

    @staticmethod
    def obtener_todos():

        sql = text("""
            SELECT

                T.IdTarjetaTUC
                    AS id_tarjeta_tuc,

                T.Serie
                    AS serie,

                T.Placa
                    AS placa,

                T.Fecha
                    AS fecha,


                -- =========================================
                -- EMPRESA
                -- =========================================

                T.IdEmpresa
                    AS id_empresa,

                E.RazonSocial
                    AS empresa,


                -- =========================================
                -- TIPO DE SERVICIO
                -- =========================================

                T.IdTipoServicio
                    AS id_tipo_servicio,

                TS.NombreTipoServicio
                    AS tipo_servicio,


                -- =========================================
                -- CONDICIÓN
                -- =========================================

                T.IdCondicionTarjeta
                    AS id_condicion_tarjeta,

                CT.NombreCondicionTarjeta
                    AS condicion_tarjeta,


                -- =========================================
                -- ERROR DE IMPRESIÓN
                -- =========================================

                T.IdTipoErrorImpresion
                    AS id_tipo_error_impresion,

                TE.NombreErrorImpresion
                    AS error_impresion

            FROM dbo.TarjetaTUC T

            LEFT JOIN dbo.Empresa E
                ON E.IdEmpresa = T.IdEmpresa

            LEFT JOIN dbo.TipoServicio TS
                ON TS.IdTipoServicio = T.IdTipoServicio

            LEFT JOIN dbo.CondicionTarjeta CT
                ON CT.IdCondicionTarjeta =
                   T.IdCondicionTarjeta

            LEFT JOIN dbo.TipoErrorImpresion TE
                ON TE.IdTipoErrorImpresion =
                   T.IdTipoErrorImpresion

            ORDER BY
                T.IdTarjetaTUC DESC
        """)

        with engine.connect() as conn:

            resultado = conn.execute(sql)

            return resultado.mappings().all()

    # =====================================================
    # OBTENER POR ID
    # =====================================================

    @staticmethod
    def obtener_por_id(
        id_tarjeta_tuc: int
    ):

        sql = text("""
            SELECT

                T.IdTarjetaTUC
                    AS id_tarjeta_tuc,

                T.Serie
                    AS serie,

                T.Placa
                    AS placa,

                T.Fecha
                    AS fecha,


                -- =========================================
                -- EMPRESA
                -- =========================================

                T.IdEmpresa
                    AS id_empresa,

                E.RazonSocial
                    AS empresa,


                -- =========================================
                -- TIPO DE SERVICIO
                -- =========================================

                T.IdTipoServicio
                    AS id_tipo_servicio,

                TS.NombreTipoServicio
                    AS tipo_servicio,


                -- =========================================
                -- CONDICIÓN
                -- =========================================

                T.IdCondicionTarjeta
                    AS id_condicion_tarjeta,

                CT.NombreCondicionTarjeta
                    AS condicion_tarjeta,


                -- =========================================
                -- ERROR DE IMPRESIÓN
                -- =========================================

                T.IdTipoErrorImpresion
                    AS id_tipo_error_impresion,

                TE.NombreErrorImpresion
                    AS error_impresion

            FROM dbo.TarjetaTUC T

            LEFT JOIN dbo.Empresa E
                ON E.IdEmpresa = T.IdEmpresa

            LEFT JOIN dbo.TipoServicio TS
                ON TS.IdTipoServicio = T.IdTipoServicio

            LEFT JOIN dbo.CondicionTarjeta CT
                ON CT.IdCondicionTarjeta =
                   T.IdCondicionTarjeta

            LEFT JOIN dbo.TipoErrorImpresion TE
                ON TE.IdTipoErrorImpresion =
                   T.IdTipoErrorImpresion

            WHERE
                T.IdTarjetaTUC = :id_tarjeta_tuc
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {
                    "id_tarjeta_tuc": id_tarjeta_tuc
                }
            )

            return resultado.mappings().first()

    # =====================================================
    # BUSCAR POR SERIE + PLACA + TIPO DE SERVICIO
    # =====================================================
    @staticmethod
    def obtener_por_serie_placa_servicio(
        serie: int,
        placa: str,
        id_tipo_servicio: int
    ):

        sql = text("""
            SELECT

                IdTarjetaTUC
                    AS id_tarjeta_tuc,

                Serie
                    AS serie,

                Placa
                    AS placa,

                Fecha
                    AS fecha,

                IdEmpresa
                    AS id_empresa,

                IdTipoServicio
                    AS id_tipo_servicio,

                IdCondicionTarjeta
                    AS id_condicion_tarjeta,

                IdTipoErrorImpresion
                    AS id_tipo_error_impresion

            FROM dbo.TarjetaTUC

            WHERE
                Serie = :serie

                AND Placa = :placa

                AND IdTipoServicio =
                    :id_tipo_servicio
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {
                    "serie": serie,

                    "placa": placa,

                    "id_tipo_servicio":
                        id_tipo_servicio
                }
            )

            return resultado.mappings().first()

    # =====================================================
    # BUSCAR DUPLICADOS PARA IMPORTACIÓN
    # =====================================================
    @staticmethod
    def buscar_duplicado_importacion(
        serie: int,
        placa: str,
        id_tipo_servicio: int,
    ):
        sql = text("""
            SELECT TOP 1
                IdTarjetaTUC AS id_tarjeta_tuc,
                Serie AS serie,
                Placa AS placa,
                IdTipoServicio AS id_tipo_servicio,
                'SERIE' AS campo_duplicado
            FROM dbo.TarjetaTUC
            WHERE Serie = :serie
            AND IdTipoServicio = :id_tipo_servicio
            ORDER BY IdTarjetaTUC
        """)

        with engine.connect() as conn:
            fila = conn.execute(
                sql,
                {
                    "serie": serie,
                    "id_tipo_servicio": id_tipo_servicio,
                },
            ).mappings().first()

            return dict(fila) if fila else None
    # =====================================================
    # CREAR
    # =====================================================

    @staticmethod
    def crear(
        serie: int,
        placa: str,
        id_empresa: int,
        id_tipo_servicio: int,
        id_condicion_tarjeta: int,
        id_tipo_error_impresion: Optional[int]
    ):

        sql = text("""
            INSERT INTO dbo.TarjetaTUC
            (
                Serie,
                Placa,
                IdEmpresa,
                IdTipoServicio,
                IdCondicionTarjeta,
                IdTipoErrorImpresion
            )

            OUTPUT INSERTED.IdTarjetaTUC

            VALUES
            (
                :serie,
                :placa,
                :id_empresa,
                :id_tipo_servicio,
                :id_condicion_tarjeta,
                :id_tipo_error_impresion
            )
        """)

        with engine.begin() as conn:

            resultado = conn.execute(
                sql,
                {
                    "serie": serie,

                    "placa": placa,

                    "id_empresa": id_empresa,

                    "id_tipo_servicio":
                        id_tipo_servicio,

                    "id_condicion_tarjeta":
                        id_condicion_tarjeta,

                    "id_tipo_error_impresion":
                        id_tipo_error_impresion
                }
            )

            return resultado.scalar()
    # =========================================================
    # ACTUALIZAR
    # =========================================================

    @staticmethod
    def actualizar(
        id_tarjeta_tuc: int,
        datos: dict
    ):

        if not datos:
            return False

        # =====================================================
        # MAPEO:
        # NOMBRE DEL SCHEMA -> NOMBRE REAL SQL SERVER
        # =====================================================

        mapa_columnas = {

            "serie":
                "Serie",

            "placa":
                "Placa",

            "id_empresa":
                "IdEmpresa",

            "id_tipo_servicio":
                "IdTipoServicio",

            "id_condicion_tarjeta":
                "IdCondicionTarjeta",

            "id_tipo_error_impresion":
                "IdTipoErrorImpresion"

        }

        campos = []

        parametros = {
            "id_tarjeta_tuc":
                id_tarjeta_tuc
        }

        # =====================================================
        # CONSTRUIR UPDATE
        # =====================================================

        for campo, valor in datos.items():

            columna_sql = mapa_columnas.get(campo)

            if not columna_sql:
                continue

            campos.append(
                f"{columna_sql} = :{campo}"
            )

            parametros[campo] = valor

        # =====================================================
        # SEGURIDAD
        # =====================================================

        if not campos:
            return False

        # =====================================================
        # SQL
        # =====================================================

        sql = text(f"""
            UPDATE dbo.TarjetaTUC

            SET
                {", ".join(campos)}

            WHERE
                IdTarjetaTUC = :id_tarjeta_tuc
        """)

        # =====================================================
        # EJECUTAR
        # =====================================================

        with engine.begin() as conn:

            resultado = conn.execute(
                sql,
                parametros
            )

            return resultado.rowcount > 0

    # =====================================================
    # BUSCAR EMPRESA POR RUC
    # =====================================================

    @staticmethod
    def obtener_empresa_por_ruc(ruc: str):
        sql = text("""
            SELECT
                IdEmpresa AS id_empresa,
                RUC AS ruc,
                RazonSocial AS razon_social
            FROM dbo.Empresa
            WHERE LTRIM(RTRIM(RUC)) = :ruc
        """)

        with engine.connect() as conn:
            fila = conn.execute(
                sql, {"ruc": ruc}
            ).mappings().first()

            return dict(fila) if fila else None

    # =====================================================
    # BUSCAR EMPRESA POR RAZÓN SOCIAL
    # =====================================================

    @staticmethod
    def obtener_empresa_por_nombre(nombre: str):
        sql = text("""
            SELECT
                IdEmpresa AS id_empresa,
                RUC AS ruc,
                RazonSocial AS razon_social
            FROM dbo.Empresa
            WHERE LTRIM(RTRIM(RazonSocial))
                COLLATE Latin1_General_100_CI_AS
                =
                LTRIM(RTRIM(:nombre))
                COLLATE Latin1_General_100_CI_AS
        """)

        with engine.connect() as conn:
            fila = conn.execute(
                sql, {"nombre": nombre}
            ).mappings().first()

            return dict(fila) if fila else None

    # =====================================================
    # BUSCAR TIPO DE SERVICIO POR NOMBRE
    # =====================================================

    @staticmethod
    def obtener_tipo_servicio_por_nombre(nombre: str):
        sql = text("""
            SELECT
                IdTipoServicio AS id_tipo_servicio,
                NombreTipoServicio AS nombre
            FROM dbo.TipoServicio
            WHERE UPPER(LTRIM(RTRIM(NombreTipoServicio)))
                = UPPER(LTRIM(RTRIM(:nombre)))
        """)

        with engine.connect() as conn:
            fila = conn.execute(
                sql, {"nombre": nombre}
            ).mappings().first()

            return dict(fila) if fila else None

    # =====================================================
    # BUSCAR CONDICIÓN DE TARJETA POR NOMBRE
    # =====================================================

    @staticmethod
    def obtener_condicion_tarjeta_por_nombre(nombre: str):
        sql = text("""
            SELECT
                IdCondicionTarjeta AS id_condicion_tarjeta,
                NombreCondicionTarjeta AS nombre
            FROM dbo.CondicionTarjeta
            WHERE UPPER(LTRIM(RTRIM(NombreCondicionTarjeta)))
                = UPPER(LTRIM(RTRIM(:nombre)))
        """)

        with engine.connect() as conn:
            fila = conn.execute(
                sql, {"nombre": nombre}
            ).mappings().first()

            return dict(fila) if fila else None

    # =====================================================
    # BUSCAR TIPO DE ERROR DE IMPRESIÓN POR NOMBRE
    # =====================================================

    @staticmethod
    def obtener_error_impresion_por_nombre(nombre: str):
        sql = text("""
            SELECT
                IdTipoErrorImpresion AS id_tipo_error_impresion,
                NombreErrorImpresion AS nombre
            FROM dbo.TipoErrorImpresion
            WHERE UPPER(LTRIM(RTRIM(NombreErrorImpresion)))
                = UPPER(LTRIM(RTRIM(:nombre)))
        """)

        with engine.connect() as conn:
            fila = conn.execute(
                sql, {"nombre": nombre}
            ).mappings().first()

            return dict(fila) if fila else None

    # =====================================================
    # CREAR UNA TARJETA PARA IMPORTACIÓN
    # =====================================================

    @staticmethod
    def crear_importacion(datos: dict):
        sql = text("""
            INSERT INTO dbo.TarjetaTUC (
                Serie,
                Placa,
                IdEmpresa,
                IdTipoServicio,
                IdCondicionTarjeta,
                IdTipoErrorImpresion
            )
            OUTPUT INSERTED.IdTarjetaTUC
            VALUES (
                :serie,
                :placa,
                :id_empresa,
                :id_tipo_servicio,
                :id_condicion_tarjeta,
                :id_tipo_error_impresion
            )
        """)

        with engine.begin() as conn:
            return conn.execute(
                sql, datos
            ).scalar_one()
