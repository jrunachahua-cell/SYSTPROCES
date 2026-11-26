
"""
=========================================================
Service de Empresas
=========================================================
"""
from app.repositories.Principal.empresa_repository import EmpresaRepository
from app.repositories.Secundario.ubicacion_repository import UbicacionRepository
from io import BytesIO
from datetime import datetime, date
from openpyxl import load_workbook
import re
import unicodedata

from difflib import SequenceMatcher
from fastapi import HTTPException, UploadFile


class EmpresaService:

    # =====================================================
    # COMPLETAR UBICACIÓN
    # =====================================================

    @staticmethod
    def _completar_ubicacion(empresa):

        if empresa.get("id_distrito"):

            ubicacion = (
                UbicacionRepository.obtener_por_distrito(
                    empresa["id_distrito"]
                )
            )

            if ubicacion:

                empresa.update({
                    "id_departamento":
                        ubicacion["id_departamento"],

                    "departamento":
                        ubicacion["departamento"],

                    "id_provincia":
                        ubicacion["id_provincia"],

                    "provincia":
                        ubicacion["provincia"],

                    "distrito":
                        ubicacion["distrito"]
                })

        return empresa

    # =====================================================
    # LISTAR
    # =====================================================

    @staticmethod
    def listar():

        empresas = EmpresaRepository.obtener_todos()

        resultado = []

        for empresa in empresas:

            empresa = (
                EmpresaService._completar_ubicacion(
                    empresa
                )
            )

            resultado.append(empresa)

        return resultado

    # =====================================================
    # OBTENER POR ID
    # =====================================================
    @staticmethod
    def buscar(
        criterio: str | int,
        excluir_id: int | None = None
    ):
        # -------------------------------------------------
        # VALIDAR CRITERIO
        # -------------------------------------------------

        if criterio is None:
            raise HTTPException(
                status_code=400,
                detail="Debe ingresar un ID, RUC o razón social."
            )

        valor = str(criterio).strip()

        if not valor:
            raise HTTPException(
                status_code=400,
                detail="El criterio de búsqueda no puede estar vacío."
            )

        # -------------------------------------------------
        # IDENTIFICAR TIPO DE BÚSQUEDA
        # -------------------------------------------------

        if isinstance(criterio, int):
            tipo_busqueda = "id"

        elif valor.isdigit() and len(valor) == 11:
            tipo_busqueda = "ruc"

        elif valor.isdigit():
            tipo_busqueda = "id"

        else:
            tipo_busqueda = "razon_social"

        # -------------------------------------------------
        # CONSULTAR REPOSITORY
        # -------------------------------------------------

        empresa = EmpresaRepository.buscar(
            criterio=valor,
            tipo_busqueda=tipo_busqueda,
            excluir_id=excluir_id
        )

        if empresa is None:
            raise HTTPException(
                status_code=404,
                detail="Empresa no encontrada."
            )
        empresa = EmpresaService._completar_ubicacion(empresa)
        return empresa

    @staticmethod
    def existe_razon_social(
        razon_social: str,
        excluir_id: int | None = None
    ) -> bool:

        empresa = EmpresaRepository.buscar(
            criterio=razon_social.strip(),
            tipo_busqueda="razon_social",
            excluir_id=excluir_id
        )

        return empresa is not None

    # =====================================================
    # NORMALIZAR TEXTO PARA BÚSQUEDA INTELIGENTE
    # =====================================================

    @staticmethod
    def _normalizar_nombre_asistente(texto: str) -> str:

        if not texto:
            return ""

        texto = str(texto).lower().strip()

        # Eliminar tildes y diacríticos.
        texto = unicodedata.normalize("NFD", texto)

        texto = "".join(
            caracter
            for caracter in texto
            if unicodedata.category(caracter) != "Mn"
        )

        # Unificar signos de puntuación.
        texto = re.sub(r"[^a-z0-9]+", " ", texto)

        # Compactar espacios.
        texto = re.sub(r"\s+", " ", texto).strip()

        return texto

    # =====================================================
    # PALABRAS QUE NO APORTAN A LA BÚSQUEDA
    # =====================================================

    STOPWORDS_ASISTENTE = {
        "la", "las", "el", "los",
        "de", "del", "y", "en",
        "una", "un", "por", "para",
        "que", "tiene", "tienen",
        "cual", "cuales", "dime",
        "quiero", "saber", "conocer",
        "buscar", "busca", "buscame",
        "informacion", "información",
        "consulta", "consultar",
        "sobre", "favor", "empresa",
        "empresas", "ruc", "direccion",
        "direccion", "ubicacion",
        "estado", "condicion", "registral",
        "comercial", "razon", "social",
        "es", "esta", "estan",
        "necesito", "muestrame",
        "indica", "indicar", "dame",
        "podrias", "puedes", "me",
        "tus", "datos", "tiene",
        "numero", "número"
    }

    SUFIJOS_EMPRESARIALES = {
        "sac", "sa", "saa", "srl",
        "eirl", "scrl", "sacs",
        "sociedad", "anonima",
        "cerrada", "abierta",
        "limitada", "responsabilidad"
    }

    # =====================================================
    # EXTRAER TÉRMINOS IMPORTANTES
    # =====================================================

    @staticmethod
    def _obtener_terminos_asistente(texto: str) -> list[str]:

        normalizado = (
            EmpresaService._normalizar_nombre_asistente(texto)
        )

        palabras = normalizado.split()

        terminos = []

        for palabra in palabras:

            if palabra in EmpresaService.STOPWORDS_ASISTENTE:
                continue

            if palabra in EmpresaService.SUFIJOS_EMPRESARIALES:
                continue

            if len(palabra) < 2:
                continue

            if palabra not in terminos:
                terminos.append(palabra)

        return terminos

    # =====================================================
    # CALCULAR SIMILITUD ENTRE EMPRESAS
    # =====================================================

    @staticmethod
    def _calcular_similitud_asistente(
        criterio: str,
        razon_social: str,
        nombre_comercial: str | None = None
    ) -> float:

        consulta = EmpresaService._normalizar_nombre_asistente(
            criterio
        )

        razon = EmpresaService._normalizar_nombre_asistente(
            razon_social
        )

        comercial = EmpresaService._normalizar_nombre_asistente(
            nombre_comercial or ""
        )

        terminos_consulta = set(
            EmpresaService._obtener_terminos_asistente(criterio)
        )

        if not terminos_consulta:
            return 0.0

        mejor_puntuacion = 0.0

        for nombre in [razon, comercial]:

            if not nombre:
                continue

            terminos_nombre = set(
                EmpresaService._obtener_terminos_asistente(nombre)
            )

            if not terminos_nombre:
                continue

            coincidencias = (
                terminos_consulta & terminos_nombre
            )

            cobertura = (
                len(coincidencias) / len(terminos_consulta)
            )

            union = (
                terminos_consulta | terminos_nombre
            )

            jaccard = (
                len(coincidencias) / len(union)
                if union else 0.0
            )

            similitud_textual = SequenceMatcher(
                None,
                consulta,
                nombre
            ).ratio()

            # Coincidencia de palabras y similitud textual.
            puntuacion = max(
                similitud_textual,
                (0.65 * cobertura) + (0.35 * jaccard)
            )

            # Si todos los términos de búsqueda aparecen
            # en el nombre, se considera una coincidencia fuerte.
            if cobertura == 1.0:
                puntuacion = max(puntuacion, 0.75)

            mejor_puntuacion = max(
                mejor_puntuacion,
                puntuacion
            )

        return round(mejor_puntuacion, 4)

    # =====================================================
    # BÚSQUEDA INTELIGENTE PARA EL ASISTENTE
    # =====================================================

    @staticmethod
    def buscar_similares_asistente(
        criterio: str,
        limite: int = 5
    ) -> list[dict]:

        if not criterio or not criterio.strip():
            return []

        criterio = criterio.strip()

        terminos = (
            EmpresaService._obtener_terminos_asistente(
                criterio
            )
        )

        if not terminos:
            return []

        candidatas = (
            EmpresaRepository.buscar_candidatas_asistente(
                terminos=terminos,
                limite=150
            )
        )

        resultados = []

        for empresa in candidatas:

            puntuacion = (
                EmpresaService._calcular_similitud_asistente(
                    criterio=criterio,
                    razon_social=empresa.get("razon_social") or "",
                    nombre_comercial=empresa.get("nombre_comercial")
                )
            )

            # Umbral mínimo para evitar resultados
            # que no tengan relación suficiente.
            if puntuacion < 0.45:
                continue

            resultados.append({
                **empresa,
                "puntuacion": puntuacion
            })

        resultados.sort(
            key=lambda empresa: empresa["puntuacion"],
            reverse=True
        )

        return resultados[:max(1, min(limite, 10))]

    # =====================================================
    # CREAR
    # =====================================================

    @staticmethod
    def crear(datos):

        # -------------------------------------------------
        # RUC
        # -------------------------------------------------

        existe = (
            EmpresaRepository.obtener_por_ruc(
                datos.ruc
            )
        )

        if existe:

            raise HTTPException(
                status_code=400,
                detail="El RUC ya existe."
            )

        # -------------------------------------------------
        # RAZÓN SOCIAL
        # -------------------------------------------------

        existe = (
            EmpresaRepository.obtener_por_razon_social(
                datos.razon_social
            )
        )

        if existe:

            raise HTTPException(
                status_code=400,
                detail="La razón social ya existe."
            )

        # -------------------------------------------------
        # UBICACIÓN
        # -------------------------------------------------

        if datos.id_distrito is None:

            raise HTTPException(
                status_code=400,
                detail="El distrito es obligatorio."
            )

        ubicacion = (
            UbicacionRepository.obtener_por_distrito(
                datos.id_distrito
            )
        )

        if ubicacion is None:

            raise HTTPException(
                status_code=400,
                detail=(
                    "El distrito seleccionado "
                    "no existe o está inactivo."
                )
            )
        # -------------------------------------------------
        # VALIDAR TELÉFONO = CELULAR
        # -------------------------------------------------

        if (
            datos.telefono
            and datos.celular
            and datos.telefono == datos.celular
        ):

            raise HTTPException(
                status_code=400,
                detail=(
                    "El teléfono y el celular "
                    "no pueden ser iguales."
                )
            )

        # -------------------------------------------------
        # CREAR EMPRESA
        # -------------------------------------------------

        id_empresa = EmpresaRepository.crear({

            "ruc":
                datos.ruc,

            "razon_social":
                datos.razon_social,

            "nombre_comercial":
                datos.nombre_comercial,

            "partida_sunarp":
                datos.partida_sunarp,

            "fecha_inscripcion_sunarp":
                datos.fecha_inscripcion_sunarp,

            "telefono":
                datos.telefono,

            "celular":
                datos.celular,

            "direccion":
                datos.direccion,

            "id_distrito":
                datos.id_distrito,

            "pais":
                datos.pais,
            "correo":
                datos.correo,
            "representante_legal":
                datos.representante_legal,

            "dni_representante":
                datos.dni_representante,

            "cargo_representante":
                datos.cargo_representante,

            "id_condicion":
                datos.id_condicion,
            "fecha_inicio_cargo":
                datos.fecha_inicio,
            "observacion":
                datos.observacion
        })

        return {
            "id_empresa": id_empresa,
            "ruc": datos.ruc,
            "mensaje": "Empresa registrada correctamente."
        }

    # =====================================================
    # ACTUALIZAR
    # =====================================================

    @staticmethod
    def actualizar(
        id_empresa: int,
        datos
    ):

        empresa = (
            EmpresaRepository.obtener_por_id(
                id_empresa
            )
        )

        if empresa is None:

            raise HTTPException(
                status_code=404,
                detail="Empresa no encontrada."
            )

        # -------------------------------------------------
        # VALORES ACTUALIZADOS
        # -------------------------------------------------

        ruc = (
            datos.ruc
            if datos.ruc is not None
            else empresa["ruc"]
        )

        razon_social = (
            datos.razon_social
            if datos.razon_social is not None
            else empresa["razon_social"]
        )

        id_distrito = (
            datos.id_distrito
            if datos.id_distrito is not None
            else empresa["id_distrito"]
        )

        telefono = (
            datos.telefono
            if datos.telefono is not None
            else empresa["telefono"]
        )

        celular = (
            datos.celular
            if datos.celular is not None
            else empresa["celular"]
        )
        correo = (
            datos.correo
            if datos.correo is not None
            else empresa["correo"]
        )

        # -------------------------------------------------
        # VALIDAR RUC
        # -------------------------------------------------

        if ruc != empresa["ruc"]:

            existe = (
                EmpresaRepository.obtener_por_ruc(
                    ruc
                )
            )

            if existe:

                raise HTTPException(
                    status_code=400,
                    detail="El RUC ya existe."
                )

        # -------------------------------------------------
        # VALIDAR RAZÓN SOCIAL
        # -------------------------------------------------

        if (
            razon_social.strip().upper()
            != empresa["razon_social"].strip().upper()
        ):

            existe = (
                EmpresaRepository.obtener_por_razon_social(
                    razon_social,
                    id_empresa
                )
            )

            if existe:

                raise HTTPException(
                    status_code=400,
                    detail="La razón social ya existe."
                )

        # -------------------------------------------------
        # VALIDAR UBICACIÓN
        # -------------------------------------------------

        if id_distrito is None:

            raise HTTPException(
                status_code=400,
                detail="El distrito es obligatorio."
            )

        ubicacion = (
            UbicacionRepository.obtener_por_distrito(
                id_distrito
            )
        )

        if ubicacion is None:

            raise HTTPException(
                status_code=400,
                detail=(
                    "El distrito seleccionado "
                    "no existe o está inactivo."
                )
            )

        # -------------------------------------------------
        # TELÉFONO = CELULAR
        # -------------------------------------------------

        if (
            telefono
            and celular
            and telefono == celular
        ):

            raise HTTPException(
                status_code=400,
                detail=(
                    "El teléfono y el celular "
                    "no pueden ser iguales."
                )
            )

        # -------------------------------------------------
        # ACTUALIZAR EMPRESA
        # -------------------------------------------------

        EmpresaRepository.actualizar(
            id_empresa,
            {
                "ruc":
                    ruc,

                "razon_social":
                    razon_social,

                "nombre_comercial":
                    (
                        datos.nombre_comercial
                        if datos.nombre_comercial is not None
                        else empresa["nombre_comercial"]
                    ),

                "partida_sunarp":
                    (
                        datos.partida_sunarp
                        if datos.partida_sunarp is not None
                        else empresa["partida_sunarp"]
                    ),

                "fecha_inscripcion_sunarp":
                    (
                        datos.fecha_inscripcion_sunarp
                        if datos.fecha_inscripcion_sunarp is not None
                        else empresa["fecha_inscripcion_sunarp"]
                    ),

                "telefono":
                    telefono,

                "celular":
                    celular,

                "direccion":
                    (
                        datos.direccion
                        if datos.direccion is not None
                        else empresa["direccion"]
                    ),

                "id_distrito":
                    id_distrito,

                "pais":
                    (
                        datos.pais
                        if datos.pais is not None
                        else empresa["pais"]
                    ),
                "correo":
                    correo,
                "representante_legal":
                    (
                        datos.representante_legal
                        if datos.representante_legal is not None
                        else empresa["representante_legal"]
                    ),

                "dni_representante":
                    (
                        datos.dni_representante
                        if datos.dni_representante is not None
                        else empresa["dni_representante"]
                    ),

                "cargo_representante":
                    (
                        datos.cargo_representante
                        if datos.cargo_representante is not None
                        else empresa["cargo_representante"]
                    ),

                "id_condicion":
                    (
                        datos.id_condicion
                        if datos.id_condicion is not None
                        else empresa["id_condicion"]
                    ),
                "fecha_inicio_cargo":
                    (
                        datos.fecha_inicio
                        if datos.fecha_inicio is not None
                        else empresa["fecha_inicio"]
                    ),
                "observacion":
                    (
                        datos.observacion
                        if datos.observacion is not None
                        else empresa["observacion"]
                    )
            }
        )

        return {
            "mensaje": "Empresa actualizada correctamente."
        }
    # =====================================================
    # NORMALIZAR VALOR DE EXCEL
    # =====================================================

    @staticmethod
    def _normalizar_excel(valor):

        if valor is None:
            return None

        # ---------------------------------------------
        # TEXTO
        # ---------------------------------------------

        if isinstance(valor, str):

            valor = valor.strip()

            if not valor:
                return None

            if valor.upper() == "NINGUNO":
                return None

            return valor

        # ---------------------------------------------
        # NÚMEROS
        # ---------------------------------------------

        if isinstance(valor, (int, float)):

            # Excel puede entregar números enteros
            # como 11234400 o como 11234400.0
            if isinstance(valor, float) and valor.is_integer():
                return str(int(valor))

            return str(valor)

        # ---------------------------------------------
        # OTROS TIPOS
        # ---------------------------------------------

        return str(valor).strip() or None
    # =====================================================
    # NORMALIZAR RUC
    # =====================================================

    @staticmethod
    def _normalizar_ruc(valor):

        if valor is None:
            return None

        valor = str(valor).strip()

        if valor.endswith(".0"):
            valor = valor[:-2]

        return valor
    # =====================================================
    # NORMALIZAR FECHA
    # =====================================================

    @staticmethod
    def _normalizar_fecha(valor):

        if valor is None:
            return None

        if isinstance(valor, datetime):
            return valor.date()

        if isinstance(valor, date):
            return valor

        if isinstance(valor, str):

            valor = valor.strip()

            if not valor or valor.upper() == "NINGUNO":
                return None

            formatos = [
                "%d/%m/%Y",
                "%Y-%m-%d",
                "%d-%m-%Y"
            ]

            for formato in formatos:

                try:

                    return datetime.strptime(
                        valor,
                        formato
                    ).date()

                except ValueError:
                    continue

        return None
    # =====================================================
    # ESTADOS / CONDICIONES
    # =====================================================

    ESTADOS_CONDICION = {
        "VIGENTE": 1,
        "VENCIDA": 2,
        "VENCIDO": 2,
        "CESADA": 3,
        "RENUNCIA": 4,
        "CANCELADA": 5,
        "LIBRE": 6
    }
    # =====================================================
    # IMPORTAR EXCEL
    # =====================================================

    @staticmethod
    def importar_excel(archivo: UploadFile):

        # =================================================
        # VALIDAR EXTENSIÓN
        # =================================================

        if not archivo.filename.lower().endswith(
            (".xlsx", ".xlsm")
        ):

            raise HTTPException(
                status_code=400,
                detail="El archivo debe ser un Excel .xlsx o .xlsm."
            )

        # =================================================
        # LEER ARCHIVO
        # =================================================

        contenido = archivo.file.read()

        try:

            workbook = load_workbook(
                filename=BytesIO(contenido),
                data_only=True
            )

        except Exception:

            raise HTTPException(
                status_code=400,
                detail="No se pudo leer el archivo Excel."
            )

        # =================================================
        # VALIDAR HOJA
        # =================================================

        if "Empresas" not in workbook.sheetnames:

            raise HTTPException(
                status_code=400,
                detail="El Excel debe contener una hoja llamada 'Empresas'."
            )

        hoja = workbook["Empresas"]

        # =================================================
        # LEER ENCABEZADOS
        # =================================================

        encabezados = {}

        for columna in range(
            1,
            hoja.max_column + 1
        ):

            valor = hoja.cell(
                row=1,
                column=columna
            ).value

            if valor:

                encabezados[
                    str(valor).strip().upper()
                ] = columna

        # =================================================
        # COLUMNAS REQUERIDAS
        # =================================================

        columnas_requeridas = [

            "RUC",

            "DENOMINACION / RAZON SOCIAL",

            "PARTIDA ELEC. SUNARP",

            "FECHA INSCRIPCIÓN SUNARP",

            "DIRECCION DEL DOMICILIO FISCAL",

            "DISTRITO",

            "PROVINCIA",

            "DEPARTAMENTO",

            "PAIS",

            "TELÉFONOS",
            "CELULAR",

            "CORREO ELECTRÓNICO",

            "N° DOCUMENTO DE IDENTIDAD",

            "NOMBRE COMPLETO",

            "CARGO",

            "FECHA INICIO",

            "ESTADO",

            "OBSERVACIONES"

        ]

        faltantes = [

            columna

            for columna in columnas_requeridas

            if columna not in encabezados

        ]

        if faltantes:

            raise HTTPException(

                status_code=400,

                detail={

                    "mensaje":
                        "El Excel no tiene todas las columnas requeridas.",

                    "columnas_faltantes":
                        faltantes

                }

            )

        # =================================================
        # CONTENEDORES
        # =================================================

        empresas = []

        errores = []

        # =================================================
        # RECORRER EXCEL
        # =================================================

        for fila in range(
            2,
            hoja.max_row + 1
        ):

            ruc = None

            razon_social = None

            try:

                # =========================================
                # RUC
                # =========================================

                ruc = EmpresaService._normalizar_ruc(

                    hoja.cell(
                        fila,
                        encabezados["RUC"]
                    ).value

                )

                # =========================================
                # RAZÓN SOCIAL
                # =========================================

                razon_social = EmpresaService._normalizar_excel(

                    hoja.cell(
                        fila,
                        encabezados[
                            "DENOMINACION / RAZON SOCIAL"
                        ]
                    ).value

                )

                # =========================================
                # DETECTAR FILA COMPLETAMENTE VACÍA
                # =========================================

                valores_fila = [

                    hoja.cell(
                        fila,
                        columna
                    ).value

                    for columna in range(
                        1,
                        hoja.max_column + 1
                    )

                ]

                if all(
                    valor is None
                    or str(valor).strip() == ""
                    for valor in valores_fila
                ):

                    continue

                # =========================================
                # DISTRITO
                # =========================================

                distrito = EmpresaService._normalizar_excel(

                    hoja.cell(
                        fila,
                        encabezados["DISTRITO"]
                    ).value

                )

                # =========================================
                # PROVINCIA
                # =========================================

                provincia = EmpresaService._normalizar_excel(

                    hoja.cell(
                        fila,
                        encabezados["PROVINCIA"]
                    ).value

                )

                # =========================================
                # DEPARTAMENTO
                # =========================================

                departamento = EmpresaService._normalizar_excel(

                    hoja.cell(
                        fila,
                        encabezados["DEPARTAMENTO"]
                    ).value

                )

                # =========================================
                # ESTADO
                # =========================================

                estado = hoja.cell(

                    fila,
                    encabezados["ESTADO"]

                ).value

                # =========================================
                # VALIDAR RUC
                # =========================================

                if not ruc:

                    raise ValueError(
                        "El RUC es obligatorio."
                    )

                if len(ruc) != 11:

                    raise ValueError(
                        "El RUC debe tener 11 dígitos."
                    )

                # =========================================
                # VALIDAR RAZÓN SOCIAL
                # =========================================

                if not razon_social:

                    raise ValueError(
                        "La razón social es obligatoria."
                    )

                # =========================================
                # VALIDAR DISTRITO
                # =========================================

                if not distrito:

                    raise ValueError(
                        "El distrito es obligatorio."
                    )

                # =========================================
                # VALIDAR ESTADO
                # =========================================

                if estado is None:

                    raise ValueError(
                        "La condición es obligatoria."
                    )

                try:

                    id_condicion = int(estado)

                except (ValueError, TypeError):

                    raise ValueError(
                        f"La condición '{estado}' no es válida."
                    )

                if id_condicion not in range(1, 7):

                    raise ValueError(
                        f"IdCondicion inválido: {id_condicion}"
                    )

                # =========================================
                # BUSCAR UBICACIÓN
                # =========================================

                ubicacion = (

                    UbicacionRepository
                    .obtener_por_nombres(

                        departamento=departamento,

                        provincia=provincia,

                        distrito=distrito

                    )

                )

                if ubicacion is None:

                    raise ValueError(

                        "No se encontró la ubicación "

                        f"{departamento} / "

                        f"{provincia} / "

                        f"{distrito}"

                    )

                # =========================================
                # CONSTRUIR EMPRESA
                # =========================================

                empresa = {

                    "ruc":
                        ruc,


                    "razon_social":
                        razon_social,


                    "nombre_comercial":
                        None,


                    "partida_sunarp":

                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados[
                                    "PARTIDA ELEC. SUNARP"
                                ]

                            ).value

                        ),


                    "fecha_inscripcion_sunarp":

                        EmpresaService._normalizar_fecha(

                            hoja.cell(

                                fila,

                                encabezados[
                                    "FECHA INSCRIPCIÓN SUNARP"
                                ]

                            ).value

                        ),


                    "telefono":

                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados[
                                    "TELÉFONOS"
                                ]

                            ).value

                        ),


                    "celular":
                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados[
                                    "CELULAR"
                                ]

                            ).value

                        ),


                    "direccion":

                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados[
                                    "DIRECCION DEL DOMICILIO FISCAL"
                                ]

                            ).value

                        ),


                    "id_distrito":
                        ubicacion["id_distrito"],


                    "pais":

                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados["PAIS"]

                            ).value

                        ) or "PERÚ",


                    "correo":

                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados[
                                    "CORREO ELECTRÓNICO"
                                ]

                            ).value

                        ),

                    "representante_legal":

                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados[
                                    "NOMBRE COMPLETO"
                                ]

                            ).value

                        ),


                    "dni_representante":

                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados[
                                    "N° DOCUMENTO DE IDENTIDAD"
                                ]

                            ).value

                        ),


                    "cargo_representante":

                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados["CARGO"]

                            ).value

                        ),


                    "id_condicion":
                        id_condicion,


                    "fecha_inicio_cargo":

                        EmpresaService._normalizar_fecha(

                            hoja.cell(

                                fila,

                                encabezados["FECHA INICIO"]

                            ).value

                        ),


                    "observacion":

                        EmpresaService._normalizar_excel(

                            hoja.cell(

                                fila,

                                encabezados[
                                    "OBSERVACIONES"
                                ]

                            ).value

                        )

                }

                # =========================================
                # GUARDAR METADATA PARA EL RESULTADO
                # =========================================

                empresa["_fila_excel"] = fila

                empresas.append(empresa)

            except Exception as error:

                errores.append({

                    "fila":
                        fila,

                    "ruc":
                        ruc,

                    "razon_social":
                        razon_social,

                    "tipo":
                        "error",

                    "mensaje":
                        str(error)

                })

        # =================================================
        # INSERTAR FILAS VÁLIDAS
        # =================================================

        resultados_insercion = []

        if empresas:

            resultados_insercion = (

                EmpresaRepository.crear_masivo(
                    empresas
                )

            )

        # =================================================
        # NORMALIZAR RESULTADO DEL REPOSITORY
        # =================================================
        #
        # El repository actualmente puede devolver:
        #
        # 1. Una lista de resultados por fila
        #
        # 2. Un entero con cantidad insertada
        #
        # Soportamos ambos casos para no romper
        # el comportamiento que ya funciona.
        # =================================================

        insertados = 0

        duplicados = 0

        if isinstance(
            resultados_insercion,
            list
        ):

            for resultado in resultados_insercion:

                if not isinstance(
                    resultado,
                    dict
                ):
                    continue

                fila = resultado.get(
                    "fila"
                )

                ruc_resultado = resultado.get(
                    "ruc"
                )

                id_empresa = resultado.get(
                    "id_empresa"
                )

                fue_insertado = resultado.get(
                    "insertado",
                    False
                )

                error = resultado.get(
                    "error"
                )

                if fue_insertado:

                    insertados += 1

                    continue

                # =========================================
                # BUSCAR DATOS DE LA EMPRESA
                # =========================================

                empresa_original = None

                for empresa in empresas:

                    if (
                        empresa.get("ruc")
                        == ruc_resultado
                    ):

                        empresa_original = empresa

                        break

                razon_social_resultado = (

                    empresa_original.get(
                        "razon_social"
                    )

                    if empresa_original

                    else None

                )

                mensaje = (

                    str(error)

                    if error

                    else
                    "No se pudo insertar el registro."

                )

                mensaje_normalizado = (
                    mensaje.lower()
                )

                # =========================================
                # DETERMINAR DUPLICADO
                # =========================================

                es_duplicado = (

                    "duplicate"
                    in mensaje_normalizado

                    or "duplicado"
                    in mensaje_normalizado

                    or "unique"
                    in mensaje_normalizado

                    or "ya existe"
                    in mensaje_normalizado

                    or "ya está registrado"
                    in mensaje_normalizado

                    or "uq_"
                    in mensaje_normalizado

                )

                if es_duplicado:

                    duplicados += 1

                errores.append({

                    "fila":
                        fila
                        if fila is not None
                        else (
                            empresa_original.get(
                                "_fila_excel"
                            )
                            if empresa_original
                            else None
                        ),

                    "ruc":
                        ruc_resultado,

                    "razon_social":
                        razon_social_resultado,

                    "tipo":
                        "duplicado"
                        if es_duplicado
                        else "error",

                    "mensaje":
                        mensaje

                })

        elif isinstance(
            resultados_insercion,
            int
        ):

            insertados = resultados_insercion

        # =================================================
        # TOTAL DE ERRORES
        # =================================================

        cantidad_errores = len(
            [
                error
                for error in errores
                if error.get("tipo") != "duplicado"
            ]
        )

        # =================================================
        # TOTAL DE FILAS REALES
        # =================================================

        total_filas = 0

        for fila in range(
            2,
            hoja.max_row + 1
        ):

            valores = [

                hoja.cell(
                    fila,
                    columna
                ).value

                for columna in range(
                    1,
                    hoja.max_column + 1
                )

            ]

            if any(

                valor is not None

                and str(valor).strip() != ""

                for valor in valores

            ):

                total_filas += 1

        # =================================================
        # PROCESADOS
        # =================================================

        procesados = len(
            empresas
        )

        # =================================================
        # RESPUESTA FINAL
        # =================================================

        return {

            "total":
                total_filas,

            "procesados":
                procesados,

            "insertados":
                insertados,

            "duplicados":
                duplicados,

            "errores":
                cantidad_errores,

            "detalle":
                errores

        }
