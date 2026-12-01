/* ============================================================================
   1. BASE DATOS EJECUTABLES
   ============================================================================ */
USE master;
GO

SET NOCOUNT ON;
GO

/* ============================================================================
   1. ELIMINAR BASE DE DATOS EXISTENTE
   ============================================================================ */

IF DB_ID(N'SystProces') IS NOT NULL
BEGIN
    ALTER DATABASE SystProces
        SET SINGLE_USER
        WITH ROLLBACK IMMEDIATE;

    DROP DATABASE SystProces;
END;
GO


/* ============================================================================
   2. CREAR BASE DE DATOS
   ============================================================================ */

CREATE DATABASE SystProces;
GO
ALTER DATABASE SystProces
SET RECOVERY FULL;
GO

ALTER DATABASE SystProces SET ANSI_NULL_DEFAULT OFF;
ALTER DATABASE SystProces SET ANSI_NULLS ON;
ALTER DATABASE SystProces SET ANSI_PADDING ON;
ALTER DATABASE SystProces SET ANSI_WARNINGS ON;
ALTER DATABASE SystProces SET ARITHABORT ON;
ALTER DATABASE SystProces SET AUTO_CLOSE OFF;
ALTER DATABASE SystProces SET AUTO_SHRINK OFF;
ALTER DATABASE SystProces SET AUTO_UPDATE_STATISTICS ON;
ALTER DATABASE SystProces SET QUOTED_IDENTIFIER ON;
ALTER DATABASE SystProces SET READ_COMMITTED_SNAPSHOT ON;
GO

USE SystProces;
GO


/* ============================================================================
   3. CATÁLOGOS BASE
   ============================================================================ */
   CREATE TABLE dbo.Rol
(
    IdRol INT IDENTITY(1,1) NOT NULL,

    NombreRol VARCHAR(100) NOT NULL,

    Descripcion VARCHAR(250) NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_Rol_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_Rol_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_Rol
        PRIMARY KEY (IdRol),

    CONSTRAINT UQ_Rol_Nombre
        UNIQUE (NombreRol),

    CONSTRAINT CK_Rol_Estado
        CHECK (Estado IN (0,1))
);
GO

CREATE TABLE dbo.TipoServicio
(
    IdTipoServicio INT NOT NULL,

    NombreTipoServicio VARCHAR(100) NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_TipoServicio_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_TipoServicio_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_TipoServicio
        PRIMARY KEY (IdTipoServicio),

    CONSTRAINT UQ_TipoServicio_Nombre
        UNIQUE (NombreTipoServicio),

    CONSTRAINT CK_TipoServicio_Estado
        CHECK (Estado IN (0,1)),

    CONSTRAINT CK_TipoServicio_Nombre
        CHECK
        (
            LEN(LTRIM(RTRIM(NombreTipoServicio))) > 0
        )
);
GO


CREATE TABLE dbo.Condicion
(
    IdCondicion INT NOT NULL,

    NombreCondicion VARCHAR(100) NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_Condicion_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_Condicion_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_Condicion
        PRIMARY KEY (IdCondicion),

    CONSTRAINT UQ_Condicion_Nombre
        UNIQUE (NombreCondicion),

    CONSTRAINT CK_Condicion_Estado
        CHECK (Estado IN (0,1)),

    CONSTRAINT CK_Condicion_Nombre
        CHECK
        (
            LEN(LTRIM(RTRIM(NombreCondicion))) > 0
        )
);
GO


CREATE TABLE dbo.CondicionTarjeta
(
    IdCondicionTarjeta INT NOT NULL,

    NombreCondicionTarjeta VARCHAR(100) NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_CondicionTarjeta_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_CondicionTarjeta_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_CondicionTarjeta
        PRIMARY KEY (IdCondicionTarjeta),

    CONSTRAINT UQ_CondicionTarjeta_Nombre
        UNIQUE (NombreCondicionTarjeta),

    CONSTRAINT CK_CondicionTarjeta_Estado
        CHECK (Estado IN (0,1)),

    CONSTRAINT CK_CondicionTarjeta_Nombre
        CHECK
        (
            LEN(LTRIM(RTRIM(NombreCondicionTarjeta))) > 0
        )
);
GO


CREATE TABLE dbo.TipoErrorImpresion
(
    IdTipoErrorImpresion INT NOT NULL,

    NombreErrorImpresion VARCHAR(150) NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_TipoErrorImpresion_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_TipoErrorImpresion_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_TipoErrorImpresion
        PRIMARY KEY (IdTipoErrorImpresion),

    CONSTRAINT UQ_TipoErrorImpresion_Nombre
        UNIQUE (NombreErrorImpresion),

    CONSTRAINT CK_TipoErrorImpresion_Estado
        CHECK (Estado IN (0,1)),

    CONSTRAINT CK_TipoErrorImpresion_Nombre
        CHECK
        (
            LEN(LTRIM(RTRIM(NombreErrorImpresion))) > 0
        )
);
GO


/* ============================================================================
   4. UBICACIÓN GEOGRÁFICA GENERAL

   Departamento
        |
        +--- Provincia
                 |
                 +--- Distrito
   ============================================================================ */

CREATE TABLE dbo.Departamento
(
    IdDepartamento INT IDENTITY(1,1) NOT NULL,

    NombreDepartamento VARCHAR(150) NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_Departamento_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_Departamento_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_Departamento
        PRIMARY KEY (IdDepartamento),

    CONSTRAINT UQ_Departamento_Nombre
        UNIQUE (NombreDepartamento),

    CONSTRAINT CK_Departamento_Nombre
        CHECK
        (
            LEN(LTRIM(RTRIM(NombreDepartamento))) > 0
        ),

    CONSTRAINT CK_Departamento_Estado
        CHECK (Estado IN (0,1))
);
GO


CREATE TABLE dbo.Provincia
(
    IdProvincia INT IDENTITY(1,1) NOT NULL,

    IdDepartamento INT NOT NULL,

    NombreProvincia VARCHAR(150) NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_Provincia_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_Provincia_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_Provincia
        PRIMARY KEY (IdProvincia),

    CONSTRAINT FK_Provincia_Departamento
        FOREIGN KEY (IdDepartamento)
        REFERENCES dbo.Departamento(IdDepartamento),

    CONSTRAINT UQ_Provincia_Departamento_Nombre
        UNIQUE
        (
            IdDepartamento,
            NombreProvincia
        ),

    CONSTRAINT CK_Provincia_Nombre
        CHECK
        (
            LEN(LTRIM(RTRIM(NombreProvincia))) > 0
        ),

    CONSTRAINT CK_Provincia_Estado
        CHECK (Estado IN (0,1))
);
GO


CREATE TABLE dbo.Distrito
(
    IdDistrito INT IDENTITY(1,1) NOT NULL,

    IdProvincia INT NOT NULL,

    NombreDistrito VARCHAR(150) NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_Distrito_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_Distrito_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_Distrito
        PRIMARY KEY (IdDistrito),

    CONSTRAINT FK_Distrito_Provincia
        FOREIGN KEY (IdProvincia)
        REFERENCES dbo.Provincia(IdProvincia),

    CONSTRAINT UQ_Distrito_Provincia_Nombre
        UNIQUE
        (
            IdProvincia,
            NombreDistrito
        ),

    CONSTRAINT CK_Distrito_Nombre
        CHECK
        (
            LEN(LTRIM(RTRIM(NombreDistrito))) > 0
        ),

    CONSTRAINT CK_Distrito_Estado
        CHECK (Estado IN (0,1))
);
GO

/* ============================================================================
   CATÁLOGO DE RUTAS TURÍSTICAS
   Se conserva separado de RutaPadron: representa las rutas turísticas
   disponibles y las provincias que comprende cada una.
   ============================================================================ */

CREATE TABLE dbo.RutaTuristica
(
    IdRutaTuristica INT IDENTITY(1,1) NOT NULL,
    NombreRuta VARCHAR(150) NOT NULL,
    Estado BIT NOT NULL CONSTRAINT DF_RutaTuristica_Estado DEFAULT (1),
    FechaRegistro DATETIME2 NOT NULL CONSTRAINT DF_RutaTuristica_FechaRegistro DEFAULT (SYSDATETIME()),
    FechaActualizacion DATETIME2 NULL,
    CONSTRAINT PK_RutaTuristica PRIMARY KEY (IdRutaTuristica),
    CONSTRAINT UQ_RutaTuristica_Nombre UNIQUE (NombreRuta),
    CONSTRAINT CK_RutaTuristica_Nombre CHECK (LEN(LTRIM(RTRIM(NombreRuta))) > 0),
    CONSTRAINT CK_RutaTuristica_Estado CHECK (Estado IN (0,1))
);
GO

CREATE TABLE dbo.RutaTuristicaProvincia
(
    IdRutaTuristicaProvincia INT IDENTITY(1,1) NOT NULL,
    IdRutaTuristica INT NOT NULL,
    IdProvincia INT NOT NULL,
    Estado BIT NOT NULL CONSTRAINT DF_RutaTuristicaProvincia_Estado DEFAULT (1),
    FechaRegistro DATETIME2 NOT NULL CONSTRAINT DF_RutaTuristicaProvincia_FechaRegistro DEFAULT (SYSDATETIME()),
    CONSTRAINT PK_RutaTuristicaProvincia PRIMARY KEY (IdRutaTuristicaProvincia),
    CONSTRAINT FK_RutaTuristicaProvincia_Ruta FOREIGN KEY (IdRutaTuristica)
        REFERENCES dbo.RutaTuristica(IdRutaTuristica),
    CONSTRAINT FK_RutaTuristicaProvincia_Provincia FOREIGN KEY (IdProvincia)
        REFERENCES dbo.Provincia(IdProvincia),
    CONSTRAINT UQ_RutaTuristicaProvincia UNIQUE (IdRutaTuristica, IdProvincia),
    CONSTRAINT CK_RutaTuristicaProvincia_Estado CHECK (Estado IN (0,1))
);
GO

CREATE INDEX IX_RutaTuristicaProvincia_Provincia
ON dbo.RutaTuristicaProvincia(IdProvincia);
GO


/* ============================================================================
   5. EMPRESA
   ============================================================================ */

