"""
=========================================================
Repository de Ubicación

Responsabilidad:
- Acceder a SQL Server.
- Consultar Departamento, Provincia y Distrito.
- No contiene lógica de negocio.
=========================================================
"""

from app.database.connection import engine
from sqlalchemy import text


class UbicacionRepository:

    # =====================================================
    # DEPARTAMENTOS
    # =====================================================

    @staticmethod
    def listar_departamentos():

        query = text("""
            SELECT
                IdDepartamento AS id_departamento,
                NombreDepartamento AS nombre_departamento
            FROM Departamento
            WHERE Estado = 1
            ORDER BY NombreDepartamento
        """)

        with engine.connect() as connection:
            result = connection.execute(query)

            return [
                dict(row._mapping)
                for row in result
            ]

    # =====================================================
    # PROVINCIAS
    # =====================================================

    @staticmethod
    def listar_provincias(id_departamento: int):

        query = text("""
            SELECT
                IdProvincia AS id_provincia,
                IdDepartamento AS id_departamento,
                NombreProvincia AS nombre_provincia
            FROM Provincia
            WHERE Estado = 1
              AND IdDepartamento = :id_departamento
            ORDER BY NombreProvincia
        """)

        with engine.connect() as connection:
            result = connection.execute(
                query,
                {
                    "id_departamento": id_departamento
                }
            )

            return [
                dict(row._mapping)
                for row in result
            ]

    # =====================================================
    # DISTRITOS
    # =====================================================

    @staticmethod
    def listar_distritos(id_provincia: int):

        query = text("""
            SELECT
                IdDistrito AS id_distrito,
                IdProvincia AS id_provincia,
                NombreDistrito AS nombre_distrito
            FROM Distrito
            WHERE Estado = 1
              AND IdProvincia = :id_provincia
            ORDER BY NombreDistrito
        """)

        with engine.connect() as connection:
            result = connection.execute(
                query,
                {
                    "id_provincia": id_provincia
                }
            )

            return [
                dict(row._mapping)
                for row in result
            ]

    # =====================================================
    # UBICACIÓN POR DISTRITO
    # =====================================================

    @staticmethod
    def obtener_por_distrito(id_distrito: int):

        query = text("""
            SELECT
                D.IdDepartamento AS id_departamento,
                D.NombreDepartamento AS departamento,

                P.IdProvincia AS id_provincia,
                P.NombreProvincia AS provincia,

                DT.IdDistrito AS id_distrito,
                DT.NombreDistrito AS distrito

            FROM Distrito DT

            INNER JOIN Provincia P
                ON P.IdProvincia = DT.IdProvincia

            INNER JOIN Departamento D
                ON D.IdDepartamento = P.IdDepartamento

            WHERE DT.IdDistrito = :id_distrito
              AND DT.Estado = 1
              AND P.Estado = 1
              AND D.Estado = 1
        """)

        with engine.connect() as connection:
            result = connection.execute(
                query,
                {
                    "id_distrito": id_distrito
                }
            )

            row = result.fetchone()

            if row is None:
                return None

            return dict(row._mapping)
    # =====================================================
    # UBICACIÓN POR NOMBRES
    # =====================================================

    @staticmethod
    def obtener_por_nombres(
        departamento: str,
        provincia: str,
        distrito: str
    ):

        query = text("""
            SELECT
                D.IdDepartamento AS id_departamento,
                D.NombreDepartamento AS departamento,

                P.IdProvincia AS id_provincia,
                P.NombreProvincia AS provincia,

                DT.IdDistrito AS id_distrito,
                DT.NombreDistrito AS distrito

            FROM Distrito DT

            INNER JOIN Provincia P
                ON P.IdProvincia = DT.IdProvincia

            INNER JOIN Departamento D
                ON D.IdDepartamento = P.IdDepartamento

            WHERE
                UPPER(LTRIM(RTRIM(D.NombreDepartamento)))
                    = UPPER(LTRIM(RTRIM(:departamento)))

                AND UPPER(LTRIM(RTRIM(P.NombreProvincia)))
                    = UPPER(LTRIM(RTRIM(:provincia)))

                AND UPPER(LTRIM(RTRIM(DT.NombreDistrito)))
                    = UPPER(LTRIM(RTRIM(:distrito)))

                AND DT.Estado = 1
                AND P.Estado = 1
                AND D.Estado = 1
        """)

        with engine.connect() as connection:

            result = connection.execute(
                query,
                {
                    "departamento": departamento,
                    "provincia": provincia,
                    "distrito": distrito
                }
            )

            row = result.fetchone()

            if row is None:
                return None

            return dict(row._mapping)
