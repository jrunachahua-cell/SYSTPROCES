
"""
Servicio del asistente inteligente.

Gestiona:
- Búsqueda y selección de bajas de nómina.
- Conversaciones independientes por usuario.
- Comunicación con Groq.
- Ejecución controlada de herramientas locales.
- Búsqueda y selección de empresas.
- Selecciones pendientes independientes por usuario.
"""

import asyncio
import json
import re
import unicodedata
import os
from app.services.Principal.baja_nomina_service import BajaNominaService
from app.ai.groq_client import groq_client, GROQ_MODEL
from app.ai.system_prompt import SYSTEM_PROMPT
from app.ai.tools.baja_nomina_tool import buscar_baja_nomina
from app.ai.tools.empresa_tool import buscar_empresa
from app.ai.tools.codigo_empresa_tool import consultar_codigo_empresa


GROQ_REASONING_EFFORT = os.getenv(
    "GROQ_REASONING_EFFORT",
    "medium"
)
MAX_MENSAJES = 20
MAX_ITERACIONES_HERRAMIENTAS = 3

# Memoria temporal independiente por usuario.
conversaciones: dict[int, list[dict]] = {}

# Empresas pendientes de selección por usuario.
selecciones_pendientes: dict[int, dict] = {}


# =========================================================
# DEFINICIÓN DE HERRAMIENTAS PARA GROQ
# =========================================================

HERRAMIENTAS = [

    # =====================================================
    # BUSCAR EMPRESA
    # =====================================================

    {
        "type": "function",
        "function": {
            "name": "buscar_empresa",
            "description": (
                "Busca empresas registradas en SystProces por RUC, "
                "razón social o nombre comercial. "
                "Utiliza esta herramienta cuando el usuario solicite "
                "información empresarial real, como RUC, dirección, "
                "ubicación, condición registral o estado en SystProces. "
                "Envía únicamente el nombre o RUC de la empresa. "
                "No inventes información."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "criterio": {
                        "type": "string",
                        "description": (
                            "RUC, razón social o nombre comercial "
                            "de la empresa."
                        )
                    }
                },
                "required": ["criterio"],
                "additionalProperties": False
            }
        }
    },

    # =====================================================
    # CONSULTAR CÓDIGOS REGISTRALES
    # =====================================================

    {
        "type": "function",
        "function": {
            "name": "consultar_codigo_empresa",
            "description": (
                "Consulta los códigos registrales de una empresa "
                "registrada en SystProces. "
                "Utiliza esta herramienta cuando el usuario pregunte "
                "por códigos nuevos, códigos anteriores, tipos de "
                "servicio, condiciones de los códigos o el estado "
                "general de la empresa. "
                "Puedes consultar todos los códigos de una empresa "
                "y después identificar el servicio solicitado. "
                "Envía únicamente el RUC, razón social o nombre "
                "comercial. Nunca envíes identificadores internos."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "criterio": {
                        "type": "string",
                        "description": (
                            "RUC, razón social o nombre comercial "
                            "de la empresa cuyos códigos se desean consultar."
                        )
                    }
                },
                "required": ["criterio"],
                "additionalProperties": False
            }
        }
    },

    # =====================================================
    # BUSCAR BAJA DE NÓMINA DE CONDUCTORES
    # =====================================================

    {
        "type": "function",
        "function": {
            "name": "buscar_baja_nomina",
            "description": (
                "Busca registros de baja de nómina de conductores "
                "en SystProces. Utiliza esta herramienta cuando el "
                "usuario pregunte por una baja de nómina, estado del "
                "trámite, expediente, proveído, número de recepción, "
                "datos del conductor, empresa asociada, observación "
                "o resultado de ejecución. "
                "Permite buscar por nombre del conductor, DNI "
                "o expediente. "
                "Si existen varios registros, presenta las opciones "
                "disponibles y espera que el usuario seleccione una. "
                "No inventes datos ni confundas el estado del trámite "
                "con el estado de ejecución de la observación. "
                "Envía únicamente el nombre, DNI o expediente. "
                "Nunca envíes identificadores internos."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "criterio": {
                        "type": "string",
                        "description": (
                            "Nombre del conductor, DNI o número "
                            "de expediente que se desea consultar."
                        )
                    }
                },
                "required": ["criterio"],
                "additionalProperties": False
            }
        }
    }

]