CREATE TABLE dbo.Empresa
(
    IdEmpresa INT IDENTITY(1,1) NOT NULL,

    RUC CHAR(11) NOT NULL,

    RazonSocial VARCHAR(250) NOT NULL,

    NombreComercial VARCHAR(250) NULL,

    PartidaSUNARP VARCHAR(9) NULL,

    FechaInscripcionSUNARP DATE NULL,

    Telefono VARCHAR(10) NOT NULL,

    Celular VARCHAR(30) NULL,

    Direccion VARCHAR(300) NOT NULL,

    IdDistrito INT NOT NULL,

    Pais VARCHAR(50) NOT NULL
        CONSTRAINT DF_Empresa_Pais
        DEFAULT ('PERÚ'),

    Correo VARCHAR(150) NULL,

    RepresentanteLegal VARCHAR(250) NOT NULL,

    DNIRepresentante VARCHAR(9) NOT NULL,

    CargoRepresentante VARCHAR(150) NOT NULL,

    IdCondicion INT NOT NULL,
    FechaInicioCargo DATE NULL,

    Observacion VARCHAR(MAX) NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_Empresa_Estado
        DEFAULT (0),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_Empresa_FechaRegistro
        DEFAULT (GETDATE()),

    FechaActualizacion DATETIME2 NULL,

    CONSTRAINT PK_Empresa
        PRIMARY KEY (IdEmpresa),

    CONSTRAINT UQ_Empresa_RUC
        UNIQUE (RUC),

    CONSTRAINT FK_Empresa_Distrito
        FOREIGN KEY (IdDistrito)
        REFERENCES dbo.Distrito(IdDistrito),

    CONSTRAINT FK_Empresa_Condicion
        FOREIGN KEY (IdCondicion)
        REFERENCES dbo.Condicion(IdCondicion),

    CONSTRAINT CK_Empresa_Estado
        CHECK (Estado IN (0,1)),

    CONSTRAINT CK_Empresa_RUC
        CHECK
        (
            RUC NOT LIKE '%[^0-9]%'
            AND LEN(RUC) = 11
        ),
    CONSTRAINT CK_Empresa_DNI
    CHECK
    (
        DNIRepresentante NOT LIKE '%[^0-9]%'
        AND DATALENGTH(DNIRepresentante) IN (8, 9)
    ),
    CONSTRAINT CK_Empresa_RazonSocial
        CHECK
        (
            LEN(LTRIM(RTRIM(RazonSocial))) > 0
        ),

    CONSTRAINT CK_Empresa_Pais
        CHECK
        (
            LEN(LTRIM(RTRIM(Pais))) > 0
        ),
    CONSTRAINT CK_Empresa_Telefono
    CHECK
    (
        Telefono NOT LIKE '%[^0-9-]%'
        AND Telefono LIKE '%[0-9]%'
    ),
    CONSTRAINT CK_Empresa_Celular
    CHECK
    (
        Celular IS NULL
        OR
        (
            Celular NOT LIKE '%[^0-9,-]%'
            AND Celular LIKE '%[0-9]%'
            AND Celular NOT LIKE ',%'
            AND Celular NOT LIKE '%,'
            AND Celular NOT LIKE '%,,%'
            AND LEN(Celular) - LEN(REPLACE(Celular, ',', '')) <= 2
        )
    ),
    CONSTRAINT CK_Empresa_Correo
        CHECK
        (
            Correo IS NULL
            OR Correo LIKE '%_@_%._%'
        )
);
GO
/* ============================================================================
   6. SEGURIDAD Y USUARIOS
   ============================================================================ */
CREATE TABLE dbo.Usuario
(
    IdUsuario INT IDENTITY(1,1) NOT NULL,

    Usuario VARCHAR(50) NOT NULL,

    PasswordHash VARCHAR(255) NOT NULL,

    Nombres VARCHAR(150) NOT NULL,

    Apellidos VARCHAR(150) NOT NULL,

    DNI CHAR(8) NULL,

    Correo VARCHAR(150) NULL,

    IdRol INT NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_Usuario_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_Usuario_FechaRegistro
        DEFAULT (GETDATE()),

    UltimoAcceso DATETIME2 NULL,

    FechaActualizacion DATETIME2 NULL,

    Eliminado BIT NOT NULL
        CONSTRAINT DF_Usuario_Eliminado
        DEFAULT (0),

    CONSTRAINT PK_Usuario
        PRIMARY KEY (IdUsuario),

    CONSTRAINT UQ_Usuario_Usuario
        UNIQUE (Usuario),

    CONSTRAINT FK_Usuario_Rol
        FOREIGN KEY (IdRol)
        REFERENCES dbo.Rol(IdRol),

    CONSTRAINT CK_Usuario_Estado
        CHECK (Estado IN (0,1)),

    CONSTRAINT CK_Usuario_DNI
        CHECK
        (
            DNI IS NULL
            OR
            (
                LEN(DNI) = 8
                AND DNI NOT LIKE '%[^0-9]%'
            )
        )
);
GO

CREATE UNIQUE INDEX UX_Usuario_DNI
    ON dbo.Usuario(DNI)
    WHERE DNI IS NOT NULL;
GO


CREATE TABLE dbo.PermisoModulo
(
    IdPermiso INT IDENTITY(1,1) NOT NULL,

    IdRol INT NOT NULL,

    Modulo VARCHAR(100) NOT NULL,

    PuedeVer BIT NOT NULL
        CONSTRAINT DF_PermisoModulo_PuedeVer
        DEFAULT (0),

    PuedeCrear BIT NOT NULL
        CONSTRAINT DF_PermisoModulo_PuedeCrear
        DEFAULT (0),

    PuedeEditar BIT NOT NULL
        CONSTRAINT DF_PermisoModulo_PuedeEditar
        DEFAULT (0),

    PuedeEliminar BIT NOT NULL
        CONSTRAINT DF_PermisoModulo_PuedeEliminar
        DEFAULT (0),

    PuedeImprimir BIT NOT NULL
        CONSTRAINT DF_PermisoModulo_PuedeImprimir
        DEFAULT (0),

    CONSTRAINT PK_PermisoModulo
        PRIMARY KEY (IdPermiso),

    CONSTRAINT FK_PermisoModulo_Rol
        FOREIGN KEY (IdRol)
        REFERENCES dbo.Rol(IdRol),

    CONSTRAINT UQ_PermisoModulo
        UNIQUE (IdRol, Modulo)
);
GO
/* ============================================================================
   7. CÓDIGOS DE EMPRESA
   ============================================================================ */

CREATE TABLE dbo.CodigoEmpresa
(
    IdCodigoEmpresa INT IDENTITY(1,1) NOT NULL,

    IdEmpresa INT NOT NULL,

    NuevoCodigo VARCHAR(10) NOT NULL,

    CodigoAnterior VARCHAR(10) NULL,

    Observacion VARCHAR(200) NULL,

    IdTipoServicio INT NOT NULL,

    IdCondicion INT NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_CodigoEmpresa_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_CodigoEmpresa_FechaRegistro
        DEFAULT (GETDATE()),

    FechaActualizacion DATETIME2 NULL,

    CONSTRAINT PK_CodigoEmpresa
        PRIMARY KEY (IdCodigoEmpresa),

    CONSTRAINT UQ_CodigoEmpresa_NuevoCodigo
        UNIQUE (NuevoCodigo),

    CONSTRAINT FK_CodigoEmpresa_Empresa
        FOREIGN KEY (IdEmpresa)
        REFERENCES dbo.Empresa(IdEmpresa),

    CONSTRAINT FK_CodigoEmpresa_TipoServicio
        FOREIGN KEY (IdTipoServicio)
        REFERENCES dbo.TipoServicio(IdTipoServicio),

    CONSTRAINT FK_CodigoEmpresa_Condicion
        FOREIGN KEY (IdCondicion)
        REFERENCES dbo.Condicion(IdCondicion),

    CONSTRAINT CK_CodigoEmpresa_Estado
        CHECK (Estado IN (0,1)),

    CONSTRAINT CK_CodigoEmpresa_NuevoCodigo
        CHECK
        (
            LEN(LTRIM(RTRIM(NuevoCodigo))) > 0
        )
);
GO


/* ============================================================================
   8. TARJETA TUC
   ============================================================================ */

CREATE TABLE dbo.TarjetaTUC
(
    IdTarjetaTUC INT IDENTITY(1,1) NOT NULL,

    Serie VARCHAR(10) NOT NULL,

    Placa VARCHAR(7) NOT NULL,

    /*
        La fecha se genera exclusivamente en SQL Server.
    */
    Fecha DATE NOT NULL
        CONSTRAINT DF_TarjetaTUC_Fecha
        DEFAULT
        (
            CONVERT
            (
                DATE,
                SYSDATETIMEOFFSET()
                    AT TIME ZONE 'SA Pacific Standard Time'
            )
        ),

    IdEmpresa INT NOT NULL,

    IdTipoServicio INT NOT NULL,

    IdCondicionTarjeta INT NOT NULL,

    IdTipoErrorImpresion INT NULL,

    CONSTRAINT PK_TarjetaTUC
        PRIMARY KEY (IdTarjetaTUC),

    CONSTRAINT FK_TarjetaTUC_Empresa
        FOREIGN KEY (IdEmpresa)
        REFERENCES dbo.Empresa(IdEmpresa),

    CONSTRAINT FK_TarjetaTUC_TipoServicio
        FOREIGN KEY (IdTipoServicio)
        REFERENCES dbo.TipoServicio(IdTipoServicio),

    CONSTRAINT FK_TarjetaTUC_CondicionTarjeta
        FOREIGN KEY (IdCondicionTarjeta)
        REFERENCES dbo.CondicionTarjeta(IdCondicionTarjeta),

    CONSTRAINT FK_TarjetaTUC_TipoErrorImpresion
        FOREIGN KEY (IdTipoErrorImpresion)
        REFERENCES dbo.TipoErrorImpresion(IdTipoErrorImpresion),

    CONSTRAINT CK_TarjetaTUC_Placa
        CHECK
        (
            LEN(LTRIM(RTRIM(Placa))) > 0
        ),
    CONSTRAINT UQ_TarjetaTUC_Serie_Servicio
        UNIQUE
        (
            Serie,
            IdTipoServicio
        )
);
GO


/* ============================================================================
   9. OBSERVACIONES Y BAJA DE NÓMINA
   ============================================================================ */

CREATE TABLE dbo.TipoObservacion
(
    IdTipoObservacion INT IDENTITY(1,1) NOT NULL,

    NombreTipo VARCHAR(150) NOT NULL,

    Descripcion VARCHAR(500) NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_TipoObservacion_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_TipoObservacion_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_TipoObservacion
        PRIMARY KEY (IdTipoObservacion),

    CONSTRAINT UQ_TipoObservacion_NombreTipo
        UNIQUE (NombreTipo)
);
GO


