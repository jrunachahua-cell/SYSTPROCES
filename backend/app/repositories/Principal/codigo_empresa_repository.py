"""
=========================================================

- Acceder a la Base de Datos.
-REPOSITORY DEL MÓDULO CÓDIGO EMPRESA

Responsabilidad:

 Ejecutar consultas SQL.
- No contiene reglas de negocio.

=========================================================
"""

from sqlalchemy import text

from app.database.connection import engine


class CodigoEmpresaRepository:

    # =====================================================
    # LISTAR
    # =====================================================

    @staticmethod
    def listar():

        sql = text("""
            SELECT

                IdCodigoEmpresa AS id_codigo_empresa,
                IdEmpresa AS id_empresa,
                NuevoCodigo AS nuevo_codigo,
                CodigoAnterior AS codigo_anterior,
                Observacion AS observacion,
                IdTipoServicio AS id_tipo_servicio,
                IdCondicion AS id_condicion,
                Estado AS estado,
                FechaRegistro AS fecha_registro,
                FechaActualizacion AS fecha_actualizacion

            FROM dbo.CodigoEmpresa

            ORDER BY IdCodigoEmpresa DESC
        """)

        with engine.connect() as conn:

            resultado = conn.execute(sql)

            return resultado.mappings().all()

    # =====================================================
    # OBTENER POR ID
    # =====================================================

    @staticmethod
    def obtener_por_id(id_codigo_empresa):

        sql = text("""
            SELECT

                IdCodigoEmpresa AS id_codigo_empresa,
                IdEmpresa AS id_empresa,
                NuevoCodigo AS nuevo_codigo,
                CodigoAnterior AS codigo_anterior,
                Observacion AS observacion,
                IdTipoServicio AS id_tipo_servicio,
                IdCondicion AS id_condicion,
                Estado AS estado,
                FechaRegistro AS fecha_registro,
                FechaActualizacion AS fecha_actualizacion

            FROM dbo.CodigoEmpresa

            WHERE IdCodigoEmpresa = :id_codigo_empresa
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {
                    "id_codigo_empresa": id_codigo_empresa
                }
            )

            return resultado.mappings().first()

    # =====================================================
    # OBTENER POR CÓDIGO
    # =====================================================

    @staticmethod
    def obtener_por_nuevo_codigo(nuevo_codigo):

        sql = text("""
            SELECT

                IdCodigoEmpresa AS id_codigo_empresa,
                IdEmpresa AS id_empresa,
                NuevoCodigo AS nuevo_codigo,
                CodigoAnterior AS codigo_anterior,
                Observacion AS observacion,
                IdTipoServicio AS id_tipo_servicio,
                IdCondicion AS id_condicion,
                Estado AS estado,
                FechaRegistro AS fecha_registro,
                FechaActualizacion AS fecha_actualizacion

            FROM dbo.CodigoEmpresa

            WHERE NuevoCodigo = :nuevo_codigo
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {
                    "nuevo_codigo": nuevo_codigo
                }
            )

            return resultado.mappings().first()

    # =====================================================
    # VERIFICAR EMPRESA + TIPO DE SERVICIO
    # =====================================================

    @staticmethod
    def existe_empresa_tipo_servicio(
        id_empresa,
        id_tipo_servicio,
        excluir_id=None
    ):

        sql = text("""
            SELECT COUNT(1)

            FROM dbo.CodigoEmpresa

            WHERE
                IdEmpresa = :id_empresa
                AND IdTipoServicio = :id_tipo_servicio
                AND (
                    :excluir_id IS NULL
                    OR IdCodigoEmpresa <> :excluir_id
                )
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {
                    "id_empresa": id_empresa,
                    "id_tipo_servicio": id_tipo_servicio,
                    "excluir_id": excluir_id
                }
            )

            return resultado.scalar() > 0
    # =====================================================
    # VERIFICAR SI LA CONDICIÓN ES VIGENTE
    # =====================================================

    @staticmethod
    def condicion_es_vigente(id_condicion):

        sql = text("""
            SELECT COUNT(1)

            FROM dbo.Condicion

            WHERE
                IdCondicion = :id_condicion
                AND NombreCondicion = 'VIGENTE'
                AND Estado = 1
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {
                    "id_condicion": id_condicion
                }
            )

            return resultado.scalar() > 0
    # =====================================================
    # VERIFICAR SI LA EMPRESA TIENE SERVICIO VIGENTE
    # =====================================================

    @staticmethod
    def empresa_tiene_servicio_vigente(id_empresa):

        sql = text("""
            SELECT COUNT(1)

            FROM dbo.CodigoEmpresa CE

            INNER JOIN dbo.Condicion C
                ON CE.IdCondicion = C.IdCondicion

            WHERE
                CE.IdEmpresa = :id_empresa

                AND C.NombreCondicion = 'VIGENTE'
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {
                    "id_empresa": id_empresa
                }
            )

            return resultado.scalar() > 0
    # =====================================================
    # OBTENER EMPRESA POR RUC
    # =====================================================

    @staticmethod
    def obtener_empresa_por_ruc(ruc: str):

        sql = text("""
            SELECT
                IdEmpresa AS id_empresa,
                RUC AS ruc,
                RazonSocial AS razon_social
            FROM dbo.Empresa
            WHERE RUC = :ruc
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {"ruc": ruc}
            )

            fila = resultado.mappings().first()

            return dict(fila) if fila else None

    @staticmethod
    def obtener_empresa_por_nombre(nombre: str):

        sql = text("""
            SELECT
                IdEmpresa AS id_empresa,
                RUC AS ruc,
                RazonSocial AS nombre_empresa
            FROM dbo.Empresa
            WHERE LTRIM(RTRIM(RazonSocial)) COLLATE Latin1_General_100_CI_AS
                = LTRIM(RTRIM(:nombre)) COLLATE Latin1_General_100_CI_AS
        """)

        with engine.connect() as conn:
            resultado = conn.execute(
                sql,
                {"nombre": nombre}
            )

            return resultado.mappings().first()

    # =====================================================
    # OBTENER CONDICIÓN POR NOMBRE
    # =====================================================

    @staticmethod
    def obtener_condicion_por_nombre(nombre_condicion: str):

        sql = text("""
            SELECT
                IdCondicion AS id_condicion,
                NombreCondicion AS nombre_condicion,
                Estado AS estado
            FROM dbo.Condicion
            WHERE UPPER(LTRIM(RTRIM(NombreCondicion)))
                = UPPER(LTRIM(RTRIM(:nombre_condicion)))
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {"nombre_condicion": nombre_condicion}
            )

            fila = resultado.mappings().first()

            return dict(fila) if fila else None

    # =====================================================
    # CONSULTAR CÓDIGOS REGISTRALES POR EMPRESA IA
    # =====================================================

    @staticmethod
    def consultar_por_empresa(id_empresa):

        sql = text("""
            SELECT

                E.IdEmpresa AS id_empresa,
                E.RUC AS ruc,
                E.RazonSocial AS razon_social,
                E.Estado AS estado_empresa,

                CE.NuevoCodigo AS nuevo_codigo,
                CE.CodigoAnterior AS codigo_anterior,
                CE.Observacion AS observacion,

                TS.NombreTipoServicio AS tipo_servicio,

                C.NombreCondicion AS condicion

            FROM dbo.CodigoEmpresa CE

            INNER JOIN dbo.Empresa E
                ON E.IdEmpresa = CE.IdEmpresa

            INNER JOIN dbo.TipoServicio TS
                ON TS.IdTipoServicio = CE.IdTipoServicio

            INNER JOIN dbo.Condicion C
                ON C.IdCondicion = CE.IdCondicion

            WHERE CE.IdEmpresa = :id_empresa

            ORDER BY TS.NombreTipoServicio
        """)

        with engine.connect() as conn:

            resultado = conn.execute(
                sql,
                {
                    "id_empresa": id_empresa
                }
            )

            return resultado.mappings().all()

    # =====================================================
    # CREAR
    # =====================================================

    @staticmethod
    def crear(datos):

        sql_insert = text("""
            INSERT INTO dbo.CodigoEmpresa
            (
                IdEmpresa,
                NuevoCodigo,
                CodigoAnterior,
                Observacion,
                IdTipoServicio,
                IdCondicion,
                Estado
            )
            VALUES
            (
                :id_empresa,
                :nuevo_codigo,
                :codigo_anterior,
                :observacion,
                :id_tipo_servicio,
                :id_condicion,
                :estado
            )
        """)

        sql_select = text("""
            SELECT
                IdCodigoEmpresa
            FROM dbo.CodigoEmpresa
            WHERE NuevoCodigo = :nuevo_codigo
        """)

        with engine.begin() as conn:

            conn.execute(
                sql_insert,
                datos
            )

            resultado = conn.execute(
                sql_select,
                {
                    "nuevo_codigo":
                        datos["nuevo_codigo"]
                }
            )

            return resultado.scalar_one()

    # =====================================================
    # ACTUALIZAR
    # =====================================================

    @staticmethod
    def actualizar(
        id_codigo_empresa,
        datos
    ):

        campos = []

        parametros = {
            "id_codigo_empresa": id_codigo_empresa
        }

        if datos.get("id_empresa") is not None:

            campos.append(
                "IdEmpresa = :id_empresa"
            )

            parametros["id_empresa"] = datos[
                "id_empresa"
            ]

        if datos.get("nuevo_codigo") is not None:

            campos.append(
                "NuevoCodigo = :nuevo_codigo"
            )

            parametros["nuevo_codigo"] = datos[
                "nuevo_codigo"
            ]

        if "codigo_anterior" in datos:

            campos.append(
                "CodigoAnterior = :codigo_anterior"
            )

            parametros["codigo_anterior"] = datos[
                "codigo_anterior"
            ]

        if "observacion" in datos:

            campos.append(
                "Observacion = :observacion"
            )

            parametros["observacion"] = datos[
                "observacion"
            ]

        if datos.get("id_tipo_servicio") is not None:

            campos.append(
                "IdTipoServicio = :id_tipo_servicio"
            )

            parametros["id_tipo_servicio"] = datos[
                "id_tipo_servicio"
            ]
        if datos.get("id_condicion") is not None:

            campos.append(
                "IdCondicion = :id_condicion"
            )

            parametros["id_condicion"] = datos[
                "id_condicion"
            ]

        # -------------------------------------------------
        # ACTUALIZAR ESTADO AUTOMÁTICO
        # -------------------------------------------------

        if "estado" in datos:

            campos.append(
                "Estado = :estado"
            )

            parametros["estado"] = datos[
                "estado"
            ]

        if not campos:

            return False

        sql = text(f"""
            UPDATE dbo.CodigoEmpresa

            SET
                {", ".join(campos)}

            WHERE
                IdCodigoEmpresa = :id_codigo_empresa
        """)

        with engine.begin() as conn:

            resultado = conn.execute(
                sql,
                parametros
            )

            return resultado.rowcount > 0
    # =====================================================
    # ACTUALIZAR ESTADO DE EMPRESA SEGÚN SERVICIOS
    # =====================================================

    @staticmethod
    def actualizar_estado_empresa(id_empresa):

        tiene_vigente = (
            CodigoEmpresaRepository
            .empresa_tiene_servicio_vigente(
                id_empresa
            )
        )

        nuevo_estado = 1 if tiene_vigente else 0

        sql = text("""
            UPDATE dbo.Empresa

            SET Estado = :estado

            WHERE IdEmpresa = :id_empresa
        """)

        with engine.begin() as conn:

            resultado = conn.execute(
                sql,
                {
                    "estado": nuevo_estado,
                    "id_empresa": id_empresa
                }
            )

            return resultado.rowcount > 0

    # =====================================================
    # CAMBIAR ESTADO sin uso actual
    # =====================================================

    @staticmethod
    def cambiar_estado(
        id_codigo_empresa,
        estado
    ):

        sql = text("""
            UPDATE dbo.CodigoEmpresa

            SET Estado = :estado

            WHERE IdCodigoEmpresa = :id_codigo_empresa
        """)

        with engine.begin() as conn:

            resultado = conn.execute(
                sql,
                {
                    "id_codigo_empresa":
                        id_codigo_empresa,

                    "estado": estado
                }
            )

            return resultado.rowcount > 0
    # =====================================================
    # CREACIÓN MASIVA
    # =====================================================

    @staticmethod
    def crear_masivo(registros: list[dict]):

        sql = text("""
            SET NOCOUNT ON;

            DECLARE @Insertados TABLE (
                IdCodigoEmpresa INT
            );

            INSERT INTO dbo.CodigoEmpresa
            (
                IdEmpresa,
                NuevoCodigo,
                CodigoAnterior,
                Observacion,
                IdTipoServicio,
                IdCondicion,
                Estado
            )
            OUTPUT INSERTED.IdCodigoEmpresa
            INTO @Insertados (IdCodigoEmpresa)
            VALUES
            (
                :id_empresa,
                :nuevo_codigo,
                :codigo_anterior,
                :observacion,
                :id_tipo_servicio,
                :id_condicion,
                :estado
            );

            SELECT IdCodigoEmpresa
            FROM @Insertados;
        """)

        resultados = []

        with engine.begin() as conn:

            for registro in registros:

                fila_excel = registro.get("fila_excel")
                ruc = registro.get("ruc")
                nuevo_codigo = registro.get("nuevo_codigo")

                try:

                    with conn.begin_nested():

                        resultado = conn.execute(
                            sql,
                            {
                                "id_empresa": registro["id_empresa"],
                                "nuevo_codigo": registro["nuevo_codigo"],
                                "codigo_anterior": registro.get(
                                    "codigo_anterior"
                                ),
                                "observacion": registro.get(
                                    "observacion"
                                ),
                                "id_tipo_servicio": registro[
                                    "id_tipo_servicio"
                                ],
                                "id_condicion": registro[
                                    "id_condicion"
                                ],
                                "estado": registro["estado"],
                            }
                        )

                        fila_resultado = resultado.fetchone()

                        if fila_resultado is None:
                            raise RuntimeError(
                                "El registro se insertó, pero SQL Server "
                                "no devolvió el identificador."
                            )

                        id_codigo_empresa = fila_resultado[0]

                    resultados.append({
                        "fila": fila_excel,
                        "ruc": ruc,
                        "nuevo_codigo": nuevo_codigo,
                        "id_codigo_empresa": int(id_codigo_empresa),
                        "insertado": True,
                        "error": None,
                    })

                except Exception as exc:

                    resultados.append({
                        "fila": fila_excel,
                        "ruc": ruc,
                        "nuevo_codigo": nuevo_codigo,
                        "id_codigo_empresa": None,
                        "insertado": False,
                        "error": str(exc),
                    })

        return resultados
