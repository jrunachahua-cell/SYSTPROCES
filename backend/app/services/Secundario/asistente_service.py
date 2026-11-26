"""
=========================================================
Servicio principal del Asistente SystProces
=========================================================

Responsabilidad:
- Coordinar la interpretación de preguntas.
- Validar el alcance de las consultas.
- Aplicar permisos antes de consultar datos.
- Formar respuestas controladas.
- No ejecutar SQL directamente.
=========================================================
"""

import logging

from app.repositories.Secundario.asistente_repository import (
    AsistenteRepository
)

from app.repositories.Secundario.permiso_repository import (
    PermisoRepository
)

from app.services.Secundario.asistente_ia_service import (
    AsistenteIAService
)


logger = logging.getLogger(__name__)


MENSAJE_FUERA_DE_ALCANCE = (
    "Soy el asistente de SystProces y únicamente puedo ayudarte "
    "con consultas relacionadas con la información y las funciones "
    "autorizadas del sistema."
)

MENSAJE_SIN_AUTORIZACION = (
    "No cuenta con autorización para consultar esos datos."
)


class AsistenteService:

    # =====================================================
    # RESPONDER PREGUNTA
    # =====================================================

    @classmethod
    def responder(cls, usuario_actual: dict, pregunta: str) -> dict:

        pregunta = pregunta.strip()

        if not pregunta:
            return cls._respuesta(
                "Escribe una pregunta para poder ayudarte.",
                permitido=True,
                tipo="pregunta_vacia"
            )

        try:
            id_usuario = int(usuario_actual["id"])
        except (KeyError, TypeError, ValueError):
            return cls._respuesta(
                "No se pudo validar la identidad del usuario.",
                permitido=False,
                tipo="identidad_invalida"
            )

        interpretacion = AsistenteIAService.interpretar_pregunta(
            pregunta
        )

        intencion = interpretacion["intencion"]
        empresa = interpretacion["empresa"]

        # ---------------------------------------------
        # CONSULTA FUERA DEL ALCANCE
        # ---------------------------------------------

        if intencion == "fuera_de_alcance":
            return cls._respuesta(
                MENSAJE_FUERA_DE_ALCANCE,
                permitido=False,
                tipo="fuera_de_alcance"
            )

        # ---------------------------------------------
        # PREGUNTA QUE NO SE PUDO INTERPRETAR
        # ---------------------------------------------

        if intencion == "no_entendida":
            return cls._respuesta(
                "No pude identificar la consulta. Puedes preguntarme "
                "por el código registral de una empresa o, si cuentas "
                "con autorización, por sus datos de representante legal.",
                permitido=True,
                tipo="no_entendida"
            )

        # ---------------------------------------------
        # AYUDA DEL ASISTENTE
        # ---------------------------------------------

        if intencion == "ayuda":
            return cls._respuesta(
                "Puedo ayudarte con consultas autorizadas de SystProces. "
                "Por ahora, puedo buscar el código registral de una "
                "empresa por su razón social o RUC. La consulta del "
                "representante legal requiere un permiso adicional. "
                "No puedo ejecutar instrucciones SQL, modificar datos "
                "ni responder preguntas ajenas al sistema.",
                permitido=True,
                tipo="ayuda"
            )

        # ---------------------------------------------
        # VALIDAR INTENCIÓN ADMITIDA
        # ---------------------------------------------

        if intencion not in {
            "consultar_codigo",
            "consultar_representante"
        }:
            return cls._respuesta(
                MENSAJE_FUERA_DE_ALCANCE,
                permitido=False,
                tipo="fuera_de_alcance"
            )

        # ---------------------------------------------
        # BLOQUEAR DATOS SENSIBLES ANTES DE BUSCAR
        # ---------------------------------------------

        if intencion == "consultar_representante":

            autorizado = PermisoRepository.tiene_permiso(
                id_usuario=id_usuario,
                modulo="DatosSensiblesEmpresa",
                accion="ver"
            )

            if not autorizado:
                return cls._respuesta(
                    MENSAJE_SIN_AUTORIZACION,
                    permitido=False,
                    tipo="sin_autorizacion"
                )

        # ---------------------------------------------
        # EMPRESA O RUC OBLIGATORIO
        # ---------------------------------------------

        if not empresa:
            return cls._respuesta(
                "Indica la razón social o el RUC de la empresa "
                "que deseas consultar.",
                permitido=True,
                tipo="falta_empresa"
            )

        # ---------------------------------------------
        # RESOLVER EMPRESA
        # ---------------------------------------------

        try:
            empresas = AsistenteRepository.buscar_empresas(empresa)
        except Exception:
            logger.exception(
                "Error buscando empresa desde el asistente."
            )

            return cls._respuesta(
                "No fue posible consultar la información en este "
                "momento. Inténtalo nuevamente más tarde.",
                permitido=False,
                tipo="error_consulta"
            )

        if not empresas:
            return cls._respuesta(
                "No encontré una empresa que coincida con ese nombre "
                "o RUC. Verifica el dato e inténtalo nuevamente.",
                permitido=True,
                tipo="empresa_no_encontrada"
            )

        if len(empresas) > 1:
            opciones = []

            for item in empresas[:5]:
                opciones.append(
                    f"- {item['razon_social']} (RUC: {item['ruc']})"
                )

            return cls._respuesta(
                "Encontré varias empresas que coinciden. "
                "Indica cuál deseas consultar:\n"
                + "\n".join(opciones),
                permitido=True,
                tipo="empresa_ambigua"
            )

        id_empresa = empresas[0]["id_empresa"]
        razon_social = empresas[0]["razon_social"]
        ruc = empresas[0]["ruc"]

        # ---------------------------------------------
        # CONSULTAR CÓDIGO REGISTRAL
        # ---------------------------------------------

        if intencion == "consultar_codigo":

            try:
                codigos = (
                    AsistenteRepository.obtener_codigos_empresa(
                        id_empresa
                    )
                )
            except Exception:
                logger.exception(
                    "Error consultando códigos desde el asistente."
                )

                return cls._respuesta(
                    "No fue posible consultar los códigos en este "
                    "momento. Inténtalo nuevamente más tarde.",
                    permitido=False,
                    tipo="error_consulta"
                )

            if not codigos:
                return cls._respuesta(
                    f"La empresa {razon_social} (RUC: {ruc}) "
                    "no tiene códigos registrales registrados "
                    "en la información consultada.",
                    permitido=True,
                    tipo="sin_codigos"
                )

            lineas = [
                f"Empresa: {razon_social}",
                f"RUC: {ruc}",
                "Códigos registrales encontrados:"
            ]

            for indice, codigo in enumerate(codigos, start=1):
                lineas.append(f"\n{indice}. Código: {codigo['nuevo_codigo']}")

                if codigo.get("codigo_anterior"):
                    lineas.append(
                        f"   Código anterior: {codigo['codigo_anterior']}"
                    )

                if codigo.get("condicion"):
                    lineas.append(
                        f"   Condición registrada: {codigo['condicion']}"
                    )

                estado = codigo.get("estado")

                if estado is not None:
                    lineas.append(
                        "   Estado del registro: "
                        + ("Activo" if bool(estado) else "Inactivo")
                    )

            lineas.append(
                "\nLa respuesta refleja los datos almacenados en "
                "SystProces."
            )

            return cls._respuesta(
                "\n".join(lineas),
                permitido=True,
                tipo="codigo_consultado"
            )

        # ---------------------------------------------
        # CONSULTAR REPRESENTANTE LEGAL
        # ---------------------------------------------

        if intencion == "consultar_representante":

            try:
                representante = (
                    AsistenteRepository.obtener_representante_legal(
                        id_empresa
                    )
                )
            except Exception:
                logger.exception(
                    "Error consultando representante legal."
                )

                return cls._respuesta(
                    "No fue posible consultar los datos en este "
                    "momento. Inténtalo nuevamente más tarde.",
                    permitido=False,
                    tipo="error_consulta"
                )

            if representante is None:
                return cls._respuesta(
                    "No encontré la empresa solicitada.",
                    permitido=True,
                    tipo="empresa_no_encontrada"
                )

            nombre = representante.get("representante_legal")
            dni = representante.get("dni_representante")
            cargo = representante.get("cargo_representante")

            lineas = [
                f"Empresa: {representante['razon_social']}",
                f"RUC: {representante['ruc']}",
                f"Representante legal: {nombre or 'Sin información registrada'}",
                f"DNI: {dni or 'Sin información registrada'}",
                f"Cargo: {cargo or 'Sin información registrada'}"
            ]

            return cls._respuesta(
                "\n".join(lineas),
                permitido=True,
                tipo="representante_consultado"
            )

        return cls._respuesta(
            MENSAJE_FUERA_DE_ALCANCE,
            permitido=False,
            tipo="fuera_de_alcance"
        )

    # =====================================================
    # FORMATO UNIFICADO DE RESPUESTA
    # =====================================================

    @staticmethod
    def _respuesta(
        respuesta: str,
        permitido: bool,
        tipo: str
    ) -> dict:

        return {
            "respuesta": respuesta,
            "permitido": permitido,
            "tipo": tipo
        }