CREATE TABLE dbo.Observado
(
    IdObservado INT IDENTITY(1,1) NOT NULL,

    IdTipoObservacion INT NULL,

    NombreObservado VARCHAR(150) NOT NULL,

    Mensaje VARCHAR(MAX) NOT NULL,

    EstadoOperativo VARCHAR(30) NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_Observado_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_Observado_FechaRegistro
        DEFAULT (GETDATE()),

    CONSTRAINT PK_Observado
        PRIMARY KEY (IdObservado),

    CONSTRAINT UQ_Observado_Nombre
        UNIQUE (NombreObservado),

    CONSTRAINT FK_Observado_TipoObservacion
        FOREIGN KEY (IdTipoObservacion)
        REFERENCES dbo.TipoObservacion(IdTipoObservacion),

    CONSTRAINT CK_Observado_EstadoOperativo
        CHECK
        (
            EstadoOperativo IN
            (
                'EJECUTADO',
                'NO EJECUTADO'
            )
        )
);
GO
CREATE TABLE dbo.BajaNomina
(
    IdBajaNomina INT IDENTITY(1,1) NOT NULL,

    IdUsuario INT NOT NULL,

    NumeroRecepcion VARCHAR(50) NULL,

    Expediente VARCHAR(50) NOT NULL,

    Nombres VARCHAR(250) NOT NULL,

    DNI VARCHAR(8) NOT NULL,

    CorreoDestinatario VARCHAR(250) NOT NULL,

    Proveido VARCHAR(50) NOT NULL,

    FechaProveido DATE NOT NULL,

    IdEmpresa INT NOT NULL,

    IdObservado INT NULL,

    EstadoOperativo VARCHAR(30) NULL,

    Respuesta VARCHAR(MAX) NULL,

    Detalles VARCHAR(MAX) NULL,

    Estado VARCHAR(30) NOT NULL
        CONSTRAINT DF_BajaNomina_Estado
        DEFAULT ('EN PROCESO'),

    FechaCreacion DATETIME2 NOT NULL
        CONSTRAINT DF_BajaNomina_FechaCreacion
        DEFAULT (GETDATE()),

    FechaActualizacion DATETIME2 NULL,

    CONSTRAINT PK_BajaNomina
        PRIMARY KEY (IdBajaNomina),

    CONSTRAINT UQ_BajaNomina_Expediente
        UNIQUE (Expediente),

    CONSTRAINT FK_BajaNomina_Usuario
        FOREIGN KEY (IdUsuario)
        REFERENCES dbo.Usuario(IdUsuario),

    CONSTRAINT FK_BajaNomina_Empresa
        FOREIGN KEY (IdEmpresa)
        REFERENCES dbo.Empresa(IdEmpresa),

    CONSTRAINT FK_BajaNomina_Observado
        FOREIGN KEY (IdObservado)
        REFERENCES dbo.Observado(IdObservado),
    CONSTRAINT CK_BajaNomina_Estado
        CHECK
        (
            Estado IN
            (
                'EN PROCESO',
                'COMPLETADO'
            )
        ),
    CONSTRAINT CK_BajaNomina_EstadoOperativo
        CHECK
        (
            EstadoOperativo IS NULL
            OR
            EstadoOperativo IN
            (
                'EJECUTADO',
                'NO EJECUTADO'
            )
        ),

    CONSTRAINT CK_BajaNomina_DNI
        CHECK
        (
            DNI IS NULL
            OR
            (
                LEN(DNI) = 8
                AND DNI NOT LIKE '%[^0-9]%'
            )
        ),

    CONSTRAINT CK_BajaNomina_Estado_Recepcion
        CHECK
        (
            (
                Estado = 'EN PROCESO'
                AND NumeroRecepcion IS NULL
            )
            OR
            (
                Estado = 'COMPLETADO'
                AND NumeroRecepcion IS NOT NULL
            )
        )
);
GO

CREATE TABLE dbo.PlantillaDetalle
(
    IdPlantillaDetalle INT IDENTITY(1,1) NOT NULL,

    IdObservado INT NOT NULL,

    NombrePlantilla VARCHAR(150) NOT NULL,

    Plantilla VARCHAR(MAX) NOT NULL,

    Estado BIT NOT NULL
        CONSTRAINT DF_PlantillaDetalle_Estado
        DEFAULT (1),

    FechaRegistro DATETIME2 NOT NULL
        CONSTRAINT DF_PlantillaDetalle_FechaRegistro
        DEFAULT (GETDATE()),

    FechaActualizacion DATETIME2 NULL,

    CONSTRAINT PK_PlantillaDetalle
        PRIMARY KEY (IdPlantillaDetalle),

    CONSTRAINT FK_PlantillaDetalle_Observado
        FOREIGN KEY (IdObservado)
        REFERENCES dbo.Observado(IdObservado)
);
GO

/* ============================================================================
   10. PADRONES DE FLOTA - MODELO COMUN

   TipoServicio:
     1 REGULAR | 2 TRABAJADORES | 3 TURISTICO
     4 AUTO COLECTIVO | 5 PRIVADO

   La tabla PadronFlota concentra los datos comunes.
   Las tablas de detalle identifican el tipo de padron y permiten
   ampliar datos particulares sin duplicar los datos generales.
   ============================================================================ */

CREATE TABLE dbo.PadronFlota
(
    IdPadron INT IDENTITY(1,1) NOT NULL,
    IdTipoServicio INT NOT NULL,
    IdEmpresa INT NOT NULL,

    CodigoNuevo VARCHAR(20) NOT NULL,
    CodigoAnterior VARCHAR(20) NULL,

    NumeroAutorizacion VARCHAR(100) NOT NULL,
    FechaEmision DATE NOT NULL,
    FechaVigencia AS DATEADD(YEAR, 10, FechaEmision) PERSISTED,

    RegionServicio VARCHAR(100) NOT NULL
        CONSTRAINT DF_PadronFlota_Region DEFAULT ('REGIÓN LA LIBERTAD'),

    Observacion VARCHAR(MAX) NULL,
    Estado BIT NOT NULL CONSTRAINT DF_PadronFlota_Estado DEFAULT (1),
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_PadronFlota_FechaCreacion DEFAULT (SYSDATETIME()),
    FechaActualizacion DATETIME2(0) NULL,

    CONSTRAINT PK_PadronFlota PRIMARY KEY (IdPadron),
    CONSTRAINT FK_PadronFlota_TipoServicio FOREIGN KEY (IdTipoServicio)
        REFERENCES dbo.TipoServicio(IdTipoServicio),
    CONSTRAINT FK_PadronFlota_Empresa FOREIGN KEY (IdEmpresa)
        REFERENCES dbo.Empresa(IdEmpresa),
    CONSTRAINT UQ_PadronFlota_Tipo_Id UNIQUE (IdPadron, IdTipoServicio),
    CONSTRAINT UQ_PadronFlota_Codigo UNIQUE (IdTipoServicio, CodigoNuevo),
    CONSTRAINT CK_PadronFlota_TipoServicio CHECK (IdTipoServicio IN (1,2,3,4,5)),
    CONSTRAINT CK_PadronFlota_CodigoNuevo CHECK (LEN(LTRIM(RTRIM(CodigoNuevo))) > 0),
    CONSTRAINT CK_PadronFlota_Autorizacion CHECK (LEN(LTRIM(RTRIM(NumeroAutorizacion))) > 0),
    CONSTRAINT CK_PadronFlota_Region CHECK (RegionServicio = 'REGIÓN LA LIBERTAD'),
    CONSTRAINT CK_PadronFlota_Estado CHECK (Estado IN (0,1))
);
GO

/* Código anterior único dentro de cada modalidad, cuando tenga valor. */
CREATE UNIQUE INDEX UX_PadronFlota_CodigoAnterior
ON dbo.PadronFlota(IdTipoServicio, CodigoAnterior)
WHERE CodigoAnterior IS NOT NULL;
GO

/* Una empresa puede tener varios padrones Regular, Trabajadores y Auto Colectivo,
   pero como máximo uno Privado y uno Turístico. */
CREATE UNIQUE INDEX UX_PadronFlota_Empresa_Turistico
ON dbo.PadronFlota(IdEmpresa)
WHERE IdTipoServicio = 3;
GO
CREATE UNIQUE INDEX UX_PadronFlota_Empresa_Privado
ON dbo.PadronFlota(IdEmpresa)
WHERE IdTipoServicio = 5;
GO

CREATE INDEX IX_PadronFlota_Empresa_Tipo
ON dbo.PadronFlota(IdEmpresa, IdTipoServicio, Estado);
GO

/* Detalle por modalidad: el discriminador y la FK compuesta impiden
   asociar un detalle al tipo de servicio equivocado. */
CREATE TABLE dbo.PadronFlotaRegular
(
    IdPadron INT NOT NULL,
    IdTipoServicio INT NOT NULL CONSTRAINT DF_PadronFlotaRegular_Tipo DEFAULT (1),
    CONSTRAINT PK_PadronFlotaRegular PRIMARY KEY (IdPadron),
    CONSTRAINT CK_PadronFlotaRegular_Tipo CHECK (IdTipoServicio = 1),
    CONSTRAINT FK_PadronFlotaRegular_Padron FOREIGN KEY (IdPadron, IdTipoServicio)
        REFERENCES dbo.PadronFlota(IdPadron, IdTipoServicio)
);
GO

CREATE TABLE dbo.PadronFlotaTrabajadores
(
    IdPadron INT NOT NULL,
    IdTipoServicio INT NOT NULL CONSTRAINT DF_PadronFlotaTrabajadores_Tipo DEFAULT (2),
    CONSTRAINT PK_PadronFlotaTrabajadores PRIMARY KEY (IdPadron),
    CONSTRAINT CK_PadronFlotaTrabajadores_Tipo CHECK (IdTipoServicio = 2),
    CONSTRAINT FK_PadronFlotaTrabajadores_Padron FOREIGN KEY (IdPadron, IdTipoServicio)
        REFERENCES dbo.PadronFlota(IdPadron, IdTipoServicio)
);
GO

CREATE TABLE dbo.PadronFlotaTuristica
(
    IdPadron INT NOT NULL,
    IdTipoServicio INT NOT NULL CONSTRAINT DF_PadronFlotaTuristica_Tipo DEFAULT (3),
    CONSTRAINT PK_PadronFlotaTuristica PRIMARY KEY (IdPadron),
    CONSTRAINT CK_PadronFlotaTuristica_Tipo CHECK (IdTipoServicio = 3),
    CONSTRAINT FK_PadronFlotaTuristica_Padron FOREIGN KEY (IdPadron, IdTipoServicio)
        REFERENCES dbo.PadronFlota(IdPadron, IdTipoServicio)
);
GO

CREATE TABLE dbo.PadronFlotaAutocolectivo
(
    IdPadron INT NOT NULL,
    IdTipoServicio INT NOT NULL CONSTRAINT DF_PadronFlotaAutocolectivo_Tipo DEFAULT (4),
    CONSTRAINT PK_PadronFlotaAutocolectivo PRIMARY KEY (IdPadron),
    CONSTRAINT CK_PadronFlotaAutocolectivo_Tipo CHECK (IdTipoServicio = 4),
    CONSTRAINT FK_PadronFlotaAutocolectivo_Padron FOREIGN KEY (IdPadron, IdTipoServicio)
        REFERENCES dbo.PadronFlota(IdPadron, IdTipoServicio)
);
GO

