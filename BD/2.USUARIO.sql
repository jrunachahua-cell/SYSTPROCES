USE SystProces;
GO


BEGIN TRY
    BEGIN TRANSACTION;

    -- =============================================
    -- VALIDAR ROLES
    -- =============================================

    IF EXISTS (
        SELECT 1
        FROM (VALUES (1), (3), (4)) R(IdRol)
        WHERE NOT EXISTS (
            SELECT 1
            FROM dbo.Rol
            WHERE IdRol = R.IdRol
        )
    )
    BEGIN
        THROW 50001, 'Uno o varios roles no existen.', 1;
    END;

    -- =============================================
    -- INSERTAR USUARIOS
    -- Contraseña de todos: 1234
    -- Hash bcrypt individual por usuario
    -- =============================================

    DECLARE @Usuarios TABLE (
        Usuario VARCHAR(50),
        PasswordHash VARCHAR(255),
        Nombres VARCHAR(150),
        Apellidos VARCHAR(150),
        DNI CHAR(8),
        Correo VARCHAR(150),
        IdRol INT
    );

    INSERT INTO @Usuarios VALUES
    (
        'ALEX',
        '$2y$12$MSpXd4dGRoq7Z5lOsjlJiOOX.Olhy3j9YIHLjIOLqTqopF1n/9Z/C',
        'Nombre1',
        'Apellido1',
        '70000001',
        'alex@example.com',
        3
    ),
    (
        'CARLOS',
        '$2y$12$kfUFzHtA0.CSaduHDJaJaeS3TVVGiDWl6C.gGlVYQfnSToJwUWtjG',
        'Nombre2',
        'Apellido2',
        '70000002',
        'carlos@example.com',
        3
    ),
    (
        'DEYBI',
        '$2y$12$ULoR.acvwXEp.dZ7./o3qO3ehY3gQC4v0hSml5RB4sVXlZBBLOWXa',
        'Nombre3',
        'Apellido3',
        '70000003',
        'deybi@example.com',
        3
    ),
    (
        'ERICK',
        '$2y$12$Rhq4NSVIzF1j3gDQL61o1eLovNQlqL1.fccjv16W7ySdCj5xNxOby',
        'Nombre4',
        'Apellido4',
        '70000004',
        'erick@example.com',
        4
    ),
    (
        'JAN',
        '$2y$12$Y2S5sDgkEk7jinXR3Z573urhdXp.xjKxb1RnpkLiannUGLz4IhrO.',
        'Jan Felix',
        'Runachahua Sanchez',
        '70426896',
        'jrunachahua@ucvvirtual.edu.pe',
        4
    ),
    (
        'JORGE',
        '$2y$12$eu3I5GAj54TLYKBT2zi7nuGpxOL/DErPDxV7KExxqyHx/2RcOBuFW',
        'Nombre5',
        'Apellido5',
        '70000005',
        'jorge@example.com',
        3
    ),
    (
        'KEVIN',
        '$2y$12$OSZrbv0LFWF7Yc36yNCPieh605.NHyqybRvyXQAZyKdYNC9H/ED7.',
        'Nombre6',
        'Apellido6',
        '70000006',
        'kevin@example.com',
        1
    ),
    (
        'SINDY',
        '$2y$12$PFC4Zh5nezgFFpPKXtvgI.h0ZuBIR2m8Nt55F6gMhhtx18.xzyk1a',
        'Nombre7',
        'Apellido7',
        '70000007',
        'sindy@example.com',
        3
    );

    -- =============================================
    -- EVITAR DUPLICADOS
    -- =============================================

    IF EXISTS (
        SELECT 1
        FROM @Usuarios N
        INNER JOIN dbo.Usuario U
            ON U.Usuario = N.Usuario
            OR U.DNI = N.DNI
    )
    BEGIN
        THROW 50002,
        'Ya existe un usuario o DNI registrado.',
        1;
    END;

    -- =============================================
    -- INSERTAR EN TABLA REAL
    -- =============================================

    INSERT INTO dbo.Usuario
    (
        Usuario,
        PasswordHash,
        Nombres,
        Apellidos,
        DNI,
        Correo,
        IdRol
    )
    SELECT
        Usuario,
        PasswordHash,
        Nombres,
        Apellidos,
        DNI,
        Correo,
        IdRol
    FROM @Usuarios;

    COMMIT TRANSACTION;

    PRINT 'Los 8 usuarios fueron registrados correctamente.';

    -- =============================================
    -- CONSULTAR USUARIOS REGISTRADOS
    -- =============================================

    SELECT
        U.IdUsuario,
        U.Usuario,
        U.Nombres,
        U.Apellidos,
        U.DNI,
        U.Correo,
        U.IdRol,
        U.Estado,
        U.FechaRegistro
    FROM dbo.Usuario U
    WHERE U.Usuario IN (
        'ALEX',
        'CARLOS',
        'DEYBI',
        'ERICK',
        'JAN',
        'JORGE',
        'KEVIN',
        'SINDY'
    )
    ORDER BY U.IdUsuario;

END TRY
BEGIN CATCH

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;

END CATCH;
