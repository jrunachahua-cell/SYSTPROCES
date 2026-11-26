
"""
=========================================================
Repository de Empresas
=========================================================
"""
from sqlalchemy import text
from app.database.connection import engine


class EmpresaRepository:
    # =====================================================
    # LISTAR
    # =====================================================
    @staticmethod
    def obtener_todos():
        query = text("""
            SELECT
                E.IdEmpresa AS id_empresa,
                E.RUC AS ruc,
                E.RazonSocial AS razon_social,
                E.NombreComercial AS nombre_comercial,
                E.Direccion AS direccion,
                E.IdDistrito AS id_distrito,
                E.Telefono AS telefono,
                E.Celular AS celular,
                E.Correo AS correo, 
                E.PartidaSUNARP AS partida_sunarp,
                E.FechaInscripcionSUNARP AS fecha_inscripcion_sunarp,
                E.RepresentanteLegal AS representante_legal,
                E.DNIRepresentante AS dni_representante,
                E.CargoRepresentante AS cargo_representante,
                E.Pais AS pais,
                E.IdCondicion AS id_condicion,
                C.NombreCondicion AS condicion,
                E.FechaInicioCargo AS fecha_inicio,
                E.Observacion AS observacion,

                E.Estado AS estado,

                E.FechaRegistro AS fecha_registro,
                E.FechaActualizacion AS fecha_actualizacion

            FROM dbo.Empresa E

            INNER JOIN dbo.Condicion C
                ON C.IdCondicion = E.IdCondicion

            ORDER BY
                E.IdEmpresa DESC
        """)

        with engine.connect() as connection:

            result = connection.execute(query)

            return [
                dict(row._mapping)
                for row in result
            ]

    # =====================================================
    # OBTENER POR ID
    # =====================================================
    @staticmethod
    def buscar(
        criterio: str,
        tipo_busqueda: str,
        excluir_id: int | None = None
    ):

        query = text("""
            SELECT
                E.IdEmpresa AS id_empresa,
                E.RUC AS ruc,
                E.RazonSocial AS razon_social,
                E.NombreComercial AS nombre_comercial,
                E.Direccion AS direccion,
                E.IdDistrito AS id_distrito,
                E.Telefono AS telefono,
                E.Celular AS celular,
                E.Correo AS correo,
                E.PartidaSUNARP AS partida_sunarp,
                E.FechaInscripcionSUNARP AS fecha_inscripcion_sunarp,
                E.RepresentanteLegal AS representante_legal,
                E.DNIRepresentante AS dni_representante,
                E.CargoRepresentante AS cargo_representante,
                E.Pais AS pais,
                E.IdCondicion AS id_condicion,
                C.NombreCondicion AS condicion,
                E.FechaInicioCargo AS fecha_inicio,
                E.Observacion AS observacion,
                E.Estado AS estado,
                E.FechaRegistro AS fecha_registro,
                E.FechaActualizacion AS fecha_actualizacion

            FROM dbo.Empresa E

            INNER JOIN dbo.Condicion C
                ON C.IdCondicion = E.IdCondicion

            WHERE
                (
                    (:tipo = 'id'
                    AND E.IdEmpresa = TRY_CONVERT(INT, :criterio))

                    OR

                    (:tipo = 'ruc'
                    AND E.RUC = :criterio)

                    OR

                    (:tipo = 'razon_social'
                    AND UPPER(LTRIM(RTRIM(E.RazonSocial)))
                        = UPPER(LTRIM(RTRIM(:criterio))))
                )

                AND (
                    :excluir_id IS NULL
                    OR E.IdEmpresa <> :excluir_id
                )
        """)

        with engine.connect() as connection:
            result = connection.execute(
                query,
                {
                    "tipo": tipo_busqueda,
                    "criterio": criterio,
                    "excluir_id": excluir_id
                }
            )

            row = result.fetchone()

            if row is None:
                return None

            return dict(row._mapping)

    # =====================================================
    # OBTENER POR RAZÓN SOCIAL
    # =====================================================

    @staticmethod
    def obtener_por_razon_social(
        razon_social: str,
        excluir_id: int | None = None
    ):

        query = text("""
            SELECT
                IdEmpresa AS id_empresa,
                RUC AS ruc,
                RazonSocial AS razon_social
            FROM dbo.Empresa

            WHERE UPPER(LTRIM(RTRIM(RazonSocial)))
                  =
                  UPPER(LTRIM(RTRIM(:razon_social)))

              AND (
                    :excluir_id IS NULL
                    OR IdEmpresa <> :excluir_id
                  )
        """)

        with engine.connect() as connection:

            result = connection.execute(
                query,
                {
                    "razon_social": razon_social,
                    "excluir_id": excluir_id
                }
            )

            row = result.fetchone()

            if row is None:
                return None

            return dict(row._mapping)

    # =====================================================
    # BÚSQUEDA DE CANDIDATAS PARA EL ASISTENTE
    # =====================================================

    @staticmethod
    def buscar_candidatas_asistente(
        terminos: list[str],
        limite: int = 150
    ):

        if not terminos:
            return []

        limite = max(1, min(int(limite), 300))

        condiciones = []
        puntuaciones_sql = []

        parametros = {
            "limite": limite
        }

        for indice, termino in enumerate(terminos):

            parametro = f"termino_{indice}"

            condicion = f"""
                (
                    E.RazonSocial COLLATE Latin1_General_100_CI_AI
                        LIKE :{parametro}
                    OR
                    E.NombreComercial COLLATE Latin1_General_100_CI_AI
                        LIKE :{parametro}
                )
            """

            condiciones.append(condicion)

            puntuaciones_sql.append(
                f"""
                CASE
                    WHEN {condicion}
                    THEN 1
                    ELSE 0
                END
                """
            )

            parametros[parametro] = f"%{termino}%"

        where_dinamico = " OR ".join(condiciones)

        orden_coincidencias = " + ".join(
            puntuaciones_sql
        )

        query = text(f"""
            SELECT TOP (:limite)
                E.IdEmpresa AS id_empresa,
                E.RUC AS ruc,
                E.RazonSocial AS razon_social,
                E.NombreComercial AS nombre_comercial

            FROM dbo.Empresa E

            WHERE
                {where_dinamico}

            ORDER BY
                ({orden_coincidencias}) DESC,
                E.RazonSocial ASC
        """)

        with engine.connect() as connection:

            resultado = connection.execute(
                query,
                parametros
            )

            return [
                dict(fila._mapping)
                for fila in resultado
            ]

    # =====================================================
    # CREAR
    # =====================================================

    @staticmethod
    def crear(datos: dict):

        query = text("""
            INSERT INTO dbo.Empresa
            (
                RUC,
                RazonSocial,
                NombreComercial,
                PartidaSUNARP,
                FechaInscripcionSUNARP,
                Telefono,
                Celular,
                Direccion,
                IdDistrito,
                Pais,
                Correo,
                RepresentanteLegal,
                DNIRepresentante,
                CargoRepresentante,

                IdCondicion,
                FechaInicioCargo,
                Observacion
            )
            OUTPUT INSERTED.IdEmpresa
            VALUES
            (
                :ruc,
                :razon_social,
                :nombre_comercial,

                :partida_sunarp,
                :fecha_inscripcion_sunarp,

                :telefono,
                :celular,

                :direccion,
                :id_distrito,

                :pais,
                :correo,
                :representante_legal,
                :dni_representante,
                :cargo_representante,

                :id_condicion,
                :fecha_inicio_cargo,
                :observacion
            )
        """)

        with engine.begin() as connection:

            result = connection.execute(
                query,
                datos
            )

            id_empresa = result.scalar_one()

            return int(id_empresa)
    # =====================================================
    # ACTUALIZAR
    # =====================================================

    @staticmethod
    def actualizar(
        id_empresa: int,
        datos: dict
    ):

        query = text("""
            UPDATE dbo.Empresa
            SET
                RUC = :ruc,
                RazonSocial = :razon_social,
                NombreComercial = :nombre_comercial,

                PartidaSUNARP = :partida_sunarp,
                FechaInscripcionSUNARP = :fecha_inscripcion_sunarp,

                Telefono = :telefono,
                Celular = :celular,

                Direccion = :direccion,
                IdDistrito = :id_distrito,

                Pais = :pais,
                Correo = :correo,
                RepresentanteLegal = :representante_legal,
                DNIRepresentante = :dni_representante,
                CargoRepresentante = :cargo_representante,

                IdCondicion = :id_condicion,
                FechaInicioCargo = :fecha_inicio_cargo,
                Observacion = :observacion,

                FechaActualizacion = GETDATE()

            WHERE IdEmpresa = :id_empresa
        """)

        with engine.begin() as connection:

            connection.execute(
                query,
                {
                    **datos,
                    "id_empresa": id_empresa
                }
            )
    # =====================================================
    # CREACIÓN MASIVA
    # =====================================================

    @staticmethod
    def crear_masivo(empresas: list[dict]):

        query = text("""
            INSERT INTO dbo.Empresa
            (
                RUC,
                RazonSocial,
                NombreComercial,

                PartidaSUNARP,
                FechaInscripcionSUNARP,

                Telefono,
                Celular,

                Direccion,
                IdDistrito,

                Pais,
                Correo,
                RepresentanteLegal,
                DNIRepresentante,
                CargoRepresentante,

                IdCondicion,
                FechaInicioCargo,
                Observacion
            )
            OUTPUT INSERTED.IdEmpresa
            VALUES
            (
                :ruc,
                :razon_social,
                :nombre_comercial,

                :partida_sunarp,
                :fecha_inscripcion_sunarp,

                :telefono,
                :celular,

                :direccion,
                :id_distrito,

                :pais,
                :correo,
                :representante_legal,
                :dni_representante,
                :cargo_representante,

                :id_condicion,
                :fecha_inicio_cargo,
                :observacion
            )
        """)

        resultados = []

        with engine.begin() as connection:

            for empresa in empresas:

                try:

                    # Cada empresa tiene su propio savepoint.
                    # Si falla una fila, no afecta las demás.
                    with connection.begin_nested():

                        result = connection.execute(
                            query,
                            empresa
                        )

                        id_empresa = result.scalar_one()

                    resultados.append({
                        "ruc": empresa.get("ruc"),
                        "id_empresa": int(id_empresa),
                        "insertado": True,
                        "error": None
                    })

                except Exception as exc:

                    resultados.append({
                        "ruc": empresa.get("ruc"),
                        "id_empresa": None,
                        "insertado": False,
                        "error": str(exc)
                    })

        return resultados