CREATE TABLE dbo.PadronFlotaPrivada
(
    IdPadron INT NOT NULL,
    IdTipoServicio INT NOT NULL CONSTRAINT DF_PadronFlotaPrivada_Tipo DEFAULT (5),
    CONSTRAINT PK_PadronFlotaPrivada PRIMARY KEY (IdPadron),
    CONSTRAINT CK_PadronFlotaPrivada_Tipo CHECK (IdTipoServicio = 5),
    CONSTRAINT FK_PadronFlotaPrivada_Padron FOREIGN KEY (IdPadron, IdTipoServicio)
        REFERENCES dbo.PadronFlota(IdPadron, IdTipoServicio)
);
GO
CREATE TABLE dbo.PadronRutaTuristica
(
    IdPadronRutaTuristica INT IDENTITY(1,1) NOT NULL,
    IdPadron INT NOT NULL,
    IdRutaTuristica INT NOT NULL,

    FechaCreacion DATETIME2(0) NOT NULL
        CONSTRAINT DF_PadronRutaTuristica_FechaCreacion
        DEFAULT (SYSDATETIME()),

    CONSTRAINT PK_PadronRutaTuristica
        PRIMARY KEY (IdPadronRutaTuristica),

    CONSTRAINT FK_PadronRutaTuristica_Padron
        FOREIGN KEY (IdPadron)
        REFERENCES dbo.PadronFlota(IdPadron),

    CONSTRAINT FK_PadronRutaTuristica_Ruta
        FOREIGN KEY (IdRutaTuristica)
        REFERENCES dbo.RutaTuristica(IdRutaTuristica),

    CONSTRAINT UQ_PadronRutaTuristica
        UNIQUE (IdPadron, IdRutaTuristica)
);
GO

CREATE INDEX IX_PadronRutaTuristica_Ruta
ON dbo.PadronRutaTuristica(IdRutaTuristica);
GO
/* Rutas simples: exactamente una ruta por padron Regular, Turístico o
   Auto Colectivo. Los distritos se toman del catálogo geográfico existente. */
CREATE TABLE dbo.RutaPadron
(
    IdRutaPadron INT IDENTITY(1,1) NOT NULL,
    IdPadron INT NOT NULL,
    IdTipoServicio INT NOT NULL,
    IdDistritoOrigen INT NOT NULL,
    LocalidadOrigen VARCHAR(150) NULL,
    IdDistritoDestino INT NOT NULL,
    LocalidadDestino VARCHAR(150) NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_RutaPadron_Fecha DEFAULT (SYSDATETIME()),
    FechaActualizacion DATETIME2(0) NULL,

    CONSTRAINT PK_RutaPadron PRIMARY KEY (IdRutaPadron),
    CONSTRAINT UQ_RutaPadron_Padron UNIQUE (IdPadron),
    CONSTRAINT CK_RutaPadron_Tipo CHECK (IdTipoServicio IN (1,3,4)),
    CONSTRAINT FK_RutaPadron_Padron FOREIGN KEY (IdPadron, IdTipoServicio)
        REFERENCES dbo.PadronFlota(IdPadron, IdTipoServicio),
    CONSTRAINT FK_RutaPadron_DistritoOrigen FOREIGN KEY (IdDistritoOrigen)
        REFERENCES dbo.Distrito(IdDistrito),
    CONSTRAINT FK_RutaPadron_DistritoDestino FOREIGN KEY (IdDistritoDestino)
        REFERENCES dbo.Distrito(IdDistrito)
);
GO
CREATE INDEX IX_RutaPadron_Origen ON dbo.RutaPadron(IdDistritoOrigen);
GO
CREATE INDEX IX_RutaPadron_Destino ON dbo.RutaPadron(IdDistritoDestino);
GO

/* Trabajadores: varios recorridos por padron y paradas ordenadas por recorrido. */
CREATE TABLE dbo.PuntoPadronTrabajadores
(
    IdPunto INT IDENTITY(1,1) NOT NULL,
    IdPadron INT NOT NULL,

    IdTipoServicio INT NOT NULL
        CONSTRAINT DF_PuntoPadronTrabajadores_Tipo DEFAULT (2),

    TipoPunto VARCHAR(10) NOT NULL,

    IdDistrito INT NOT NULL,
    Localidad VARCHAR(150) NULL,

    OrdenPunto SMALLINT NOT NULL,

    FechaCreacion DATETIME2(0) NOT NULL
        CONSTRAINT DF_PuntoPadronTrabajadores_Fecha
        DEFAULT (SYSDATETIME()),

    FechaActualizacion DATETIME2(0) NULL,

    CONSTRAINT PK_PuntoPadronTrabajadores
        PRIMARY KEY (IdPunto),

    CONSTRAINT CK_PuntoPadronTrabajadores_TipoServicio
        CHECK (IdTipoServicio = 2),

    CONSTRAINT CK_PuntoPadronTrabajadores_TipoPunto
        CHECK (TipoPunto IN ('ORIGEN', 'DESTINO')),

    CONSTRAINT CK_PuntoPadronTrabajadores_Orden
        CHECK (OrdenPunto > 0),

    CONSTRAINT FK_PuntoPadronTrabajadores_Padron
        FOREIGN KEY (IdPadron, IdTipoServicio)
        REFERENCES dbo.PadronFlota(IdPadron, IdTipoServicio),

    CONSTRAINT FK_PuntoPadronTrabajadores_Distrito
        FOREIGN KEY (IdDistrito)
        REFERENCES dbo.Distrito(IdDistrito),

    CONSTRAINT UQ_PuntoPadronTrabajadores_Orden
        UNIQUE (IdPadron, TipoPunto, OrdenPunto)
);
GO

-- 3. Índices para consultas por padrón y distrito.

CREATE INDEX IX_PuntoPadronTrabajadores_Padron
ON dbo.PuntoPadronTrabajadores(IdPadron, TipoPunto, OrdenPunto);
GO

CREATE INDEX IX_PuntoPadronTrabajadores_Distrito
ON dbo.PuntoPadronTrabajadores(IdDistrito);
GO

/* Vista para cargar únicamente distritos de La Libertad en los formularios.
   El backend también debe validar que el distrito esté activo. */
CREATE VIEW dbo.vw_DistritosLaLibertad
AS
SELECT
    D.IdDistrito,
    D.NombreDistrito,
    P.IdProvincia,
    P.NombreProvincia,
    DP.IdDepartamento,
    DP.NombreDepartamento
FROM dbo.Distrito D
INNER JOIN dbo.Provincia P ON P.IdProvincia = D.IdProvincia
INNER JOIN dbo.Departamento DP ON DP.IdDepartamento = P.IdDepartamento
WHERE UPPER(LTRIM(RTRIM(DP.NombreDepartamento))) = 'LA LIBERTAD'
  AND D.Estado = 1
  AND P.Estado = 1
  AND DP.Estado = 1;
GO

/* ============================================================================
   11. VEHÍCULOS COMPARTIDOS Y ASIGNACIÓN GLOBAL
   ============================================================================ */

CREATE TABLE dbo.TipoPropiedad
(
    IdTipoPropiedad INT IDENTITY(1,1) NOT NULL,
    NombreTipoPropiedad VARCHAR(30) NOT NULL,
    Estado BIT NOT NULL CONSTRAINT DF_TipoPropiedad_Estado DEFAULT (1),
    CONSTRAINT PK_TipoPropiedad PRIMARY KEY (IdTipoPropiedad),
    CONSTRAINT UQ_TipoPropiedad_Nombre UNIQUE (NombreTipoPropiedad),
    CONSTRAINT CK_TipoPropiedad_Nombre CHECK (LEN(LTRIM(RTRIM(NombreTipoPropiedad))) > 0)
);
GO
INSERT INTO dbo.TipoPropiedad (NombreTipoPropiedad)
VALUES ('PROPIO'), ('LEASING');
GO

CREATE TABLE dbo.TipoDocumentoAutorizacion
(
    IdTipoDocumentoAutorizacion INT IDENTITY(1,1) NOT NULL,
    NombreTipoDocumento VARCHAR(100) NOT NULL,
    Estado BIT NOT NULL CONSTRAINT DF_TipoDocumentoAutorizacion_Estado DEFAULT (1),
    CONSTRAINT PK_TipoDocumentoAutorizacion PRIMARY KEY (IdTipoDocumentoAutorizacion),
    CONSTRAINT UQ_TipoDocumentoAutorizacion_Nombre UNIQUE (NombreTipoDocumento),
    CONSTRAINT CK_TipoDocumentoAutorizacion_Nombre CHECK (LEN(LTRIM(RTRIM(NombreTipoDocumento))) > 0)
);
GO
INSERT INTO dbo.TipoDocumentoAutorizacion (NombreTipoDocumento)
VALUES ('RESOLUCIÓN GENERAL REGIONAL'),('OFICIO'),('INFORME'),('INFORME TECNICO');
GO

CREATE TABLE dbo.Vehiculo
(
    IdVehiculo INT IDENTITY(1,1) NOT NULL,
    Placa VARCHAR(10) NOT NULL,
    AnioFabricacion SMALLINT NULL,
    AnioModificacion SMALLINT NULL,
    NumeroAsientos SMALLINT NULL,
    NumeroPasajeros SMALLINT NULL,
    Observaciones VARCHAR(1000) NULL,
    FechaRegistro DATETIME2(0) NOT NULL CONSTRAINT DF_Vehiculo_FechaRegistro DEFAULT (SYSDATETIME()),
    FechaActualizacion DATETIME2(0) NULL,

    CONSTRAINT PK_Vehiculo PRIMARY KEY (IdVehiculo),
    CONSTRAINT UQ_Vehiculo_Placa UNIQUE (Placa),
    CONSTRAINT CK_Vehiculo_Placa CHECK (LEN(LTRIM(RTRIM(Placa))) BETWEEN 5 AND 10),
    CONSTRAINT CK_Vehiculo_AnioObligatorio CHECK (AnioFabricacion IS NOT NULL OR AnioModificacion IS NOT NULL),
    CONSTRAINT CK_Vehiculo_AnioFabricacion CHECK (AnioFabricacion IS NULL OR AnioFabricacion BETWEEN 1950 AND 2100),
    CONSTRAINT CK_Vehiculo_AnioModificacion CHECK (AnioModificacion IS NULL OR AnioModificacion BETWEEN 1950 AND 2100),
    CONSTRAINT CK_Vehiculo_AnioModificacion_Rango CHECK
        (AnioFabricacion IS NULL OR AnioModificacion IS NULL OR
         (AnioModificacion >= AnioFabricacion AND AnioModificacion <= AnioFabricacion + 1)),
    CONSTRAINT CK_Vehiculo_Asientos CHECK (NumeroAsientos IS NULL OR NumeroAsientos > 0),
    CONSTRAINT CK_Vehiculo_Pasajeros CHECK (NumeroPasajeros IS NULL OR NumeroPasajeros >= 0),
    CONSTRAINT CK_Vehiculo_Pasajeros_Asientos CHECK
        (NumeroPasajeros IS NULL OR NumeroAsientos IS NULL OR NumeroPasajeros < NumeroAsientos)
);
GO

/* Una única tabla de asignación para los cinco servicios. El índice filtrado
   garantiza globalmente que una placa solo tenga una asignación ACTIVA. */