# =========================================================
# NORMALIZACIÓN PARA RECONOCER SELECCIONES
# =========================================================


def normalizar_seleccion(texto: str) -> str:

    texto = str(texto or "").lower().strip()

    texto = unicodedata.normalize("NFD", texto)

    texto = "".join(
        caracter
        for caracter in texto
        if unicodedata.category(caracter) != "Mn"
    )

    texto = re.sub(r"[^a-z0-9]+", " ", texto)

    return re.sub(r"\s+", " ", texto).strip()


# =========================================================
# IDENTIFICAR NÚMEROS Y ORDINALES
# =========================================================

ORDINALES_SELECCION = {
    "primera": 1,
    "primer": 1,
    "primero": 1,
    "uno": 1,
    "una": 1,

    "segunda": 2,
    "segundo": 2,
    "dos": 2,

    "tercera": 3,
    "tercero": 3,
    "tres": 3,

    "cuarta": 4,
    "cuarto": 4,
    "cuatro": 4,

    "quinta": 5,
    "quinto": 5,
    "cinco": 5,

    "sexta": 6,
    "sexto": 6,
    "seis": 6,

    "septima": 7,
    "septimo": 7,
    "siete": 7,

    "octava": 8,
    "octavo": 8,
    "ocho": 8,

    "novena": 9,
    "noveno": 9,
    "nueve": 9
}


def detectar_numero_seleccion(texto: str) -> tuple[int | None, bool]:

    texto = normalizar_seleccion(texto)

    if not texto:
        return None, False

    # Ejemplos:
    # "2"
    # "la 2"
    # "numero 2"
    # "la numero 2"
    # "opcion 2"
    # "quiero la numero 2"

    coincidencia = re.search(
        r"\b(?:numero|nro|opcion|alternativa)\s+(\d{1,2})\b",
        texto
    )

    if coincidencia:
        return int(coincidencia.group(1)), True

    # Número escrito directamente.
    if re.fullmatch(r"\d{1,2}", texto):
        return int(texto), True

    # Número precedido por "la" o "el".

    coincidencia = re.search(
        r"\b(?:la|el)\s+(\d{1,2})\b",
        texto
    )

    if coincidencia:
        return int(coincidencia.group(1)), True

    # Ordinales y números escritos con palabras.
    for palabra, numero in ORDINALES_SELECCION.items():

        if re.search(
            rf"\b{palabra}\b",
            texto
        ):
            if re.search(
                r"\b(la|el|opcion|empresa|numero|alternativa|quiero|deseo)\b",
                texto
            ) or len(texto.split()) <= 2:

                return numero, True

    # Última opción.
    if re.search(
        r"\b(ultima|ultimo|final)\b",
        texto
    ):
        return -1, True

    return None, False


# =========================================================
# COMPARAR NOMBRE ESCRITO CON LAS OPCIONES
# =========================================================

def normalizar_nombre_empresa(texto: str) -> str:

    texto = normalizar_seleccion(texto)

    palabras = texto.split()

    palabras_excluir = {
        "sac", "sa", "saa", "srl", "eirl", "scrl",
        "sociedad", "anonima", "cerrada", "abierta",
        "limitada", "responsabilidad"
    }

    return " ".join(
        palabra
        for palabra in palabras
        if palabra not in palabras_excluir
    )


