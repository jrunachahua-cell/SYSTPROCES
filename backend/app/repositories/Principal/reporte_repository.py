"""
=========================================================
Repository de Reportes

Responsabilidad:
- Ejecutar consultas destinadas a reportes.
- No contiene lógica de permisos.
- No contiene lógica de negocio.
=========================================================
"""
from sqlalchemy import text
from app.database.connection import engine


class ReporteRepository:

    # =====================================================
    # REPORTE BAJA DE NÓMINA
    # =====================================================

    @staticmethod
    def reporte_baja_nomina(
        fecha_desde=None,
        fecha_hasta=None,
        estado=None,
        id_empresa=None,
        id_usuario=None
    ):
        condiciones = []
        parametros = {}

        # -------------------------------------------------
        # FECHAS
        # -------------------------------------------------

        if fecha_desde is not None:
            condiciones.append(
                "BN.FechaCreacion >= :fecha_desde"
            )
            parametros["fecha_desde"] = fecha_desde

        if fecha_hasta is not None:
            condiciones.append(
                "BN.FechaCreacion < DATEADD(DAY, 1, :fecha_hasta)"
            )
            parametros["fecha_hasta"] = fecha_hasta

        # -------------------------------------------------
        # ESTADO
        # -------------------------------------------------

        if estado is not None:
            condiciones.append(
                "UPPER(LTRIM(RTRIM(BN.Estado))) = UPPER(:estado)"
            )
            parametros["estado"] = estado

        # -------------------------------------------------
        # EMPRESA
        # -------------------------------------------------

        if id_empresa is not None:
            condiciones.append(
                "BN.IdEmpresa = :id_empresa"
            )
            parametros["id_empresa"] = id_empresa

        # -------------------------------------------------
        # USUARIO
        # -------------------------------------------------

        if id_usuario is not None:
            condiciones.append(
                "BN.IdUsuario = :id_usuario"
            )
            parametros["id_usuario"] = id_usuario

        # -------------------------------------------------
        # WHERE DINÁMICO
        # -------------------------------------------------

        where = (
            "WHERE " + " AND ".join(condiciones)
            if condiciones
            else ""
        )

        # -------------------------------------------------
        # CONSULTA
        # -------------------------------------------------

        sql = text(f"""
            SELECT
                BN.IdBajaNomina AS id_baja_nomina,
                BN.NumeroRecepcion AS numero_recepcion,
                BN.Expediente AS expediente,
                BN.Nombres AS nombres,
                BN.DNI AS dni,
                BN.CorreoDestinatario AS correo_destinatario,
                BN.Proveido AS proveido,
                BN.FechaProveido AS fecha_proveido,

                BN.IdEmpresa AS id_empresa,
                E.RUC AS empresa_ruc,
                E.RazonSocial AS empresa_razon_social,
                E.NombreComercial AS empresa_nombre_comercial,

                BN.IdUsuario AS id_usuario,
                U.Usuario AS usuario,

                BN.Estado AS estado,
                BN.FechaCreacion AS fecha_creacion

            FROM dbo.BajaNomina AS BN

            LEFT JOIN dbo.Empresa AS E
                ON BN.IdEmpresa = E.IdEmpresa

            LEFT JOIN dbo.Usuario AS U
                ON BN.IdUsuario = U.IdUsuario

            {where}

            ORDER BY
                BN.FechaCreacion DESC,
                BN.IdBajaNomina DESC
        """)

        with engine.connect() as conn:
            resultado = conn.execute(sql, parametros)

            return resultado.mappings().all()
    # =====================================================
    # REPORTE TARJETAS TUC
    # =====================================================

    @staticmethod
    def reporte_tarjeta_tuc(
        anio=None,
        id_condicion_tarjeta=None
    ):
        condiciones = []
        parametros = {}

        # -------------------------------------------------
        # AÑO
        # -------------------------------------------------

        if anio is not None:
            condiciones.append("""
                T.Fecha >= :fecha_inicio
                AND T.Fecha < :fecha_fin
            """)

            parametros["fecha_inicio"] = f"{anio}-01-01"
            parametros["fecha_fin"] = f"{anio + 1}-01-01"

        # -------------------------------------------------
        # CONDICIÓN DE TARJETA
        # -------------------------------------------------

        if id_condicion_tarjeta is not None:
            condiciones.append(
                "T.IdCondicionTarjeta = :id_condicion_tarjeta"
            )
            parametros["id_condicion_tarjeta"] = (
                id_condicion_tarjeta
            )

        where = (
            "WHERE " + " AND ".join(condiciones)
            if condiciones else ""
        )

        sql = text(f"""
            SELECT
                T.IdTarjetaTUC AS id_tarjeta_tuc,
                T.Serie AS serie,
                T.Placa AS placa,
                T.Fecha AS fecha,
                E.RUC AS empresa_ruc,
                E.RazonSocial AS empresa_razon_social,
                TS.NombreTipoServicio AS tipo_servicio,
                CT.NombreCondicionTarjeta AS condicion_tarjeta,
                TE.NombreErrorImpresion AS error_impresion
            FROM dbo.TarjetaTUC AS T
            INNER JOIN dbo.Empresa AS E
                ON T.IdEmpresa = E.IdEmpresa
            INNER JOIN dbo.TipoServicio AS TS
                ON T.IdTipoServicio = TS.IdTipoServicio
            INNER JOIN dbo.CondicionTarjeta AS CT
                ON T.IdCondicionTarjeta =
                   CT.IdCondicionTarjeta
            LEFT JOIN dbo.TipoErrorImpresion AS TE
                ON T.IdTipoErrorImpresion =
                   TE.IdTipoErrorImpresion
            {where}
            ORDER BY
                T.Fecha DESC,
                T.Serie DESC
        """)

        with engine.connect() as conn:
            resultado = conn.execute(sql, parametros)
            return resultado.mappings().all()