CREATE TABLE dbo.PadronVehiculo
(
    IdPadronVehiculo INT IDENTITY(1,1) NOT NULL,
    IdPadron INT NOT NULL,
    IdVehiculo INT NOT NULL,
    IdTipoPropiedad INT NOT NULL,
    TituloHabilitante VARCHAR(100) NOT NULL,
    FechaExpedicion DATE NOT NULL,
    FechaVencimiento DATE NOT NULL,
    IdTipoDocumentoAutorizacion INT NOT NULL,
    NumeroAutorizacion VARCHAR(100) NOT NULL,
    FechaInicio DATE NOT NULL CONSTRAINT DF_PadronVehiculo_FechaInicio DEFAULT (CONVERT(DATE, SYSDATETIME())),
    FechaFin DATE NULL,
    EstadoAsignacion VARCHAR(10) NOT NULL CONSTRAINT DF_PadronVehiculo_Estado DEFAULT ('ACTIVO'),
    Observacion VARCHAR(1000) NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_PadronVehiculo_FechaCreacion DEFAULT (SYSDATETIME()),
    FechaActualizacion DATETIME2(0) NULL,

    CONSTRAINT PK_PadronVehiculo PRIMARY KEY (IdPadronVehiculo),
    CONSTRAINT FK_PadronVehiculo_Padron FOREIGN KEY (IdPadron) REFERENCES dbo.PadronFlota(IdPadron),
    CONSTRAINT FK_PadronVehiculo_Vehiculo FOREIGN KEY (IdVehiculo) REFERENCES dbo.Vehiculo(IdVehiculo),
    CONSTRAINT FK_PadronVehiculo_TipoPropiedad FOREIGN KEY (IdTipoPropiedad) REFERENCES dbo.TipoPropiedad(IdTipoPropiedad),
    CONSTRAINT FK_PadronVehiculo_TipoDocumento FOREIGN KEY (IdTipoDocumentoAutorizacion) REFERENCES dbo.TipoDocumentoAutorizacion(IdTipoDocumentoAutorizacion),
    CONSTRAINT CK_PadronVehiculo_Estado CHECK (EstadoAsignacion IN ('ACTIVO','BAJA')),
    CONSTRAINT CK_PadronVehiculo_Fechas CHECK (FechaFin IS NULL OR FechaFin >= FechaInicio),
    CONSTRAINT CK_PadronVehiculo_FinBaja CHECK
        ((EstadoAsignacion = 'ACTIVO' AND FechaFin IS NULL) OR
         (EstadoAsignacion = 'BAJA' AND FechaFin IS NOT NULL)),
    CONSTRAINT CK_PadronVehiculo_Vigencia CHECK (FechaVencimiento >= FechaExpedicion),
    CONSTRAINT CK_PadronVehiculo_Titulo CHECK (LEN(LTRIM(RTRIM(TituloHabilitante))) > 0),
    CONSTRAINT CK_PadronVehiculo_Autorizacion CHECK (LEN(LTRIM(RTRIM(NumeroAutorizacion))) > 0)
);
GO
CREATE UNIQUE INDEX UX_PadronVehiculo_Activo_Global
ON dbo.PadronVehiculo(IdVehiculo)
WHERE EstadoAsignacion = 'ACTIVO';
GO
CREATE INDEX IX_PadronVehiculo_Padron_Estado
ON dbo.PadronVehiculo(IdPadron, EstadoAsignacion);
GO
CREATE INDEX IX_PadronVehiculo_Vehiculo
ON dbo.PadronVehiculo(IdVehiculo);
GO

CREATE TABLE dbo.HistorialVehiculo
(
    IdHistorial INT IDENTITY(1,1) NOT NULL,
    IdVehiculo INT NOT NULL,
    IdPadron INT NULL,
    IdPadronVehiculo INT NULL,
    TipoMovimiento VARCHAR(20) NOT NULL,
    DatosAnteriores NVARCHAR(MAX) NULL,
    DatosNuevos NVARCHAR(MAX) NULL,
    Observacion VARCHAR(1000) NULL,
    IdUsuario INT NULL,
    FechaMovimiento DATETIME2(0) NOT NULL CONSTRAINT DF_HistorialVehiculo_Fecha DEFAULT (SYSDATETIME()),

    CONSTRAINT PK_HistorialVehiculo PRIMARY KEY (IdHistorial),
    CONSTRAINT FK_HistorialVehiculo_Vehiculo FOREIGN KEY (IdVehiculo) REFERENCES dbo.Vehiculo(IdVehiculo),
    CONSTRAINT FK_HistorialVehiculo_Padron FOREIGN KEY (IdPadron) REFERENCES dbo.PadronFlota(IdPadron),
    CONSTRAINT FK_HistorialVehiculo_Asignacion FOREIGN KEY (IdPadronVehiculo) REFERENCES dbo.PadronVehiculo(IdPadronVehiculo),
    CONSTRAINT FK_HistorialVehiculo_Usuario FOREIGN KEY (IdUsuario) REFERENCES dbo.Usuario(IdUsuario),
    CONSTRAINT CK_HistorialVehiculo_Tipo CHECK (TipoMovimiento IN ('ASIGNACION','BAJA','REASIGNACION','ACTUALIZACION')),
    CONSTRAINT CK_HistorialVehiculo_DatosAnteriores CHECK (DatosAnteriores IS NULL OR ISJSON(DatosAnteriores) = 1),
    CONSTRAINT CK_HistorialVehiculo_DatosNuevos CHECK (DatosNuevos IS NULL OR ISJSON(DatosNuevos) = 1)
);
GO
CREATE INDEX IX_HistorialVehiculo_Vehiculo_Fecha
ON dbo.HistorialVehiculo(IdVehiculo, FechaMovimiento DESC);
GO
CREATE INDEX IX_HistorialVehiculo_Padron_Fecha
ON dbo.HistorialVehiculo(IdPadron, FechaMovimiento DESC);
GO

/* Vista unificada: añade la modalidad al historial para consultas y UI. */
CREATE VIEW dbo.vw_HistorialVehiculo
AS
SELECT
    TS.NombreTipoServicio AS TipoPadron,
    H.IdHistorial,
    H.IdVehiculo,
    V.Placa,
    H.IdPadron,
    P.CodigoNuevo AS CodigoPadron,
    H.IdPadronVehiculo AS IdAsignacion,
    H.TipoMovimiento,
    H.DatosAnteriores,
    H.DatosNuevos,
    H.Observacion,
    H.IdUsuario,
    H.FechaMovimiento
FROM dbo.HistorialVehiculo H
INNER JOIN dbo.Vehiculo V ON V.IdVehiculo = H.IdVehiculo
LEFT JOIN dbo.PadronFlota P ON P.IdPadron = H.IdPadron
LEFT JOIN dbo.TipoServicio TS ON TS.IdTipoServicio = P.IdTipoServicio;
GO

/* ============================================================================
   12. ÍNDICES
   ============================================================================ */

CREATE INDEX IX_Provincia_Departamento
    ON dbo.Provincia(IdDepartamento);
GO


CREATE INDEX IX_Distrito_Provincia
    ON dbo.Distrito(IdProvincia);
GO


CREATE INDEX IX_Empresa_Distrito
    ON dbo.Empresa(IdDistrito);
GO


CREATE INDEX IX_Empresa_Condicion
    ON dbo.Empresa(IdCondicion);
GO


CREATE INDEX IX_Empresa_Estado
    ON dbo.Empresa(Estado);
GO


CREATE INDEX IX_Empresa_RazonSocial
    ON dbo.Empresa(RazonSocial);
GO


CREATE INDEX IX_Empresa_NombreComercial
    ON dbo.Empresa(NombreComercial);
GO

CREATE INDEX IX_CodigoEmpresa_Empresa
    ON dbo.CodigoEmpresa(IdEmpresa);
GO


CREATE INDEX IX_CodigoEmpresa_TipoServicio
    ON dbo.CodigoEmpresa(IdTipoServicio);
GO


CREATE INDEX IX_CodigoEmpresa_Condicion
    ON dbo.CodigoEmpresa(IdCondicion);
GO


CREATE INDEX IX_CodigoEmpresa_Estado
    ON dbo.CodigoEmpresa(Estado);
GO


CREATE UNIQUE INDEX UX_CodigoEmpresa_CodigoAnterior
    ON dbo.CodigoEmpresa(CodigoAnterior)
    WHERE CodigoAnterior IS NOT NULL;
GO


CREATE UNIQUE INDEX UX_CodigoEmpresa_Empresa_TipoServicio
    ON dbo.CodigoEmpresa
    (
        IdEmpresa,
        IdTipoServicio
    );
GO


CREATE INDEX IX_Usuario_Rol
    ON dbo.Usuario(IdRol);
GO


CREATE INDEX IX_Usuario_Estado
    ON dbo.Usuario(Estado);
GO


CREATE INDEX IX_PermisoModulo_Rol
    ON dbo.PermisoModulo(IdRol);
GO


CREATE INDEX IX_PermisoModulo_Modulo
    ON dbo.PermisoModulo(Modulo);
GO


CREATE INDEX IX_TipoServicio_Estado
    ON dbo.TipoServicio(Estado);
GO


CREATE INDEX IX_Condicion_Estado
    ON dbo.Condicion(Estado);
GO


CREATE INDEX IX_BajaNomina_IdUsuario
    ON dbo.BajaNomina(IdUsuario);
GO


CREATE INDEX IX_BajaNomina_Estado
    ON dbo.BajaNomina(Estado);
GO


CREATE INDEX IX_BajaNomina_DNI
    ON dbo.BajaNomina(DNI);
GO


CREATE INDEX IX_BajaNomina_IdEmpresa
    ON dbo.BajaNomina(IdEmpresa);
GO


CREATE INDEX IX_BajaNomina_IdObservado
    ON dbo.BajaNomina(IdObservado);
GO


CREATE INDEX IX_Observado_IdTipoObservacion
    ON dbo.Observado(IdTipoObservacion);
GO


CREATE INDEX IX_PlantillaDetalle_IdObservado
    ON dbo.PlantillaDetalle(IdObservado);
GO


CREATE UNIQUE INDEX UX_PlantillaDetalle_Observado_Activa
    ON dbo.PlantillaDetalle(IdObservado)
    WHERE Estado = 1;
GO

-- Número de recepción único; permite varios NULL
CREATE UNIQUE INDEX UX_BajaNomina_NumeroRecepcion
ON dbo.BajaNomina (NumeroRecepcion)
WHERE NumeroRecepcion IS NOT NULL;
GO

-- Proveído único
CREATE UNIQUE INDEX UX_BajaNomina_Proveido
ON dbo.BajaNomina (Proveido);
GO

/* ============================================================================
   13. DATOS INICIALES
   ============================================================================ */
INSERT INTO dbo.TipoServicio
(
    IdTipoServicio,
    NombreTipoServicio
)
VALUES
    (1, 'REGULAR'),
    (2, 'TRABAJADORES'),
    (3, 'TURISTICO'),
    (4, 'AUTO COLECTIVO'),
    (5, 'PRIVADO');
GO
INSERT INTO dbo.Condicion
(
    IdCondicion,
    NombreCondicion
)
VALUES
    (1,'VIGENTE'),
    (2,'VENCIDA'),
    (3,'CESADA'),
    (4,'RENUNCIA'),
    (5,'CANCELADA'),
    (6,'LIBRE');
GO


INSERT INTO dbo.CondicionTarjeta
(
    IdCondicionTarjeta,
    NombreCondicionTarjeta
)
VALUES
    (1,'DEVUELTA POR BAJA'),
    (2,'ERROR DE IMPRESIÓN');
GO


