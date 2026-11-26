"""
=========================================================
Repository del Asistente
=========================================================

Responsabilidad:
- Consultar empresas.
- Consultar códigos registrales.
- Consultar representantes legales.
- Ejecutar exclusivamente consultas SQL controladas.
- No decidir permisos ni interpretar preguntas.
=========================================================
"""

from sqlalchemy import text

from app.database.connection import engine


class AsistenteRepository:

    # =====================================================
    # BUSCAR EMPRESAS POR RUC O RAZÓN SOCIAL
    # =====================================================

    @staticmethod
    def buscar_empresas(termino: str):

        termino = termino.strip()

        if not termino:
            return []

        query = text("""
            SELECT TOP 10
                E.IdEmpresa AS id_empresa,
                E.RUC AS ruc,
                E.RazonSocial AS razon_social
            FROM dbo.Empresa E
            WHERE
                E.RUC = :termino
                OR UPPER(LTRIM(RTRIM(E.RazonSocial)))
                   LIKE UPPER(:patron)
            ORDER BY
                CASE
                    WHEN E.RUC = :termino THEN 0
                    WHEN UPPER(LTRIM(RTRIM(E.RazonSocial)))
                         = UPPER(:termino) THEN 1
                    ELSE 2
                END,
                E.RazonSocial
        """)

        with engine.connect() as connection:
            result = connection.execute(
                query,
                {
                    "termino": termino,
                    "patron": f"%{termino}%"
                }
            )

            return [
                dict(row._mapping)
                for row in result
            ]

    # =====================================================
    # CONSULTAR CÓDIGOS REGISTRALES DE UNA EMPRESA
    # =====================================================

    @staticmethod
    def obtener_codigos_empresa(id_empresa: int):

        query = text("""
            SELECT
                CE.IdCodigoEmpresa AS id_codigo_empresa,
                CE.NuevoCodigo AS nuevo_codigo,
                CE.CodigoAnterior AS codigo_anterior,
                CE.Observacion AS observacion,
                CE.IdTipoServicio AS id_tipo_servicio,
                CE.IdCondicion AS id_condicion,
                C.NombreCondicion AS condicion,
                CE.Estado AS estado
            FROM dbo.CodigoEmpresa CE
            LEFT JOIN dbo.Condicion C
                ON C.IdCondicion = CE.IdCondicion
            WHERE CE.IdEmpresa = :id_empresa
            ORDER BY CE.IdCodigoEmpresa DESC
        """)

        with engine.connect() as connection:
            result = connection.execute(
                query,
                {"id_empresa": id_empresa}
            )

            return [
                dict(row._mapping)
                for row in result
            ]

    # =====================================================
    # CONSULTAR REPRESENTANTE LEGAL
    # =====================================================

    @staticmethod
    def obtener_representante_legal(id_empresa: int):

        query = text("""
            SELECT
                E.IdEmpresa AS id_empresa,
                E.RUC AS ruc,
                E.RazonSocial AS razon_social,
                E.RepresentanteLegal AS representante_legal,
                E.DNIRepresentante AS dni_representante,
                E.CargoRepresentante AS cargo_representante
            FROM dbo.Empresa E
            WHERE E.IdEmpresa = :id_empresa
        """)

        with engine.connect() as connection:
            result = connection.execute(
                query,
                {"id_empresa": id_empresa}
            )

            row = result.fetchone()

            if row is None:
                return None

            return dict(row._mapping)
