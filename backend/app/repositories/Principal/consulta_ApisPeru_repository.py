
"""
Control del consumo mensual de consultas externas APISPERU.

Responsabilidades:
- Reservar un cupo antes de consultar al proveedor.
- Respetar el límite mensual de forma transaccional.
- Liberar el cupo cuando ocurre un error técnico.
- Mantener únicamente el contador mensual, sin historial.
"""

from datetime import datetime

from sqlalchemy import text

from app.database.connection import engine


class ConsultaDocumentoRepository:

    @staticmethod
    def reservar_consulta(limite: int, periodo: str) -> bool:
        """
        Reserva un cupo del período indicado.

        Retorna:
            True: se reservó el cupo.
            False: se alcanzó el límite mensual.
        """
        if limite < 1:
            return False

        with engine.begin() as conexion:
            registro = conexion.execute(
                text("""
                    SELECT TotalConsultas
                    FROM dbo.ControlConsultasAPI
                         WITH (UPDLOCK, HOLDLOCK)
                    WHERE Periodo = :periodo
                """),
                {"periodo": periodo},
            ).fetchone()

            if registro is None:
                # La reserva se realiza dentro de la transacción.
                conexion.execute(
                    text("""
                        INSERT INTO dbo.ControlConsultasAPI
                            (Periodo, TotalConsultas, FechaActualizacion)
                        VALUES
                            (:periodo, 1, SYSDATETIME())
                    """),
                    {"periodo": periodo},
                )
                return True

            total = int(registro[0])

            if total >= limite:
                return False

            conexion.execute(
                text("""
                    UPDATE dbo.ControlConsultasAPI
                    SET TotalConsultas = TotalConsultas + 1,
                        FechaActualizacion = SYSDATETIME()
                    WHERE Periodo = :periodo
                """),
                {"periodo": periodo},
            )

            return True

    @staticmethod
    def liberar_consulta(periodo: str) -> None:
        """
        Libera una reserva técnica del período original.
        Nunca permite que el contador quede por debajo de cero.
        """
        with engine.begin() as conexion:
            conexion.execute(
                text("""
                    UPDATE dbo.ControlConsultasAPI
                    SET TotalConsultas =
                            CASE
                                WHEN TotalConsultas > 0
                                    THEN TotalConsultas - 1
                                ELSE 0
                            END,
                        FechaActualizacion = SYSDATETIME()
                    WHERE Periodo = :periodo
                """),
                {"periodo": periodo},
            )