def detectar_empresa_por_nombre(
    mensaje: str,
    empresas: list[dict]
) -> tuple[int | None, bool]:

    nombre_usuario = normalizar_nombre_empresa(
        mensaje
    )

    nombre_usuario = re.sub(
        r"^(?:(?:yo\s+)?quiero|deseo|selecciono|selecciona|"
        r"es|la empresa|empresa)\s+",
        "",
        nombre_usuario
    ).strip()

    nombre_usuario = re.sub(
        r"^(?:la|el)\s+",
        "",
        nombre_usuario
    ).strip()

    coincidencias = []

    for indice, empresa in enumerate(empresas):

        nombres = [
            empresa.get("razon_social"),
            empresa.get("nombre_comercial")
        ]

        for nombre in nombres:

            if not nombre:
                continue

            nombre_normalizado = normalizar_nombre_empresa(
                nombre
            )

            if nombre_usuario == nombre_normalizado:

                coincidencias.append(indice)
                break

    coincidencias = list(set(coincidencias))

    if len(coincidencias) == 1:
        return coincidencias[0], True

    if len(coincidencias) > 1:
        return None, True

    # Permitir una coincidencia parcial solo cuando
    # el nombre identifica inequívocamente una opción.
    coincidencias_parciales = []

    palabras_usuario = set(nombre_usuario.split())

    for indice, empresa in enumerate(empresas):

        nombres = [
            empresa.get("razon_social"),
            empresa.get("nombre_comercial")
        ]

        coincide = False

        for nombre in nombres:

            if not nombre:
                continue

            nombre_normalizado = normalizar_nombre_empresa(
                nombre
            )

            palabras_empresa = set(
                nombre_normalizado.split()
            )

            if (
                len(palabras_usuario) >= 2
                and palabras_usuario.issubset(palabras_empresa)
            ):
                coincide = True
                break

        if coincide:
            coincidencias_parciales.append(indice)

    coincidencias_parciales = list(
        set(coincidencias_parciales)
    )

    if len(coincidencias_parciales) == 1:
        return coincidencias_parciales[0], True

    if len(coincidencias_parciales) > 1:
        return None, True

    return None, False


# =========================================================
# RESOLVER SELECCIÓN PENDIENTE
# =========================================================

def resolver_seleccion_pendiente(
    mensaje: str,
    empresas: list[dict]
) -> dict:

    numero, es_seleccion_numerica = (
        detectar_numero_seleccion(mensaje)
    )

    if es_seleccion_numerica:

        if numero == -1:
            numero = len(empresas)

        if numero < 1 or numero > len(empresas):

            return {
                "tipo": "numero_invalido"
            }

        return {
            "tipo": "seleccion",
            "indice": numero - 1
        }

    indice, es_referencia_nombre = (
        detectar_empresa_por_nombre(
            mensaje,
            empresas
        )
    )

    if es_referencia_nombre:

        if indice is None:

            return {
                "tipo": "nombre_ambiguo"
            }

        return {
            "tipo": "seleccion",
            "indice": indice
        }

    return {
        "tipo": "nueva_busqueda"
    }

# =========================================================
# RESOLVER SELECCIÓN PENDIENTE DE BAJA DE NÓMINA
# =========================================================


