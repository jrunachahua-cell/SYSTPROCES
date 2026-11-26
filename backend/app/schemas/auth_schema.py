from pydantic import BaseModel


class Token(BaseModel):
    access_token: str
    token_type: str


class UsuarioActual(BaseModel):
    id: int
    usuario: str
    rol: str