INSERT INTO dbo.TipoErrorImpresion
(
    IdTipoErrorImpresion,
    NombreErrorImpresion
)
VALUES
    (1,'DATOS INCORRECTOS'),
    (2,'MALA IMPRESIÓN'),
    (3,'COLOR DE TARJETA INCORRECTO'),
    (4,'ERROR DE LÓGICA DEL SISTEMA'),
    (5,'DUPLICADO'),
    (6,'OTROS');
GO
/* ============================================================================
   15. ROLES Y USUARIO INICIAL
   ============================================================================ */

USE SystProces;
GO

SET XACT_ABORT ON;
GO

BEGIN TRY
    BEGIN TRANSACTION;

    /* =========================================================
       15.1. CREAR LOS ROLES SI NO EXISTEN
       ========================================================= */

    INSERT INTO dbo.Rol
    (
        NombreRol,
        Descripcion
    )
    SELECT
   
        V.NombreRol,
        V.Descripcion
    FROM
    (
        VALUES
            ('ADMINISTRADOR', 'Acceso general de consulta y administración definida'),
            ('SOPORTE', 'Acceso total a todos los módulos'),
            ('OPERARIOS', 'Registro y edición de información operativa'),
            ('PRACTICANTES', 'Acceso limitado a módulos operativos')
    ) AS V(NombreRol, Descripcion)
    WHERE NOT EXISTS
    (
        SELECT 1
        FROM dbo.Rol AS R
        WHERE R.NombreRol = V.NombreRol
    );


    /* =========================================================
       15.2. CREAR EL USUARIO ADMINISTRADOR INICIAL
       ========================================================= */

    IF NOT EXISTS
    (
        SELECT 1
        FROM dbo.Usuario
        WHERE Usuario = 'admin'
    )
    BEGIN
        INSERT INTO dbo.Usuario
        (
            Usuario,
            PasswordHash,
            Nombres,
            Apellidos,
            IdRol,
            Estado,
            Eliminado
        )
        SELECT
            'admin',
            '$2b$12$JH0N0LadPEwfA2qy9wzmxeLqf6NTJ0./Eyt8QHCYSUS4L0rCJNdNy',
            'ADMINISTRADOR',
            'Sistema',
            R.IdRol,
            1,
            0
        FROM dbo.Rol AS R
        WHERE R.NombreRol = 'SOPORTE';
    END;


    /* =========================================================
       15.3. DEFINIR LOS MÓDULOS DEL SISTEMA
       ========================================================= */

    DECLARE @Modulos TABLE
    (
        Modulo VARCHAR(100) PRIMARY KEY
    );

    INSERT INTO @Modulos (Modulo)
    VALUES
        ('Inicio'),
        ('PadronFlotaTuristica'),
        ('PadronFlotaPrivada'),
        ('PadronFlotaAutocolectivo'),
        ('PadronFlotaRegular'),
        ('PadronFlotaTrabajadores'),
        ('codigoEmpresa'),
        ('Empresa'),
        ('BajaNomina'),
        ('tarjetaTUC'),
        ('Usuarios'),
        ('dashboar'),
        ('reportes'),
        ('configuracion'),
        ('Asistente');

    /* =========================================================
       15.4. CONSTRUIR LA MATRIZ DE PERMISOS
       ========================================================= */

    DECLARE @Permisos TABLE
    (
        IdRol INT NOT NULL,
        Modulo VARCHAR(100) NOT NULL,
        PuedeVer BIT NOT NULL,
        PuedeCrear BIT NOT NULL,
        PuedeEditar BIT NOT NULL,

        PRIMARY KEY (IdRol, Modulo)
    );

    INSERT INTO @Permisos
    (
        IdRol,
        Modulo,
        PuedeVer,
        PuedeCrear,
        PuedeEditar
    )
    SELECT
        R.IdRol,
        M.Modulo,

        /* =========================
           PUEDE VER
           ========================= */

        CAST(
            CASE
                -- Soporte: todos los módulos
                WHEN R.NombreRol = 'SOPORTE'
                    THEN 1

                -- Administrador: ver todos
                WHEN R.NombreRol = 'ADMINISTRADOR'
                    THEN 1

                -- Operarios: todos excepto Usuarios y Dashboard
                WHEN R.NombreRol = 'OPERARIOS'
                    AND M.Modulo NOT IN
                    (
                        'Usuarios',
                        'dashboar'
                    )
                    THEN 1

                -- Practicantes: módulos permitidos
                WHEN R.NombreRol = 'PRACTICANTES'
                    AND M.Modulo IN
                    (
                        'Inicio',
                        'Empresa',
                        'codigoEmpresa',
                        'BajaNomina',
                        'tarjetaTUC',
                        'configuracion'
                    )
                    THEN 1
                -- Asistente: todos los roles pueden consultar
                WHEN M.Modulo = 'Asistente'
                    THEN 1

                ELSE 0
            END
        AS BIT),

        /* =========================
           PUEDE CREAR
           ========================= */

        CAST(
            CASE
                -- Asistente: no permite crear
                WHEN M.Modulo = 'Asistente'
                    THEN 0
                -- Soporte: todos los módulos
                WHEN R.NombreRol = 'SOPORTE'
                    THEN 1

                -- Administrador: solo estos tres módulos
                WHEN R.NombreRol = 'ADMINISTRADOR'
                    AND M.Modulo IN
                    (
                        'Usuarios',
                        'dashboar',
                        'reportes',
                        'BajaNomina',
                        'tarjetaTUC'
                    )
                    THEN 1

                -- Operarios: todos excepto Usuarios y Dashboard
                WHEN R.NombreRol = 'OPERARIOS'
                    AND M.Modulo NOT IN
                    (
                        'Usuarios',
                        'dashboar'
                    )
                    THEN 1

                -- Practicantes: módulos de trabajo autorizados
                WHEN R.NombreRol = 'PRACTICANTES'
                    AND M.Modulo IN
                    (
                        'BajaNomina',
                        'tarjetaTUC'
                       
                    )
                    THEN 1

                ELSE 0
            END
        AS BIT),

        /* =========================
           PUEDE EDITAR
           ========================= */

        CAST(
            CASE
                -- Asistente: no permite editar
                WHEN M.Modulo = 'Asistente'
                    THEN 0
                -- Soporte: todos los módulos
                WHEN R.NombreRol = 'SOPORTE'
                    THEN 1

                -- Administrador: solo estos tres módulos
                WHEN R.NombreRol = 'ADMINISTRADOR'
                    AND M.Modulo IN
                    (
                        'Usuarios',
                        'dashboar',
                        'reportes',
                        'BajaNomina',
                        'tarjetaTUC'
                    )
                    THEN 1

                -- Operarios: todos excepto Usuarios y Dashboard
                WHEN R.NombreRol = 'OPERARIOS'
                    AND M.Modulo NOT IN
                    (
                        'Usuarios',
                        'dashboar'
                    )
                    THEN 1

                -- Practicantes: módulos de trabajo autorizados
                WHEN R.NombreRol = 'PRACTICANTES'
                    AND M.Modulo IN
                    (
                        'BajaNomina',
                        'tarjetaTUC'
                    )
                    THEN 1

                ELSE 0
            END
        AS BIT)

    FROM dbo.Rol AS R
    CROSS JOIN @Modulos AS M
    WHERE R.NombreRol IN
    (
        'ADMINISTRADOR',
        'SOPORTE',
        'OPERARIOS',
        'PRACTICANTES'
    );


    /* =========================================================
       15.5. ACTUALIZAR LOS PERMISOS EXISTENTES
       ========================================================= */

    UPDATE PM
    SET
        PM.PuedeVer = P.PuedeVer,
        PM.PuedeCrear = P.PuedeCrear,
        PM.PuedeEditar = P.PuedeEditar
    FROM dbo.PermisoModulo AS PM
    INNER JOIN @Permisos AS P
        ON P.IdRol = PM.IdRol
        AND P.Modulo = PM.Modulo;


    /* =========================================================
       15.6. INSERTAR LOS PERMISOS QUE FALTAN
       ========================================================= */

    INSERT INTO dbo.PermisoModulo
    (
        IdRol,
        Modulo,
        PuedeVer,
        PuedeCrear,
        PuedeEditar
    )
    SELECT
        P.IdRol,
        P.Modulo,
        P.PuedeVer,
        P.PuedeCrear,
        P.PuedeEditar
    FROM @Permisos AS P
    WHERE NOT EXISTS
    (
        SELECT 1
        FROM dbo.PermisoModulo AS PM
        WHERE PM.IdRol = P.IdRol
          AND PM.Modulo = P.Modulo
    );


    /* =========================================================
       15.7. ELIMINAR PERMISOS DE MÓDULOS OBSOLETOS
       Solo para los cuatro roles administrados por este script.
       ========================================================= */

    DELETE PM
    FROM dbo.PermisoModulo AS PM
    INNER JOIN dbo.Rol AS R
        ON R.IdRol = PM.IdRol
    WHERE R.NombreRol IN
    (
        'ADMINISTRADOR',
        'SOPORTE',
        'OPERARIOS',
        'PRACTICANTES'
    )
    AND NOT EXISTS
    (
        SELECT 1
        FROM @Modulos AS M
        WHERE M.Modulo = PM.Modulo
    );


    COMMIT TRANSACTION;

END TRY
BEGIN CATCH

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;

END CATCH;
GO


/* =============================================================
   15.8. VERIFICAR LA CONFIGURACIÓN FINAL
   ============================================================= */

SELECT
    R.NombreRol,
    PM.Modulo,
    PM.PuedeVer,
    PM.PuedeCrear,
    PM.PuedeEditar
FROM dbo.Rol AS R
INNER JOIN dbo.PermisoModulo AS PM
    ON PM.IdRol = R.IdRol
WHERE R.NombreRol IN
(
    'ADMINISTRADOR',
    'SOPORTE',
    'OPERARIOS',
    'PRACTICANTES'
)
ORDER BY
    CASE R.NombreRol
        WHEN 'ADMINISTRADOR' THEN 1
        WHEN 'SOPORTE' THEN 2
        WHEN 'OPERARIOS' THEN 3
        WHEN 'PRACTICANTES' THEN 4
    END,
    PM.Modulo;
GO
SELECT
    R.NombreRol,
    PM.Modulo,
    PM.PuedeVer,
    PM.PuedeCrear,
    PM.PuedeEditar
FROM dbo.Rol AS R
INNER JOIN dbo.PermisoModulo AS PM
    ON PM.IdRol = R.IdRol
WHERE PM.Modulo = 'Asistente'
ORDER BY R.NombreRol;

/* ============================================================================
   16. OBSERVACIONES DE BAJA DE NÓMINA
   ============================================================================ */

INSERT INTO dbo.TipoObservacion
(
    NombreTipo,
    Descripcion
)
VALUES
(
    'BAJA DE NÓMINA',
    'Observaciones correspondientes al procesamiento de bajas de nómina de conductores.'
);
GO


INSERT INTO dbo.Observado
(
    IdTipoObservacion,
    NombreObservado,
    Mensaje,
    EstadoOperativo
)
SELECT
    T.IdTipoObservacion,
    V.NombreObservado,
    V.Mensaje,
    V.EstadoOperativo