def resolver_seleccion_baja_nomina(
    mensaje: str,
    registros: list[dict]
) -> dict:
    """
    Resuelve la selección de un registro de baja de nómina.

    Permite seleccionar mediante:
    - Número: 1, 2, 3.
    - Ordinal: primero, segundo, tercero.
    - Nombre completo del conductor.
    """

    numero, es_seleccion_numerica = (
        detectar_numero_seleccion(mensaje)
    )

    # -----------------------------------------------------
    # SELECCIÓN POR NÚMERO U ORDINAL
    # -----------------------------------------------------

    if es_seleccion_numerica:

        if numero == -1:
            numero = len(registros)

        if numero < 1 or numero > len(registros):

            return {
                "tipo": "numero_invalido"
            }

        return {
            "tipo": "seleccion",
            "indice": numero - 1
        }

    # -----------------------------------------------------
    # SELECCIÓN POR NOMBRE DEL CONDUCTOR
    # -----------------------------------------------------

    mensaje_normalizado = normalizar_seleccion(mensaje)

    mensaje_normalizado = re.sub(
        r"^(?:(?:yo\s+)?quiero|deseo|selecciono|"
        r"selecciona|es|el|la|registro)\s+",
        "",
        mensaje_normalizado
    ).strip()

    coincidencias = []

    for indice, registro in enumerate(registros):

        nombre = normalizar_seleccion(
            registro.get("nombres", "")
        )

        if not nombre:
            continue

        if mensaje_normalizado == nombre:

            coincidencias.append(indice)

    coincidencias = list(set(coincidencias))

    if len(coincidencias) == 1:

        return {
            "tipo": "seleccion",
            "indice": coincidencias[0]
        }

    if len(coincidencias) > 1:

        return {
            "tipo": "nombre_ambiguo"
        }

    # -----------------------------------------------------
    # NO SE IDENTIFICÓ UNA SELECCIÓN
    # -----------------------------------------------------

    return {
        "tipo": "nueva_busqueda"
    }


# =========================================================
# EVITAR ENVIAR IDENTIFICADORES INTERNOS A GROQ
# =========================================================


def filtrar_resultado_para_modelo(resultado):

    identificadores_internos = {
        "id_empresa",
        "id_usuario",
        "id_codigo_empresa",
        "id_tipo_servicio",
        "id_condicion",
        "id_baja_nomina",
        "id_observado",
        "id_plantilla_detalle",
        "_registros_backend",
        "puntuacion"
    }

    if isinstance(resultado, dict):

        return {
            clave: filtrar_resultado_para_modelo(valor)
            for clave, valor in resultado.items()
            if clave not in identificadores_internos
        }

    if isinstance(resultado, list):

        return [
            filtrar_resultado_para_modelo(elemento)
            for elemento in resultado
        ]

    return resultado


# =========================================================
# EJECUCIÓN SEGURA DE HERRAMIENTAS
# =========================================================

