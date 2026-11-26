from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.Secundario.rol_routes import router as rol_router
from app.routes.Principal.usuario_routes import router as usuario_router
from app.routes.auth_routes import router as auth_router
from app.config.settings import settings
from app.routes.Principal.empresa_routes import router as empresa_router
from app.routes.Secundario.tipo_servicio_routes import (
    router as tipo_servicio_router)
from app.routes.Secundario.condicion_routes import (router as condicion_router)
from app.routes.Principal.codigo_empresa_routes import router as codigo_empresa_router
from app.routes.Principal.tarjeta_tuc_routes import (
    router as tarjeta_tuc_router)
from app.routes.Secundario.ruta_turistica_routes import (
    router as ruta_turistica_router)
from app.routes.Principal.baja_nomina_routes import (
    router as baja_nomina_router)
from app.routes.Secundario.ubicacion_routes import router as ubicacion_router
from app.routes.Principal.reporte_routes import router as reporte_router
from app.routes.Principal.padron_turistico_routes import (
    router as padron_turistico_router)
from app.routes.Principal.padron_privado_router import (
    router as padron_privado_router)
from app.routes.Secundario.condicion_tarjeta_routes import (
    router as condicion_tarjeta_router)
from app.routes.Secundario.tipo_error_impresion_routes import (
    router as tipo_error_impresion_router)
from app.routes.Principal.vehiculo_routes import router as vehiculo_router
from app.routes.Principal.dashboard_routes import router as dashboard_router
from app.routes.Secundario.tipo_documento_autorizacion_router import (
    router as tipo_documento_autorizacion_router)
from app.routes.Secundario.tipo_propiedad_router import (
    router as tipo_propiedad_router)
from app.routes.Principal.padron_autocolectivo_router import (
    router as padron_autocolectivo_router
)
from app.routes.Secundario.permiso_routes import (
    router as permiso_router
)
from app.routes.Secundario.asistente_router import (
    router as asistente_router
)
from app.routes.Principal.padron_trabajadores_router import (
    router as padron_trabajadores_router)
from app.routes.Principal.padron_regular_router import (
    router as padron_regular_router)
from app.routes.Principal.consulta_ApisPeru_router import (
    router as consulta_documento_router,
)
from app.routes.asistente_router import router as asistente_router
app = FastAPI(
    title="SystProces API",
    description="API del Sistema Documental ATFSTT",
    version="1.0.0"
)

# =====================================================
# CORS
# =====================================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================
# Rutas PRINCIPALES
# =====================================================
app.include_router(auth_router)
app.include_router(asistente_router)
app.include_router(consulta_documento_router)
app.include_router(usuario_router)
app.include_router(empresa_router)
app.include_router(codigo_empresa_router)
app.include_router(tarjeta_tuc_router)
app.include_router(baja_nomina_router)
app.include_router(padron_turistico_router)
app.include_router(padron_privado_router)
app.include_router(padron_autocolectivo_router)
app.include_router(padron_regular_router)
app.include_router(padron_trabajadores_router)
app.include_router(vehiculo_router)
app.include_router(dashboard_router)
app.include_router(reporte_router)
# =====================================================
# Rutas SECUNDARIO
# =====================================================
app.include_router(ubicacion_router)
app.include_router(rol_router)
app.include_router(tipo_servicio_router)
app.include_router(condicion_router)
app.include_router(ruta_turistica_router)
app.include_router(
    condicion_tarjeta_router
)
app.include_router(
    tipo_error_impresion_router
)
app.include_router(tipo_documento_autorizacion_router)
app.include_router(tipo_propiedad_router)
app.include_router(permiso_router)