FROM dbo.TipoObservacion T
CROSS JOIN
(
    VALUES

    (
        'BAJA ATENDIDA',

        'ATENDIDO LA BAJA DE NOMINA DE CONDUCTORES EN EL SISTEMA SIGTT Y ASIMISMO SE NOTIFICO VIA CORREO ELECTRONICO (atf_transportes@grtclalibertad.gob.pe)',

        'EJECUTADO'
    ),

    (
        'REGISTRADO EN OTRA EMPRESA',

        'SE NOTIFICO VIA CORREO ELECTRONICO, LA NO PROCEDENCIA DE LA BAJA DE NOMINA (atf_transportes@grtclalibertad.gob.pe) YA QUE ESTA REGISTRADO EN OTRA EMPRESA',

        'NO EJECUTADO'
    ),

    (
        'NO REGISTRADO EN NINGUNA EMPRESA',

        'SE NOTIFICO VIA CORREO ELECTRONICO, LA NO PROCEDENCIA DE LA BAJA DE NOMINA (atf_transportes@grtclalibertad.gob.pe) YA QUE NO ESTA REGISTRADO EN NINGUNA EMPRESA.',

        'NO EJECUTADO'
    )

) V
(
    NombreObservado,
    Mensaje,
    EstadoOperativo
)
WHERE T.NombreTipo = 'BAJA DE NÓMINA';
GO


INSERT INTO dbo.PlantillaDetalle
(
    IdObservado,
    NombrePlantilla,
    Plantilla,
    Estado
)
SELECT
    O.IdObservado,
    V.NombrePlantilla,
    V.Plantilla,
    1
FROM dbo.Observado O
INNER JOIN
(
    VALUES

    (
        'BAJA ATENDIDA',

        'Plantilla Baja Atendida',

        'Buenos días Estimado, le saluda el ÁREA TÉCNICA FUNCIONAL DE SERVICIOS DE TRANSPORTE TERRESTRE, con el motivo de comunicar que fue aceptada su solicitud de BAJA DE NÓMINA DE CONDUCTOR AL SR. {nombres}, por consiguiente, ya no pertenece a la nómina de la empresa "{empresa}", es todo en cuanto se informa. Gracias.'
    ),

    (
        'REGISTRADO EN OTRA EMPRESA',

        'Plantilla Registrado en Otra Empresa',

        'Buenos días Estimado, le saluda el ÁREA TÉCNICA FUNCIONAL DE SERVICIOS DE TRANSPORTE TERRESTRE, con el motivo de comunicar de lo solicitado no es procedente la baja de nómina, debido a que usted actualmente se encuentra incorporado en la nómina de conductores de la empresa "{empresa}". Se sugiere que para solicitar la baja nos mencione la empresa en donde se encuentra registrado y anexe su copia de su DNI y Licencia de Conducir, es todo cuanto se informa gracias.'
    ),

    (
        'NO REGISTRADO EN NINGUNA EMPRESA',

        'Plantilla No Registrado en Ninguna Empresa',

        'Buenos días Estimado, le saluda el ÁREA TÉCNICA FUNCIONAL DE SERVICIOS DE TRANSPORTE TERRESTRE, con el motivo de comunicar según lo solicitado que no es procedente la baja de nómina debido a que no se encuentra registrado en NINGUNA EMPRESA, ASIMISMO LA EMPRESA EN MENCION NO ESTA REGISTRADA para brindar el servicio DE TRANSPORTE EN NINGUNA DE LAS MODALIDADES PERMITIDAS. Se sugiere, para solicitar la baja de nómina nos mencione la empresa en donde se encuentra registrado y anexe su copia de su DNI y Licencia de Conducir, es todo cuanto se informa gracias.'
    )

) V
(
    NombreObservado,
    NombrePlantilla,
    Plantilla
)
    ON V.NombreObservado = O.NombreObservado;
GO


/* ============================================================================
   17. CATÁLOGO DE RUTAS TURÍSTICAS Y PROVINCIAS ASOCIADAS
   Nota: las tablas geográficas deben estar previamente cargadas para que
   las asociaciones por provincia se inserten. Las rutas se crean aquí.
   ============================================================================ */

INSERT INTO dbo.RutaTuristica (NombreRuta)
VALUES
    ('REGIONAL'),
    ('MOCHE'),
    ('DE LA UVA Y EL VINO'),
    ('ALTO ANDINA'),
    ('DEL MAR A LOS ANDES');
GO

/* Provincias que comprende la ruta MOCHE. */
INSERT INTO dbo.RutaTuristicaProvincia (IdRutaTuristica, IdProvincia)
SELECT R.IdRutaTuristica, P.IdProvincia
FROM (VALUES
    ('MOCHE', 'LA LIBERTAD', 'VIRÚ'),
    ('MOCHE', 'LA LIBERTAD', 'TRUJILLO'),
    ('MOCHE', 'LA LIBERTAD', 'ASCOPE'),
    ('MOCHE', 'LA LIBERTAD', 'PACASMAYO'),
    ('MOCHE', 'LA LIBERTAD', 'CHEPÉN')
) V(NombreRuta, NombreDepartamento, NombreProvincia)
INNER JOIN dbo.RutaTuristica R ON R.NombreRuta = V.NombreRuta
INNER JOIN dbo.Provincia P ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D ON D.IdDepartamento = P.IdDepartamento
    AND D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.RutaTuristicaProvincia RP
    WHERE RP.IdRutaTuristica = R.IdRutaTuristica AND RP.IdProvincia = P.IdProvincia
);
GO

/* Provincias que comprende la ruta DEL MAR A LOS ANDES. */
INSERT INTO dbo.RutaTuristicaProvincia (IdRutaTuristica, IdProvincia)
SELECT R.IdRutaTuristica, P.IdProvincia
FROM (VALUES
    ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'TRUJILLO'),
    ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'OTUZCO'),
    ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'SÁNCHEZ CARRIÓN'),
    ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'SANTIAGO DE CHUCO'),
    ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'JULCÁN')
) V(NombreRuta, NombreDepartamento, NombreProvincia)
INNER JOIN dbo.RutaTuristica R ON R.NombreRuta = V.NombreRuta
INNER JOIN dbo.Provincia P ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D ON D.IdDepartamento = P.IdDepartamento
    AND D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.RutaTuristicaProvincia RP
    WHERE RP.IdRutaTuristica = R.IdRutaTuristica AND RP.IdProvincia = P.IdProvincia
);
GO

/* Verificación del catálogo y sus provincias. */
SELECT R.IdRutaTuristica, R.NombreRuta, D.NombreDepartamento,
       P.IdProvincia, P.NombreProvincia, RP.Estado, RP.FechaRegistro
FROM dbo.RutaTuristica R
LEFT JOIN dbo.RutaTuristicaProvincia RP ON RP.IdRutaTuristica = R.IdRutaTuristica
LEFT JOIN dbo.Provincia P ON P.IdProvincia = RP.IdProvincia
LEFT JOIN dbo.Departamento D ON D.IdDepartamento = P.IdDepartamento
ORDER BY R.IdRutaTuristica, P.NombreProvincia;
GO

/* ============================================================================
   18. TRIGGERS
   ============================================================================ */
/* ============================================================================
   VERIFICACIONES DEL MODELO DE PADRONES Y VEHÍCULOS
   ============================================================================ */

SELECT
    P.IdPadron, TS.NombreTipoServicio, P.CodigoNuevo, P.IdEmpresa,
    E.RazonSocial, P.NumeroAutorizacion, P.FechaEmision,
    P.FechaVigencia, P.Estado, P.FechaCreacion
FROM dbo.PadronFlota P
INNER JOIN dbo.TipoServicio TS ON TS.IdTipoServicio = P.IdTipoServicio
INNER JOIN dbo.Empresa E ON E.IdEmpresa = P.IdEmpresa
ORDER BY E.RazonSocial, TS.NombreTipoServicio, P.CodigoNuevo;
GO

SELECT
    E.IdEmpresa, E.RazonSocial, TS.NombreTipoServicio,
    COUNT(P.IdPadron) AS TotalPadrones
FROM dbo.Empresa E
CROSS JOIN dbo.TipoServicio TS
LEFT JOIN dbo.PadronFlota P
    ON P.IdEmpresa = E.IdEmpresa AND P.IdTipoServicio = TS.IdTipoServicio
GROUP BY E.IdEmpresa, E.RazonSocial, TS.NombreTipoServicio
ORDER BY E.RazonSocial, TS.NombreTipoServicio;
GO

SELECT
    PV.IdPadronVehiculo, V.Placa, TS.NombreTipoServicio,
    P.CodigoNuevo, PV.FechaInicio, PV.FechaVencimiento, PV.EstadoAsignacion
FROM dbo.PadronVehiculo PV
INNER JOIN dbo.PadronFlota P ON P.IdPadron = PV.IdPadron
INNER JOIN dbo.TipoServicio TS ON TS.IdTipoServicio = P.IdTipoServicio
INNER JOIN dbo.Vehiculo V ON V.IdVehiculo = PV.IdVehiculo
WHERE PV.EstadoAsignacion = 'ACTIVO'
ORDER BY V.Placa;
GO

SELECT *
FROM dbo.vw_HistorialVehiculo
ORDER BY FechaMovimiento DESC;
GO

SELECT name AS Procedimiento
FROM sys.procedures
WHERE name IN ('SP_AsignarVehiculoPadron', 'SP_DarBajaVehiculoPadron');
GO


/* --------------------------------------------------------------------------
   Actualización automática de FechaActualizacion de Empresa
   -------------------------------------------------------------------------- */

CREATE TRIGGER dbo.TR_Empresa_Update
ON dbo.Empresa
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE E
    SET FechaActualizacion = GETDATE()
    FROM dbo.Empresa E
    INNER JOIN inserted I
        ON E.IdEmpresa = I.IdEmpresa;
END;
GO


/* --------------------------------------------------------------------------
   Actualización automática de FechaActualizacion de CodigoEmpresa
   -------------------------------------------------------------------------- */

CREATE TRIGGER dbo.TR_CodigoEmpresa_Update
ON dbo.CodigoEmpresa
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE C
    SET FechaActualizacion = GETDATE()
    FROM dbo.CodigoEmpresa C
    INNER JOIN inserted I
        ON C.IdCodigoEmpresa = I.IdCodigoEmpresa;
END;
GO


/* ============================================================================
   REGLA PRINCIPAL DE ESTADO DE EMPRESA
   ============================================================================ */

CREATE TRIGGER dbo.TR_EstadoEmpresa
ON dbo.CodigoEmpresa
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH EmpresasAfectadas AS
    (
        SELECT IdEmpresa
        FROM inserted

        UNION

        SELECT IdEmpresa
        FROM deleted
    )
    UPDATE E
    SET Estado =
        CASE

            WHEN EXISTS
            (
                SELECT 1
                FROM dbo.CodigoEmpresa CE

                INNER JOIN dbo.Condicion C
                    ON C.IdCondicion = CE.IdCondicion

                WHERE CE.IdEmpresa = E.IdEmpresa

                  AND CE.Estado = 1

                  AND C.NombreCondicion = 'VIGENTE'
            )

            THEN 1

            ELSE 0

        END

    FROM dbo.Empresa E

    INNER JOIN EmpresasAfectadas EA
        ON EA.IdEmpresa = E.IdEmpresa;