async def ejecutar_herramienta(
    nombre: str,
    argumentos: str,
    id_usuario: int
) -> dict:
    herramientas_permitidas = {
        "buscar_empresa",
        "consultar_codigo_empresa",
        "buscar_baja_nomina"
    }

    if nombre not in herramientas_permitidas:

        return {
            "ok": False,
            "codigo": "HERRAMIENTA_NO_DISPONIBLE",
            "mensaje": "La herramienta solicitada no está disponible."
        }
    # =====================================================
    # 1. VALIDAR ARGUMENTOS
    # =====================================================

    try:

        datos = json.loads(argumentos)

    except (json.JSONDecodeError, TypeError):

        return {
            "ok": False,
            "codigo": "ARGUMENTOS_INVALIDOS",
            "mensaje": "Los argumentos enviados no son válidos."
        }

    if (
        not isinstance(datos, dict)
        or set(datos.keys()) != {"criterio"}
    ):

        return {
            "ok": False,
            "codigo": "ARGUMENTOS_INVALIDOS",
            "mensaje": "Los parámetros enviados no son válidos."
        }

    criterio = datos.get("criterio")

    if not isinstance(criterio, str) or not criterio.strip():

        return {
            "ok": False,
            "codigo": "CRITERIO_INVALIDO",
            "mensaje": "Debes indicar un criterio de búsqueda válido."
        }

    criterio = criterio.strip()

    if len(criterio) > 250:

        return {
            "ok": False,
            "codigo": "CRITERIO_INVALIDO",
            "mensaje": "El criterio de búsqueda es demasiado largo."
        }

    # =====================================================
    # 2. BUSCAR BAJA DE NÓMINA
    # =====================================================

    if nombre == "buscar_baja_nomina":

        try:
            resultado = await asyncio.to_thread(
                buscar_baja_nomina,
                criterio,
                id_usuario
            )

            # Si hay varias coincidencias, conservar los
            # registros completos exclusivamente en backend.
            if (
                resultado.get("ok")
                and resultado.get("tipo") == "seleccion_requerida"
            ):

                registros_completos = await asyncio.to_thread(
                    BajaNominaService.buscar_para_asistente,
                    criterio
                )

                resultado["_registros_backend"] = (
                    registros_completos
                )

            return resultado
        except Exception:

            return {
                "ok": False,
                "codigo": "ERROR_CONSULTA_BAJA_NOMINA",
                "mensaje": (
                    "No fue posible consultar los registros "
                    "de baja de nómina."
                )
            }

    # =====================================================
    # 2. BUSCAR EMPRESA
    # =====================================================

    try:

        resultado_empresa = await asyncio.to_thread(
            buscar_empresa,
            criterio,
            id_usuario
        )

    except Exception:

        return {
            "ok": False,
            "codigo": "ERROR_CONSULTA",
            "mensaje": "No fue posible consultar la empresa."
        }

    if not resultado_empresa.get("ok"):

        return resultado_empresa

    # =====================================================
    # 3. SI HAY VARIAS EMPRESAS
    # =====================================================

    if resultado_empresa.get("tipo") == "seleccion_requerida":

        return resultado_empresa

    # =====================================================
    # 4. SI SOLO SE CONSULTA INFORMACIÓN EMPRESARIAL
    # =====================================================

    if nombre == "buscar_empresa":

        return resultado_empresa

    # =====================================================
    # 5. OBTENER ID INTERNO DE LA EMPRESA
    # =====================================================

    id_empresa = resultado_empresa.get("id_empresa")

    if not id_empresa:

        return {
            "ok": False,
            "codigo": "EMPRESA_INVALIDA",
            "mensaje": "No fue posible identificar la empresa."
        }

    # =====================================================
    # 6. CONSULTAR CÓDIGOS REGISTRALES
    # =====================================================

    try:

        resultado_codigos = await asyncio.to_thread(
            consultar_codigo_empresa,
            int(id_empresa),
            id_usuario
        )

    except Exception:

        return {
            "ok": False,
            "codigo": "ERROR_CONSULTA_CODIGOS",
            "mensaje": (
                "No fue posible consultar los códigos registrales."
            )
        }

    # La herramienta puede devolver un error de permisos
    # sin lanzar una excepción.

    if resultado_codigos.get("error"):

        return {
            "ok": False,
            "codigo": "SIN_PERMISO",
            "mensaje": resultado_codigos["error"]
        }

    if resultado_codigos.get("ok") is False:

        return resultado_codigos

    # =====================================================
    # 7. RESULTADO FINAL
    # =====================================================

    return {
        "ok": True,
        **resultado_codigos
    }

# =========================================================
# AÑADIR RESULTADO DE SELECCIÓN AL HISTORIAL
# =========================================================


def agregar_contexto_seleccion(
    historial: list[dict],
    resultado: dict
):
    """
    Agrega al historial el resultado verificado por el backend
    después de resolver una selección.

    No crea llamadas artificiales a herramientas.
    """

    resultado_seguro = filtrar_resultado_para_modelo(
        resultado
    )

    historial.append({
        "role": "assistant",
        "content": (
            "CONTEXTO VERIFICADO POR EL BACKEND. "
            "Utiliza estos datos para continuar la consulta "
            "original del usuario. No inventes información.\n\n"
            + json.dumps(
                resultado_seguro,
                ensure_ascii=False,
                default=str
            )
        )
    })


