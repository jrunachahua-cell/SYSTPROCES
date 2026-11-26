from sqlalchemy import text

from app.database.connection import engine
from app.auth.password import verify_password
from app.auth.jwt_handler import create_access_token
from app.repositories.Principal.usuario_repository import UsuarioRepository


class AuthService:

    @staticmethod
    def login(usuario: str, password: str):

        with engine.connect() as conn:

            sql = text("""
                SELECT
                    U.IdUsuario,
                    U.Usuario,
                    U.PasswordHash,
                    R.NombreRol
                FROM Usuario U
                INNER JOIN Rol R
                    ON U.IdRol = R.IdRol
                WHERE
                    U.Usuario = :usuario
                    AND U.Estado = 1
                    AND U.Eliminado = 0
            """)

            resultado = conn.execute(
                sql,
                {
                    "usuario": usuario
                }
            ).mappings().first()

        if resultado is None:
            return None

        if not verify_password(
            password,
            resultado["PasswordHash"]
        ):
            return None

        # =========================================
        # REGISTRAR ÚLTIMO ACCESO
        # =========================================

        UsuarioRepository.actualizar_ultimo_acceso(
            resultado["IdUsuario"]
        )

        # =========================================
        # CREAR TOKEN
        # =========================================

        token = create_access_token(
            {
                "sub": resultado["Usuario"],
                "id": resultado["IdUsuario"],
                "usuario": resultado["Usuario"],
                "rol": resultado["NombreRol"]
            }
        )

        return {
            "access_token": token,
            "token_type": "bearer"
        }