END;
GO


/* --------------------------------------------------------------------------
   Actualización automática de Usuario
   -------------------------------------------------------------------------- */

CREATE TRIGGER dbo.TR_Usuario_Update
ON dbo.Usuario
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE U
    SET FechaActualizacion = GETDATE()
    FROM dbo.Usuario U
    INNER JOIN inserted I
        ON U.IdUsuario = I.IdUsuario;
END;
GO


/* ============================================================================
   19. LOGIN Y USUARIO DE APLICACIÓN
   ============================================================================ */

USE master;
GO


IF NOT EXISTS
(
    SELECT 1
    FROM sys.server_principals
    WHERE name = 'app_systproces'
)
BEGIN

    CREATE LOGIN app_systproces

    WITH PASSWORD = 'SystProces@2026',

         CHECK_POLICY = ON,

         CHECK_EXPIRATION = OFF,

         DEFAULT_DATABASE = SystProces;

END;
GO


USE SystProces;
GO


IF NOT EXISTS
(
    SELECT 1
    FROM sys.database_principals
    WHERE name = 'app_systproces'
)
BEGIN

    CREATE USER app_systproces
    FOR LOGIN app_systproces
    WITH DEFAULT_SCHEMA = dbo;

END;
GO


IF NOT EXISTS
(
    SELECT 1
    FROM sys.database_principals
    WHERE name = 'rol_systproces_crud'
)
BEGIN

    CREATE ROLE rol_systproces_crud;

END;
GO


GRANT SELECT,
      INSERT,
      UPDATE,
      DELETE,
      EXECUTE
TO rol_systproces_crud;
GO


IF NOT EXISTS
(
    SELECT 1
    FROM sys.database_role_members DRM

    INNER JOIN sys.database_principals R
        ON DRM.role_principal_id = R.principal_id

    INNER JOIN sys.database_principals U
        ON DRM.member_principal_id = U.principal_id

    WHERE R.name = 'rol_systproces_crud'

      AND U.name = 'app_systproces'
)
BEGIN

    ALTER ROLE rol_systproces_crud
    ADD MEMBER app_systproces;

END;
GO

/* ============================================================================
   CONTROL MENSUAL DE CONSULTAS APISPERU
   Un solo registro que se actualiza mensualmente.
   ============================================================================ */


    CREATE TABLE dbo.ControlConsultasAPI
    (
        Periodo CHAR(6) NOT NULL PRIMARY KEY,
        TotalConsultas INT NOT NULL
            CONSTRAINT DF_ControlConsultasAPI_Total DEFAULT (0),
        FechaActualizacion DATETIME2 NOT NULL
            CONSTRAINT DF_ControlConsultasAPI_Fecha
            DEFAULT (SYSDATETIME()),

        CONSTRAINT CK_ControlConsultasAPI_Total
            CHECK (TotalConsultas >= 0)
    );
GO

-- Inspeccionar los consumos registrados
SELECT
    Periodo,
    TotalConsultas,
    FechaActualizacion
FROM dbo.ControlConsultasAPI
ORDER BY Periodo DESC;
GO


/* ============================================================================
   20. VERIFICACIÓN FINAL
   =========
USE SystProces;
GO=================================================================== */



/* --------------------------------------------------------------------------
   Tablas existentes
   -------------------------------------------------------------------------- */

SELECT
    name AS Tabla
FROM sys.tables
WHERE is_ms_shipped = 0
ORDER BY name;
GO

/* --------------------------------------------------------------------------
   Conteo de registros
   -------------------------------------------------------------------------- */

SELECT
    'Departamento' AS Tabla,
    COUNT(*) AS Registros
FROM dbo.Departamento

UNION ALL

SELECT
    'Provincia',
    COUNT(*)
FROM dbo.Provincia

UNION ALL

SELECT
    'Distrito',
    COUNT(*)
FROM dbo.Distrito

UNION ALL

SELECT
    'TipoServicio',
    COUNT(*)
FROM dbo.TipoServicio

UNION ALL

SELECT
    'Condicion',
    COUNT(*)
FROM dbo.Condicion

UNION ALL

SELECT
    'CondicionTarjeta',
    COUNT(*)
FROM dbo.CondicionTarjeta

UNION ALL

SELECT
    'TipoErrorImpresion',
    COUNT(*)
FROM dbo.TipoErrorImpresion

UNION ALL

SELECT
    'Empresa',
    COUNT(*)
FROM dbo.Empresa

UNION ALL

SELECT
    'CodigoEmpresa',
    COUNT(*)
FROM dbo.CodigoEmpresa

UNION ALL

SELECT
    'TarjetaTUC',
    COUNT(*)
FROM dbo.TarjetaTUC

UNION ALL

SELECT
    'Rol',
    COUNT(*)
FROM dbo.Rol

UNION ALL

SELECT
    'Usuario',
    COUNT(*)
FROM dbo.Usuario

UNION ALL

SELECT
    'PermisoModulo',
    COUNT(*)
FROM dbo.PermisoModulo

UNION ALL

SELECT
    'TipoObservacion',
    COUNT(*)
FROM dbo.TipoObservacion

UNION ALL

SELECT
    'Observado',
    COUNT(*)
FROM dbo.Observado

UNION ALL

SELECT
    'BajaNomina',
    COUNT(*)
FROM dbo.BajaNomina

UNION ALL

SELECT
    'PlantillaDetalle',
    COUNT(*)
FROM dbo.PlantillaDetalle

UNION ALL

SELECT
    'PadronFlota',
    COUNT(*)
FROM dbo.PadronFlota

UNION ALL

SELECT
    'PadronVehiculo',
    COUNT(*)
FROM dbo.PadronVehiculo

UNION ALL

SELECT
    'HistorialVehiculo',
    COUNT(*)
FROM dbo.HistorialVehiculo

GO

SELECT
    R.NombreRol,
    COUNT(PM.IdPermiso) AS TotalModulos,
    SUM(CAST(PM.PuedeVer AS INT)) AS ModulosVisibles,
    SUM(CAST(PM.PuedeCrear AS INT)) AS ModulosConCreacion,
    SUM(CAST(PM.PuedeEditar AS INT)) AS ModulosConEdicion
FROM dbo.Rol AS R
LEFT JOIN dbo.PermisoModulo AS PM
    ON PM.IdRol = R.IdRol
WHERE R.NombreRol IN
(
    'ADMINISTRADOR',
    'SOPORTE',
    'OPERARIOS',
    'PRACTICANTES'
)
GROUP BY R.NombreRol
ORDER BY R.NombreRol;
/* ============================================================================
   21. VERIFICAR ÍNDICES DE TELÉFONO
   ============================================================================ */

SELECT
    I.name AS Indice,
    OBJECT_NAME(IC.object_id) AS Tabla,
    COL_NAME(IC.object_id, IC.column_id) AS Columna
FROM sys.index_columns IC
INNER JOIN sys.indexes I
    ON I.object_id = IC.object_id
   AND I.index_id = IC.index_id
WHERE I.name IN
(
    'UX_Empresa_Telefono'
)
ORDER BY
    I.name;
GO

/* ============================================================================
   22. VERIFICAR DUPLICADOS DE TELÉFONO
   ============================================================================ */

SELECT
    Telefono,
    COUNT(*) AS Cantidad
FROM dbo.Empresa
WHERE Telefono IS NOT NULL
GROUP BY Telefono
HAVING COUNT(*) > 1;
GO
/* ============================================================================
   23. VERIFICAR DUPLICADOS DE CELULAR
   ============================================================================ */

SELECT
    LTRIM(RTRIM(S.value)) AS Celular,
    COUNT(*) AS Cantidad
FROM dbo.Empresa E
CROSS APPLY STRING_SPLIT(E.Celular, ',') S
WHERE E.Celular IS NOT NULL
  AND LTRIM(RTRIM(S.value)) <> ''
GROUP BY
    LTRIM(RTRIM(S.value))
HAVING COUNT(*) > 1
ORDER BY Cantidad DESC, Celular;
GO

/* ============================================================================
   24. VERIFICAR JERARQUÍA GEOGRÁFICA
   ============================================================================ */

SELECT
    D.IdDepartamento,
    D.NombreDepartamento,
    P.IdProvincia,
    P.NombreProvincia,
    COUNT(DI.IdDistrito) AS CantidadDistritos
FROM dbo.Departamento D
LEFT JOIN dbo.Provincia P
    ON P.IdDepartamento = D.IdDepartamento
LEFT JOIN dbo.Distrito DI
    ON DI.IdProvincia = P.IdProvincia
GROUP BY
    D.IdDepartamento,
    D.NombreDepartamento,
    P.IdProvincia,
    P.NombreProvincia
ORDER BY
    D.NombreDepartamento,
    P.NombreProvincia;
GO

/* ============================================================================
   25. VERIFICAR EMPRESAS Y SU UBICACIÓN
   ============================================================================ */

SELECT
    E.IdEmpresa,
    E.RUC,
    E.RazonSocial,
    E.NombreComercial,
    E.Telefono,
    E.Celular,

    D.IdDepartamento,
    D.NombreDepartamento,

    P.IdProvincia,
    P.NombreProvincia,

    DI.IdDistrito,
    DI.NombreDistrito,

    E.IdCondicion,
    C.NombreCondicion AS CondicionEmpresa,

    E.Estado

FROM dbo.Empresa E

LEFT JOIN dbo.Distrito DI
    ON DI.IdDistrito = E.IdDistrito

LEFT JOIN dbo.Provincia P
    ON P.IdProvincia = DI.IdProvincia

LEFT JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento

LEFT JOIN dbo.Condicion C
    ON C.IdCondicion = E.IdCondicion

ORDER BY
    E.RazonSocial;
GO


/* ============================================================================
   26. VERIFICAR ESTADO DE EMPRESA SEGÚN SUS CÓDIGOS
   ============================================================================ */

SELECT
    E.IdEmpresa,
    E.RazonSocial,

    E.Estado AS EstadoEmpresa,

    CE.IdCodigoEmpresa,
    CE.NuevoCodigo,
    CE.Estado AS EstadoCodigo,

    C.NombreCondicion,

    CASE
        WHEN CE.Estado = 1
             AND C.NombreCondicion = 'VIGENTE'
        THEN 'CUENTA COMO VIGENTE'
        ELSE 'NO CUENTA COMO VIGENTE'
    END AS Evaluacion

FROM dbo.Empresa E

LEFT JOIN dbo.CodigoEmpresa CE
    ON CE.IdEmpresa = E.IdEmpresa

LEFT JOIN dbo.Condicion C
    ON C.IdCondicion = CE.IdCondicion

ORDER BY
    E.RazonSocial,
    CE.IdCodigoEmpresa;
GO

/* ============================================================================
   28. MENSAJE FINAL
   ============================================================================ */

PRINT '==============================================================';
PRINT 'SystProces creada correctamente.';
PRINT '==============================================================';
GO      