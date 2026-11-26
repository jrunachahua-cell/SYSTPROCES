"""
=========================================================
Service de Reportes

Responsabilidad:
- Validar filtros.
- Aplicar permisos según usuario autenticado.
- Coordinar Repository y API.
=========================================================
"""
from datetime import date, datetime
from io import BytesIO
from html import escape
from fastapi import HTTPException, status
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A3, A4, landscape
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer,
)

from app.repositories.Principal.reporte_repository import (
    ReporteRepository
)


class ReporteService:
    # =====================================================
    # REPORTE BAJA DE NÓMINA
    # =====================================================

    @staticmethod
    def reporte_baja_nomina(filtros, usuario_actual):

        # -------------------------------------------------
        # VALIDAR FECHAS
        # -------------------------------------------------

        if (
            filtros.fecha_desde is not None
            and filtros.fecha_hasta is not None
            and filtros.fecha_desde > filtros.fecha_hasta
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "La fecha desde no puede ser "
                    "mayor que la fecha hasta."
                )
            )

        # -------------------------------------------------
        # VALIDAR ESTADO
        # -------------------------------------------------

        estados_permitidos = {
            "ejecutado": "Ejecutado",
            "no ejecutado": "No ejecutado",
        }

        estado = None

        if filtros.estado is not None:
            estado_recibido = filtros.estado.strip().casefold()

            if estado_recibido not in estados_permitidos:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "Estado no válido. "
                        "Utiliza Ejecutado o No ejecutado."
                    )
                )

            estado = estados_permitidos[estado_recibido]

        # -------------------------------------------------
        # VALIDAR EMPRESA
        # -------------------------------------------------

        if (
            filtros.id_empresa is not None
            and filtros.id_empresa <= 0
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El identificador de empresa no es válido."
            )

        # -------------------------------------------------
        # RESTRICCIÓN POR ROL
        # -------------------------------------------------

        rol = str(usuario_actual.get("rol", "")).strip().upper()

        if rol == "ADMINISTRADOR":
            # El administrador puede filtrar por cualquier
            # usuario o dejar el filtro vacío.
            id_usuario = filtros.id_usuario
        else:
            # Los demás roles solo consultan sus registros.
            id_usuario = usuario_actual["id"]

        # -------------------------------------------------
        # CONSULTAR REPOSITORY
        # -------------------------------------------------

        return ReporteRepository.reporte_baja_nomina(
            fecha_desde=filtros.fecha_desde,
            fecha_hasta=filtros.fecha_hasta,
            estado=estado,
            id_empresa=filtros.id_empresa,
            id_usuario=id_usuario,
        )
    # =====================================================
    # REPORTE TARJETAS TUC
    # =====================================================

    @staticmethod
    def reporte_tarjeta_tuc(filtros):

        if filtros.anio is not None:
            if not 1900 <= filtros.anio <= date.today().year + 1:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="El año del reporte no es válido."
                )

        if (
            filtros.id_condicion_tarjeta is not None
            and filtros.id_condicion_tarjeta <= 0
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La condición de tarjeta no es válida."
            )

        return ReporteRepository.reporte_tarjeta_tuc(
            anio=filtros.anio,
            id_condicion_tarjeta=filtros.id_condicion_tarjeta
        )

    # =====================================================
    # EXPORTAR TARJETAS TUC A EXCEL
    # =====================================================

    @staticmethod
    def exportar_tarjeta_tuc_excel(registros):

        wb = Workbook()
        ws = wb.active
        ws.title = "Reporte Tarjetas TUC"

        columnas = [
            ("Serie", "serie"),
            ("Placa", "placa"),
            ("Fecha", "fecha"),
            ("RUC", "empresa_ruc"),
            ("Razón social", "empresa_razon_social"),
            ("Tipo de servicio", "tipo_servicio"),
            ("Condición de tarjeta", "condicion_tarjeta"),
            ("Error de impresión", "error_impresion"),
        ]

        ws.append([titulo for titulo, _ in columnas])

        for registro in registros:
            ws.append([
                registro.get(campo)
                for _, campo in columnas
            ])

        # Encabezados
        for celda in ws[1]:
            celda.font = Font(bold=True, color="FFFFFF")
            celda.fill = PatternFill(
                fill_type="solid",
                fgColor="1F4E78"
            )
            celda.alignment = Alignment(
                horizontal="center",
                vertical="center",
                wrap_text=True
            )

        # Formato de fechas
        for fila in ws.iter_rows(min_row=2):
            fila[2].number_format = "dd/mm/yyyy"

        # Ancho de columnas
        anchos = [15, 12, 14, 16, 35, 22, 25, 30]

        for indice, ancho in enumerate(anchos, start=1):
            ws.column_dimensions[
                get_column_letter(indice)
            ].width = ancho

        ws.freeze_panes = "A2"
        ws.auto_filter.ref = ws.dimensions
        ws.sheet_view.showGridLines = False

        archivo = BytesIO()
        wb.save(archivo)
        archivo.seek(0)

        return archivo

    # =====================================================
    # EXPORTAR TARJETAS TUC A PDF
    # =====================================================

    @staticmethod
    def exportar_tarjeta_tuc_pdf(registros):

        archivo = BytesIO()

        documento = SimpleDocTemplate(
            archivo,
            pagesize=landscape(A4),
            rightMargin=10 * mm,
            leftMargin=10 * mm,
            topMargin=12 * mm,
            bottomMargin=12 * mm,
            title="Reporte de Tarjetas TUC",
        )

        estilos = getSampleStyleSheet()

        titulo = ParagraphStyle(
            "TituloReporte",
            parent=estilos["Title"],
            alignment=TA_CENTER,
            fontSize=14,
            leading=18,
            spaceAfter=8,
        )

        celda = ParagraphStyle(
            "CeldaReporte",
            parent=estilos["BodyText"],
            fontSize=6.5,
            leading=8,
            wordWrap="CJK",
        )

        encabezado = ParagraphStyle(
            "EncabezadoReporte",
            parent=celda,
            textColor=colors.white,
            fontName="Helvetica-Bold",
        )

        columnas = [
            ("Serie", "serie"),
            ("Placa", "placa"),
            ("Fecha", "fecha"),
            ("RUC", "empresa_ruc"),
            ("Razón social", "empresa_razon_social"),
            ("Servicio", "tipo_servicio"),
            ("Condición", "condicion_tarjeta"),
            ("Error de impresión", "error_impresion"),
        ]

        datos = [[
            Paragraph(escape(titulo_columna), encabezado)
            for titulo_columna, _ in columnas
        ]]

        for registro in registros:
            fila = []

            for _, campo in columnas:
                valor = registro.get(campo)

                if campo == "fecha" and valor is not None:
                    valor = valor.strftime("%d/%m/%Y")

                fila.append(
                    Paragraph(
                        escape(str(valor if valor is not None else "-")),
                        celda
                    )
                )

            datos.append(fila)

        anchos = [
            19 * mm,
            16 * mm,
            19 * mm,
            22 * mm,
            48 * mm,
            27 * mm,
            31 * mm,
            37 * mm,
        ]

        tabla = Table(
            datos,
            colWidths=anchos,
            repeatRows=1,
            hAlign="LEFT",
        )

        tabla.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1F4E78")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.35, colors.grey),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 3),
            ("RIGHTPADDING", (0, 0), (-1, -1), 3),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]))

        elementos = [
            Paragraph("REPORTE DE TARJETAS TUC", titulo),
            Paragraph(
                f"Total de registros: {len(registros)}",
                estilos["Normal"]
            ),
            Spacer(1, 5 * mm),
            tabla,
        ]

        documento.build(elementos)

        archivo.seek(0)
        return archivo
    # =====================================================
    # EXPORTAR BAJA DE NÓMINA A EXCEL
    # =====================================================

    @staticmethod
    def exportar_baja_nomina_excel(registros):

        wb = Workbook()
        ws = wb.active
        ws.title = "Baja de Nómina"

        columnas = [
            ("Fecha de creación", "fecha_creacion"),
            ("Estado", "estado"),
            ("N° de recepción", "numero_recepcion"),
            ("Expediente", "expediente"),
            ("Nombres", "nombres"),
            ("DNI", "dni"),
            ("Correo destinatario", "correo_destinatario"),
            ("Proveído", "proveido"),
            ("Fecha de proveído", "fecha_proveido"),
            ("RUC", "empresa_ruc"),
            ("Razón social", "empresa_razon_social"),
            ("Nombre comercial", "empresa_nombre_comercial"),
            ("Usuario", "usuario"),
        ]

        # -------------------------------------------------
        # ENCABEZADOS
        # -------------------------------------------------

        for columna, (titulo, _) in enumerate(columnas, start=1):
            celda = ws.cell(row=1, column=columna, value=titulo)

            celda.font = Font(
                bold=True,
                color="FFFFFF"
            )

            celda.fill = PatternFill(
                fill_type="solid",
                fgColor="1F4E78"
            )

            celda.alignment = Alignment(
                horizontal="center",
                vertical="center",
                wrap_text=True
            )

        # -------------------------------------------------
        # DATOS
        # -------------------------------------------------

        for numero_fila, registro in enumerate(registros, start=2):

            for numero_columna, (_, campo) in enumerate(
                columnas,
                start=1
            ):
                valor = registro.get(campo)

                if isinstance(valor, datetime):
                    valor = valor.replace(tzinfo=None)

                ws.cell(
                    row=numero_fila,
                    column=numero_columna,
                    value=valor
                )

        # -------------------------------------------------
        # PRESENTACIÓN
        # -------------------------------------------------

        ws.freeze_panes = "A2"
        ws.auto_filter.ref = ws.dimensions
        ws.row_dimensions[1].height = 32

        anchos = [
            21, 18, 18, 20, 30, 14, 32,
            25, 18, 16, 35, 30, 20
        ]

        for indice, ancho in enumerate(anchos, start=1):
            ws.column_dimensions[
                get_column_letter(indice)
            ].width = ancho

        for fila in ws.iter_rows(min_row=2):
            for celda in fila:
                celda.alignment = Alignment(
                    vertical="top",
                    wrap_text=True
                )

        # -------------------------------------------------
        # ARCHIVO EN MEMORIA
        # -------------------------------------------------

        archivo = BytesIO()
        wb.save(archivo)
        archivo.seek(0)

        return archivo

    # =====================================================
    # EXPORTAR BAJA DE NÓMINA A PDF
    # =====================================================

    @staticmethod
    def exportar_baja_nomina_pdf(registros):

        archivo = BytesIO()

        documento = SimpleDocTemplate(
            archivo,
            pagesize=landscape(A3),
            rightMargin=10 * mm,
            leftMargin=10 * mm,
            topMargin=12 * mm,
            bottomMargin=12 * mm,
            title="Reporte de Baja de Nómina",
        )

        estilos = getSampleStyleSheet()

        estilo_titulo = ParagraphStyle(
            "TituloBajaNomina",
            parent=estilos["Title"],
            fontName="Helvetica-Bold",
            fontSize=15,
            leading=18,
            alignment=TA_CENTER,
            spaceAfter=8,
        )

        estilo_celda = ParagraphStyle(
            "CeldaBajaNomina",
            parent=estilos["Normal"],
            fontName="Helvetica",
            fontSize=6.5,
            leading=8,
            spaceAfter=0,
        )

        estilo_encabezado = ParagraphStyle(
            "EncabezadoBajaNomina",
            parent=estilo_celda,
            fontName="Helvetica-Bold",
            textColor=colors.white,
            alignment=TA_CENTER,
        )

        elementos = [
            Paragraph(
                "REPORTE DE BAJA DE NÓMINA",
                estilo_titulo
            ),
            Spacer(1, 4 * mm),
        ]

        columnas = [
            ("Fecha creación", "fecha_creacion"),
            ("Estado", "estado"),
            ("Recepción", "numero_recepcion"),
            ("Expediente", "expediente"),
            ("Nombres", "nombres"),
            ("DNI", "dni"),
            ("Correo destinatario", "correo_destinatario"),
            ("Proveído", "proveido"),
            ("Fecha proveído", "fecha_proveido"),
            ("RUC", "empresa_ruc"),
            ("Empresa", "empresa_razon_social"),
            ("Usuario", "usuario"),
        ]

        # -------------------------------------------------
        # ENCABEZADOS
        # -------------------------------------------------

        tabla_datos = [[
            Paragraph(titulo, estilo_encabezado)
            for titulo, _ in columnas
        ]]

        # -------------------------------------------------
        # FILAS
        # -------------------------------------------------

        for registro in registros:
            fila = []

            for _, campo in columnas:
                valor = registro.get(campo)

                if isinstance(valor, datetime):
                    valor = valor.strftime("%d/%m/%Y %H:%M")
                elif isinstance(valor, date):
                    valor = valor.strftime("%d/%m/%Y")
                elif valor is None or str(valor).strip() == "":
                    valor = "—"
                else:
                    valor = str(valor)

                fila.append(
                    Paragraph(
                        escape(valor),
                        estilo_celda
                    )
                )

            tabla_datos.append(fila)

        # -------------------------------------------------
        # TABLA
        # -------------------------------------------------

        anchos = [
            23 * mm, 20 * mm, 22 * mm, 25 * mm,
            34 * mm, 17 * mm, 42 * mm, 28 * mm,
            23 * mm, 22 * mm, 43 * mm, 22 * mm,
        ]

        tabla = Table(
            tabla_datos,
            colWidths=anchos,
            repeatRows=1,
            hAlign="LEFT",
        )

        tabla.setStyle(TableStyle([
            (
                "BACKGROUND",
                (0, 0),
                (-1, 0),
                colors.HexColor("#1F4E78")
            ),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#CBD5E1")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 3),
            ("RIGHTPADDING", (0, 0), (-1, -1), 3),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            (
                "ROWBACKGROUNDS",
                (0, 1),
                (-1, -1),
                [colors.white, colors.HexColor("#F1F5F9")]
            ),
        ]))

        elementos.append(tabla)

        documento.build(elementos)

        archivo.seek(0)

        return archivo