def recortar_historial(historial: list[dict]) -> list[dict]:
    """
    Conserva el mensaje system y las últimas 20 interacciones
    completas del usuario.

    Evita separar llamadas a herramientas de sus respuestas.
    """

    if not historial:
        return historial

    mensaje_sistema = []

    inicio = 0

    if historial[0].get("role") == "system":

        mensaje_sistema = [historial[0]]
        inicio = 1

    mensajes = historial[inicio:]

    turnos = []
    turno_actual = []

    for elemento in mensajes:

        if elemento.get("role") == "user" and turno_actual:

            turnos.append(turno_actual)
            turno_actual = []

        turno_actual.append(elemento)

    if turno_actual:
        turnos.append(turno_actual)

    turnos = turnos[-MAX_MENSAJES:]

    resultado = list(mensaje_sistema)

    for turno in turnos:
        resultado.extend(turno)

    return resultado

# =========================================================
# ENVIAR MENSAJE
# =========================================================


async def enviar_mensaje(
    mensaje: str,
    id_usuario: int
):

    mensaje = mensaje.strip()

    if not mensaje:
        raise ValueError("El mensaje no puede estar vacío.")

    if id_usuario not in conversaciones:

        conversaciones[id_usuario] = [
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            }
        ]

    historial = conversaciones[id_usuario]
    longitud_inicial = len(historial)
    historial.append({
        "role": "user",
        "content": mensaje
    })

    try:

        # =====================================================
        # 1. REVISAR SI EXISTE UNA SELECCIÓN PENDIENTE
        # =====================================================

        pendiente = selecciones_pendientes.get(id_usuario)

        if pendiente:

            # =================================================
            # A. SELECCIÓN PENDIENTE DE BAJA DE NÓMINA
            # =================================================

            if pendiente.get("tipo") == "baja_nomina":

                registros = pendiente["registros"]

                resultado_seleccion = (
                    resolver_seleccion_baja_nomina(
                        mensaje,
                        registros
                    )
                )

                tipo = resultado_seleccion["tipo"]

                # ---------------------------------------------
                # NÚMERO FUERA DEL RANGO
                # ---------------------------------------------

                if tipo == "numero_invalido":

                    respuesta = (
                        f"Por favor, selecciona un número entre "
                        f"1 y {len(registros)}."
                    )

                    historial.append({
                        "role": "assistant",
                        "content": respuesta
                    })

                    conversaciones[id_usuario] = (
                        recortar_historial(historial)
                    )

                    return {"respuesta": respuesta}

                # ---------------------------------------------
                # NOMBRE AMBIGUO
                # ---------------------------------------------

                if tipo == "nombre_ambiguo":

                    respuesta = (
                        "Ese nombre coincide con varios registros. "
                        "Indica el número de la opción que deseas consultar."
                    )

                    historial.append({
                        "role": "assistant",
                        "content": respuesta
                    })

                    conversaciones[id_usuario] = (
                        recortar_historial(historial)
                    )

                    return {"respuesta": respuesta}

                # ---------------------------------------------
                # REGISTRO SELECCIONADO
                # ---------------------------------------------

                if tipo == "seleccion":

                    indice = resultado_seleccion["indice"]

                    registro_seleccionado = registros[indice]

                    # Eliminar la selección pendiente.
                    selecciones_pendientes.pop(
                        id_usuario,
                        None
                    )

                    # Agregar el registro completo como contexto.
                    # El filtro eliminará los identificadores internos.
                    agregar_contexto_seleccion(
                        historial,
                        {
                            "ok": True,
                            "tipo": "registro_encontrado",
                            "registro": registro_seleccionado
                        }
                    )

                else:

                    # El usuario inició otra consulta.
                    selecciones_pendientes.pop(
                        id_usuario,
                        None
                    )

            # =================================================
            # B. SELECCIÓN PENDIENTE DE EMPRESA
            # =================================================

            else:

                resultado_seleccion = resolver_seleccion_pendiente(
                    mensaje,
                    pendiente["empresas"]
                )

                tipo = resultado_seleccion["tipo"]

                # ---------------------------------------------
                # NÚMERO FUERA DEL RANGO
                # ---------------------------------------------

                if tipo == "numero_invalido":

                    respuesta = (
                        f"Por favor, selecciona un número entre "
                        f"1 y {len(pendiente['empresas'])}."
                    )

                    historial.append({
                        "role": "assistant",
                        "content": respuesta
                    })

                    conversaciones[id_usuario] = (
                        recortar_historial(historial)
                    )

                    return {"respuesta": respuesta}

                # ---------------------------------------------
                # NOMBRE AMBIGUO
                # ---------------------------------------------

                if tipo == "nombre_ambiguo":

                    respuesta = (
                        "Ese nombre coincide con más de una opción. "
                        "Puedes indicar el número de la empresa "
                        "que deseas consultar."
                    )

                    historial.append({
                        "role": "assistant",
                        "content": respuesta
                    })

                    conversaciones[id_usuario] = (
                        recortar_historial(historial)
                    )

                    return {"respuesta": respuesta}

                # ---------------------------------------------
                # EMPRESA SELECCIONADA
                # ---------------------------------------------

                if tipo == "seleccion":

                    indice = resultado_seleccion["indice"]

                    empresa_seleccionada = (
                        pendiente["empresas"][indice]
                    )

                    id_empresa = int(
                        empresa_seleccionada["id_empresa"]
                    )

                    criterio_original = pendiente["criterio"]

                    herramienta_original = pendiente.get(
                        "herramienta",
                        "buscar_empresa"
                    )

                    selecciones_pendientes.pop(
                        id_usuario,
                        None
                    )

                    # -----------------------------------------
                    # RECUPERAR EMPRESA SELECCIONADA
                    # -----------------------------------------

                    resultado_empresa = await asyncio.to_thread(
                        buscar_empresa,
                        criterio_original,
                        id_usuario,
                        id_empresa
                    )

                    if not resultado_empresa.get("ok"):

                        contexto = resultado_empresa

                    # -----------------------------------------
                    # CONTINUAR CONSULTA DE CÓDIGOS
                    # -----------------------------------------

                    elif herramienta_original == "consultar_codigo_empresa":

                        resultado_codigos = await asyncio.to_thread(
                            consultar_codigo_empresa,
                            id_empresa,
                            id_usuario
                        )

                        if resultado_codigos.get("error"):

                            contexto = {
                                "ok": False,
                                "codigo": "SIN_PERMISO",
                                "mensaje": resultado_codigos["error"]
                            }

                        elif resultado_codigos.get("ok") is False:

                            contexto = resultado_codigos

                        else:

                            contexto = {
                                "ok": True,
                                "empresa": resultado_empresa.get("empresa"),
                                **resultado_codigos
                            }

                    # -----------------------------------------
                    # CONTINUAR CONSULTA DE EMPRESA
                    # -----------------------------------------

                    else:

                        contexto = resultado_empresa

                    agregar_contexto_seleccion(
                        historial,
                        contexto
                    )

                else:

                    # El usuario inició una nueva consulta.
                    selecciones_pendientes.pop(
                        id_usuario,
                        None
                    )

        # =================================================
        # 2. COMUNICACIÓN CON GROQ
        # =================================================

        for _ in range(MAX_ITERACIONES_HERRAMIENTAS + 1):
            respuesta = await groq_client.chat.completions.create(
                model=GROQ_MODEL,
                messages=historial,
                tools=HERRAMIENTAS,
                tool_choice="auto",
                parallel_tool_calls=False,

                # Razonamiento del modelo.
                reasoning_effort=GROQ_REASONING_EFFORT,
                include_reasoning=False,

                # Generación de respuestas.
                temperature=0.3,
                max_completion_tokens=2048
            )

            mensaje_modelo = respuesta.choices[0].message

            llamadas = mensaje_modelo.tool_calls

            # ---------------------------------------------
            # GROQ NO SOLICITÓ HERRAMIENTAS
            # ---------------------------------------------

            if not llamadas:

                respuesta_final = (
                    mensaje_modelo.content or ""
                )

                if not respuesta_final.strip():

                    raise RuntimeError(
                        "El asistente no generó una respuesta."
                    )

                historial.append({
                    "role": "assistant",
                    "content": respuesta_final
                })

                conversaciones[id_usuario] = recortar_historial(
                    historial
                )

                return {
                    "respuesta": respuesta_final
                }

            # ---------------------------------------------
            # GROQ SOLICITÓ HERRAMIENTAS
            # ---------------------------------------------

            historial.append(
                mensaje_modelo.model_dump(
                    exclude_none=True
                )
            )

            for llamada in llamadas:

                nombre = llamada.function.name

                argumentos = llamada.function.arguments

                resultado = await ejecutar_herramienta(
                    nombre=nombre,
                    argumentos=argumentos,
                    id_usuario=id_usuario
                )

                # -----------------------------------------
                # GUARDAR OPCIONES PENDIENTES
                # -----------------------------------------

                # =========================================
                # BAJA DE NÓMINA
                # =========================================

                if (
                    nombre == "buscar_baja_nomina"
                    and resultado.get("ok")
                    and resultado.get("tipo") == "seleccion_requerida"
                ):
                    registros = resultado.get(
                        "_registros_backend",
                        []
                    )
                    if registros:

                        selecciones_pendientes[id_usuario] = {
                            "tipo": "baja_nomina",
                            "registros": registros,
                            "mensaje_original": mensaje
                        }

                    else:

                        selecciones_pendientes.pop(
                            id_usuario,
                            None
                        )

                # =========================================
                # EMPRESA Y CÓDIGOS
                # =========================================

                elif nombre in {
                    "buscar_empresa",
                    "consultar_codigo_empresa"
                }:

                    if (
                        resultado.get("ok")
                        and resultado.get("tipo") == "seleccion_requerida"
                    ):

                        try:

                            datos_argumentos = json.loads(argumentos)

                            criterio_original = datos_argumentos["criterio"]

                            selecciones_pendientes[id_usuario] = {

                                "tipo": "empresa",

                                "criterio": criterio_original,

                                "herramienta": nombre,

                                "mensaje_original": mensaje,

                                "empresas": resultado["empresas"]
                            }

                        except (
                            json.JSONDecodeError,
                            KeyError,
                            TypeError
                        ):

                            selecciones_pendientes.pop(
                                id_usuario,
                                None
                            )

                    else:

                        # Una consulta finalizada reemplaza
                        # cualquier selección anterior.
                        selecciones_pendientes.pop(
                            id_usuario,
                            None
                        )

                # -----------------------------------------
                # OCULTAR IDS INTERNOS A GROQ
                # -----------------------------------------

                resultado_seguro = (
                    filtrar_resultado_para_modelo(
                        resultado
                    )
                )

                historial.append({
                    "role": "tool",
                    "tool_call_id": llamada.id,
                    "name": nombre,
                    "content": json.dumps(
                        resultado_seguro,
                        ensure_ascii=False,
                        default=str
                    )
                })

        raise RuntimeError(
            "El asistente superó el límite de consultas permitido."
        )

    except ValueError:
        raise

    except Exception as exc:

        # No conservar una interacción incompleta.
        if historial and historial[-1].get("role") == "user":
            historial.pop()

        raise RuntimeError(
            "No fue posible comunicarse correctamente con el asistente."
        ) from exc


# =========================================================
# REINICIAR CONVERSACIÓN DE UN USUARIO
# =========================================================

def reiniciar_conversacion(id_usuario: int):

    conversaciones.pop(
        id_usuario,
        None
    )

    selecciones_pendientes.pop(
        id_usuario,
        None
    )

    return True
