
"""
Servicio de consulta de RUC y DNI mediante APISPERU.

Reglas de consumo:
- Las respuestas válidas se contabilizan.
- "No se encontraron resultados." también se contabiliza.
- Los errores técnicos liberan la reserva.
- Si se alcanza el límite interno, no se consulta al proveedor.
"""

from pathlib import Path
from dotenv import load_dotenv

import json
import os
import re

from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from fastapi import HTTPException

from app.repositories.Principal.consulta_ApisPeru_repository import (
    ConsultaDocumentoRepository,
)

from app.schemas.Principal.consulta_ApisPeru_schema import (
    EmpresaPorRUCResponse,
    PersonaPorDNIResponse,
)


RUTA_ENV = Path(__file__).resolve().parents[3] / ".env"
load_dotenv(dotenv_path=RUTA_ENV, override=False)


class ConsultaDocumentoService:

    # ---------------------------------------------------------
    # UTILIDADES DE CONTROL DE CONSUMO
    # ---------------------------------------------------------

    @staticmethod
    def _liberar_reserva_segura(periodo: str) -> None:
       
        try:
            ConsultaDocumentoRepository.liberar_consulta(periodo)
        except Exception:
            # Se conserva el error original de la consulta.
            pass

    @staticmethod
    def _es_documento_no_encontrado(datos: dict) -> bool:
        
        if datos.get("success") is not False:
            return False

        mensaje = datos.get("message")

        if not isinstance(mensaje, str):
            return False

        mensaje_normalizado = " ".join(mensaje.lower().split())
        mensaje_normalizado = mensaje_normalizado.rstrip(". ")

        return mensaje_normalizado in {
            "no se encontraron resultados",
        }

    @staticmethod
    def _decodificar_json(contenido: bytes):
    
        try:
            return json.loads(contenido.decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError, TypeError):
            return None

    # ---------------------------------------------------------
    # CONSULTA GENERAL A APISPERU
    # ---------------------------------------------------------

    @staticmethod
    def _consultar_api(tipo: str, numero: str) -> tuple[dict, str]:
        token = os.getenv("APISPERU_TOKEN")

        base_url = os.getenv(
            "APISPERU_BASE_URL",
            "https://dniruc.apisperu.com/api/v1",
        ).rstrip("/")

        try:
            limite = int(os.getenv("APISPERU_LIMITE_MENSUAL", "950"))
            timeout = int(os.getenv("APISPERU_TIMEOUT_SEGUNDOS", "10"))
        except (TypeError, ValueError):
            raise HTTPException(
                status_code=500,
                detail="La configuración de consultas externas no es válida.",
            )

        if not token:
            raise HTTPException(
                status_code=503,
                detail=(
                    "La consulta externa no está configurada. "
                    "Puede ingresar los datos manualmente."
                ),
            )

        if limite < 1 or timeout < 1:
            raise HTTPException(
                status_code=500,
                detail="La configuración de consultas externas no es válida.",
            )

        # Capturamos el período antes de reservar para que la liberación
        # siempre afecte al mes en que se reservó el cupo.
        from datetime import datetime

        periodo = datetime.now().strftime("%Y%m")

        try:
            disponible = ConsultaDocumentoRepository.reservar_consulta(
                limite=limite,
                periodo=periodo,
            )
        except Exception:
            raise HTTPException(
                status_code=503,
                detail=(
                    "No se pudo verificar el límite de consultas. "
                    "Puede ingresar los datos manualmente."
                ),
            )

        if not disponible:
            raise HTTPException(
                status_code=429,
                detail=(
                    f"Se alcanzó el límite mensual interno de {limite} "
                    "consultas. Puede ingresar los datos manualmente."
                ),
            )

        url = f"{base_url}/{tipo}/{quote(numero)}"

        request = Request(
            url,
            headers={
                "Accept": "application/json",
                "Authorization": f"Bearer {token}",
                "User-Agent": "SystProces/1.0",
            },
            method="GET",
        )

        try:
            with urlopen(request, timeout=timeout) as respuesta:
                contenido = respuesta.read()
                datos = ConsultaDocumentoService._decodificar_json(contenido)

        except HTTPError as exc:
            # Algunos proveedores pueden responder con HTTP 404
            # y colocar el detalle del documento en el cuerpo.
            try:
                contenido_error = exc.read()
            except Exception:
                contenido_error = b""

            datos_error = ConsultaDocumentoService._decodificar_json(
                contenido_error
            )

            if (
                isinstance(datos_error, dict)
                and ConsultaDocumentoService._es_documento_no_encontrado(
                    datos_error
                )
            ):
                # Sí consume: APISPERU respondió expresamente
                # que no encontró resultados.
                raise HTTPException(
                    status_code=404,
                    detail="No se encontraron resultados.",
                )

            # Los errores HTTP técnicos o de configuración no consumen.
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            if exc.code in (401, 403):
                raise HTTPException(
                    status_code=502,
                    detail=(
                        "APISPERU rechazó la consulta. "
                        "Verifique la configuración del servicio."
                    ),
                )

            if exc.code == 429:
                raise HTTPException(
                    status_code=503,
                    detail=(
                        "APISPERU informó que se alcanzó su límite de "
                        "consultas. Puede ingresar los datos manualmente."
                    ),
                )

            raise HTTPException(
                status_code=502,
                detail="No fue posible consultar el documento en APISPERU.",
            )

        except (URLError, TimeoutError, OSError):
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            raise HTTPException(
                status_code=504,
                detail=(
                    "APISPERU no respondió a tiempo. "
                    "Puede ingresar los datos manualmente."
                ),
            )

        except Exception:
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            raise HTTPException(
                status_code=502,
                detail="Ocurrió un error al consultar APISPERU.",
            )

        # Desde aquí la respuesta HTTP fue recibida correctamente.

        if not isinstance(datos, dict):
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            raise HTTPException(
                status_code=502,
                detail="APISPERU devolvió una respuesta no válida.",
            )

        # Esta respuesta SÍ se contabiliza, aunque no haya datos.
        if ConsultaDocumentoService._es_documento_no_encontrado(datos):
            raise HTTPException(
                status_code=404,
                detail="No se encontraron resultados.",
            )

        # Otros errores devueltos dentro de un JSON no representan
        # una consulta válida para nuestro contador.
        if datos.get("success") is False or datos.get("error"):
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            raise HTTPException(
                status_code=502,
                detail=(
                    "APISPERU no pudo completar la consulta. "
                    "Puede ingresar los datos manualmente."
                ),
            )

        return datos, periodo

    # ---------------------------------------------------------
    # CONSULTAR RUC
    # ---------------------------------------------------------

    @staticmethod
    def consultar_ruc(ruc: str) -> EmpresaPorRUCResponse:
        ruc = ruc.strip()

        if not re.fullmatch(r"\d{11}", ruc):
            raise HTTPException(
                status_code=422,
                detail="El RUC debe contener exactamente 11 dígitos.",
            )

        datos, periodo = ConsultaDocumentoService._consultar_api("ruc", ruc)

        ruc_api = str(datos.get("ruc") or "").strip()
        razon_social = str(datos.get("razonSocial") or "").strip()

        # Si faltan los campos esenciales o no coinciden, la respuesta
        # no se considera válida y se libera la reserva.
        if ruc_api != ruc or not razon_social:
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            raise HTTPException(
                status_code=502,
                detail=(
                    "APISPERU devolvió datos incompletos o inconsistentes "
                    "para el RUC consultado."
                ),
            )

        try:
            return EmpresaPorRUCResponse(
                ruc=ruc_api,
                razon_social=razon_social,
                nombre_comercial=str(datos.get("nombreComercial") or ""),
                direccion=str(datos.get("direccion") or ""),
                departamento=str(datos.get("departamento") or ""),
                provincia=str(datos.get("provincia") or ""),
                distrito=str(datos.get("distrito") or ""),
            )
        except Exception:
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            raise HTTPException(
                status_code=502,
                detail="APISPERU devolvió datos de RUC con formato no válido.",
            )

    # ---------------------------------------------------------
    # CONSULTAR DNI
    # ---------------------------------------------------------

    @staticmethod
    def consultar_dni(dni: str) -> PersonaPorDNIResponse:
        dni = dni.strip()

        if not re.fullmatch(r"\d{8}", dni):
            raise HTTPException(
                status_code=422,
                detail="El DNI debe contener exactamente 8 dígitos.",
            )

        datos, periodo = ConsultaDocumentoService._consultar_api("dni", dni)

        dni_api = str(datos.get("dni") or "").strip()

        if dni_api != dni:
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            raise HTTPException(
                status_code=502,
                detail=(
                    "El DNI devuelto por APISPERU no coincide "
                    "con el documento consultado."
                ),
            )

        nombres = " ".join(str(datos.get("nombres") or "").split())
        apellido_paterno = " ".join(
            str(datos.get("apellidoPaterno") or "").split()
        )
        apellido_materno = " ".join(
            str(datos.get("apellidoMaterno") or "").split()
        )

        apellidos = " ".join(
            parte
            for parte in (apellido_paterno, apellido_materno)
            if parte
        )

        nombre_completo = " ".join(
            parte
            for parte in (nombres, apellido_paterno, apellido_materno)
            if parte
        )

        if not nombres or not apellidos:
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            raise HTTPException(
                status_code=502,
                detail=(
                    "APISPERU devolvió datos incompletos para este DNI. "
                    "Puede ingresar los datos manualmente."
                ),
            )

        try:
            return PersonaPorDNIResponse(
                dni=dni_api,
                nombres=nombres,
                apellidos=apellidos,
                nombre_completo=nombre_completo,
            )
        except Exception:
            ConsultaDocumentoService._liberar_reserva_segura(periodo)

            raise HTTPException(
                status_code=502,
                detail="APISPERU devolvió datos de DNI con formato no válido.",
            )
