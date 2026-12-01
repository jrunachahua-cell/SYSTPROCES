USE SystProces;
GO
/* ============================================================
   DEPARTAMENTOS
   ============================================================ */

INSERT INTO dbo.Departamento
(
    NombreDepartamento
)
SELECT V.NombreDepartamento
FROM
(
    VALUES
        ('LA LIBERTAD'),
        ('LIMA')
) V(NombreDepartamento)
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Departamento D
    WHERE D.NombreDepartamento = V.NombreDepartamento
);
GO


/* ============================================================
   PROVINCIAS DE LA LIBERTAD
   ============================================================ */

INSERT INTO dbo.Provincia
(
    IdDepartamento,
    NombreProvincia
)
SELECT
    D.IdDepartamento,
    V.NombreProvincia
FROM
(
    VALUES
        ('LA LIBERTAD', 'TRUJILLO'),
        ('LA LIBERTAD', 'ASCOPE'),
        ('LA LIBERTAD', 'BOLÍVAR'),
        ('LA LIBERTAD', 'CHEPÉN'),
        ('LA LIBERTAD', 'JULCÁN'),
        ('LA LIBERTAD', 'OTUZCO'),
        ('LA LIBERTAD', 'PACASMAYO'),
        ('LA LIBERTAD', 'PATAZ'),
        ('LA LIBERTAD', 'SÁNCHEZ CARRIÓN'),
        ('LA LIBERTAD', 'SANTIAGO DE CHUCO'),
        ('LA LIBERTAD', 'GRAN CHIMÚ'),
        ('LA LIBERTAD', 'VIRÚ')
) V(NombreDepartamento, NombreProvincia)
INNER JOIN dbo.Departamento D
    ON D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Provincia P
    WHERE P.IdDepartamento = D.IdDepartamento
      AND P.NombreProvincia = V.NombreProvincia
);
GO
/* ============================================================
   PROVINCIAS DE LIMA
   ============================================================ */

INSERT INTO dbo.Provincia
(
    IdDepartamento,
    NombreProvincia
)
SELECT
    D.IdDepartamento,
    V.NombreProvincia
FROM
(
    VALUES
        ('LIMA', 'LIMA'),
        ('LIMA', 'BARRANCA'),
        ('LIMA', 'CAJATAMBO'),
        ('LIMA', 'CANTA'),
        ('LIMA', 'CAÑETE'),
        ('LIMA', 'HUARAL'),
        ('LIMA', 'HUAROCHIRÍ'),
        ('LIMA', 'HUAURA'),
        ('LIMA', 'OYÓN'),
        ('LIMA', 'YAUYOS')
) V(NombreDepartamento, NombreProvincia)
INNER JOIN dbo.Departamento D
    ON D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Provincia P
    WHERE P.IdDepartamento = D.IdDepartamento
      AND P.NombreProvincia = V.NombreProvincia
);
GO
/* ============================================================
   DISTRITOS DE LA LIBERTAD
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES

        /* TRUJILLO */
        ('TRUJILLO', 'TRUJILLO'),
        ('TRUJILLO', 'EL PORVENIR'),
        ('TRUJILLO', 'FLORENCIA DE MORA'),
        ('TRUJILLO', 'HUANCHACO'),
        ('TRUJILLO', 'LA ESPERANZA'),
        ('TRUJILLO', 'LAREDO'),
        ('TRUJILLO', 'MOCHE'),
        ('TRUJILLO', 'POROTO'),
        ('TRUJILLO', 'SALAVERRY'),
        ('TRUJILLO', 'SIMBAL'),
        ('TRUJILLO', 'VÍCTOR LARCO HERRERA'),

        /* ASCOPE */
        ('ASCOPE', 'ASCOPE'),
        ('ASCOPE', 'CHICAMA'),
        ('ASCOPE', 'CHOCOPE'),
        ('ASCOPE', 'SANTIAGO DE CAO'),
        ('ASCOPE', 'MAGDALENA DE CAO'),
        ('ASCOPE', 'PAIJÁN'),
        ('ASCOPE', 'RÁZURI'),
        ('ASCOPE', 'CASA GRANDE'),

        /* BOLÍVAR */
        ('BOLÍVAR', 'BOLÍVAR'),
        ('BOLÍVAR', 'BAMBAMARCA'),
        ('BOLÍVAR', 'CONDORMARCA'),
        ('BOLÍVAR', 'LONGOTEA'),
        ('BOLÍVAR', 'UCHUMARCA'),
        ('BOLÍVAR', 'UCUNCHA'),

        /* CHEPÉN */
        ('CHEPÉN', 'CHEPÉN'),
        ('CHEPÉN', 'PACANGA'),
        ('CHEPÉN', 'PUEBLO NUEVO'),

        /* JULCÁN */
        ('JULCÁN', 'JULCÁN'),
        ('JULCÁN', 'CALAMARCA'),
        ('JULCÁN', 'CARABAMBA'),
        ('JULCÁN', 'HUASO'),

        /* OTUZCO */
        ('OTUZCO', 'OTUZCO'),
        ('OTUZCO', 'AGALLPAMPA'),
        ('OTUZCO', 'CHARAT'),
        ('OTUZCO', 'HUARANCHAL'),
        ('OTUZCO', 'LA CUESTA'),
        ('OTUZCO', 'MACHE'),
        ('OTUZCO', 'PARANDAY'),
        ('OTUZCO', 'SALPO'),
        ('OTUZCO', 'SINSICAP'),
        ('OTUZCO', 'USQUIL'),

        /* PACASMAYO */
        ('PACASMAYO', 'SAN PEDRO DE LLOC'),
        ('PACASMAYO', 'GUADALUPE'),
        ('PACASMAYO', 'JEQUETEPEQUE'),
        ('PACASMAYO', 'PACASMAYO'),
        ('PACASMAYO', 'SAN JOSÉ'),

        /* PATAZ */
        ('PATAZ', 'TAYABAMBA'),
        ('PATAZ', 'BULDIBUYO'),
        ('PATAZ', 'CHILLIA'),
        ('PATAZ', 'HUANCASPATA'),
        ('PATAZ', 'HUAYLILLAS'),
        ('PATAZ', 'HUAYO'),
        ('PATAZ', 'ONGÓN'),
        ('PATAZ', 'PARCOY'),
        ('PATAZ', 'PATAZ'),
        ('PATAZ', 'PIAS'),
        ('PATAZ', 'SANTIAGO DE CHALLAS'),
        ('PATAZ', 'TAURIJA'),
        ('PATAZ', 'URPAY'),

        /* SÁNCHEZ CARRIÓN */
        ('SÁNCHEZ CARRIÓN', 'HUAMACHUCO'),
        ('SÁNCHEZ CARRIÓN', 'CHUGAY'),
        ('SÁNCHEZ CARRIÓN', 'COCHORCO'),
        ('SÁNCHEZ CARRIÓN', 'CURGOS'),
        ('SÁNCHEZ CARRIÓN', 'MARCABAL'),
        ('SÁNCHEZ CARRIÓN', 'SANAGORÁN'),
        ('SÁNCHEZ CARRIÓN', 'SARÍN'),
        ('SÁNCHEZ CARRIÓN', 'SARTIMBAMBA'),

        /* SANTIAGO DE CHUCO */
        ('SANTIAGO DE CHUCO', 'SANTIAGO DE CHUCO'),
        ('SANTIAGO DE CHUCO', 'ANGASMARCA'),
        ('SANTIAGO DE CHUCO', 'CACHICADÁN'),
        ('SANTIAGO DE CHUCO', 'MOLLEBAMBA'),
        ('SANTIAGO DE CHUCO', 'MOLLEPATA'),
        ('SANTIAGO DE CHUCO', 'QUIRUVILCA'),
        ('SANTIAGO DE CHUCO', 'SANTA CRUZ DE CHUCA'),
        ('SANTIAGO DE CHUCO', 'SITABAMBA'),

        /* GRAN CHIMÚ */
        ('GRAN CHIMÚ', 'CASCAS'),
        ('GRAN CHIMÚ', 'LUCMA'),
        ('GRAN CHIMÚ', 'MARMOT'),
        ('GRAN CHIMÚ', 'SAYAPULLO'),

        /* VIRÚ */
        ('VIRÚ', 'VIRÚ'),
        ('VIRÚ', 'CHAO'),
        ('VIRÚ', 'GUADALUPITO')

) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LA LIBERTAD'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   DISTRITOS DE LIMA METROPOLITANA
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES

        ('LIMA', 'LIMA'),
        ('LIMA', 'ANCON'),
        ('LIMA', 'ATE'),
        ('LIMA', 'BARRANCO'),
        ('LIMA', 'BREÑA'),
        ('LIMA', 'CARABAYLLO'),
        ('LIMA', 'CHACLACAYO'),
        ('LIMA', 'CHORRILLOS'),
        ('LIMA', 'CIENEGUILLA'),
        ('LIMA', 'COMAS'),
        ('LIMA', 'EL AGUSTINO'),
        ('LIMA', 'INDEPENDENCIA'),
        ('LIMA', 'JESÚS MARÍA'),
        ('LIMA', 'LA MOLINA'),
        ('LIMA', 'LA VICTORIA'),
        ('LIMA', 'LINCE'),
        ('LIMA', 'LOS OLIVOS'),
        ('LIMA', 'LURIGANCHO'),
        ('LIMA', 'LURÍN'),
        ('LIMA', 'MAGDALENA DEL MAR'),
        ('LIMA', 'PUEBLO LIBRE'),
        ('LIMA', 'MIRAFLORES'),
        ('LIMA', 'PACHACÁMAC'),
        ('LIMA', 'PUCUSANA'),
        ('LIMA', 'PUENTE PIEDRA'),
        ('LIMA', 'PUNTA HERMOSA'),
        ('LIMA', 'PUNTA NEGRA'),
        ('LIMA', 'RÍMAC'),
        ('LIMA', 'SAN BARTOLO'),
        ('LIMA', 'SAN BORJA'),
        ('LIMA', 'SAN ISIDRO'),
        ('LIMA', 'SAN JUAN DE LURIGANCHO'),
        ('LIMA', 'SAN JUAN DE MIRAFLORES'),
        ('LIMA', 'SAN LUIS'),
        ('LIMA', 'SAN MARTÍN DE PORRES'),
        ('LIMA', 'SAN MIGUEL'),
        ('LIMA', 'SANTA ANITA'),
        ('LIMA', 'SANTA MARÍA DEL MAR'),
        ('LIMA', 'SANTA ROSA'),
        ('LIMA', 'SANTIAGO DE SURCO'),
        ('LIMA', 'SURQUILLO'),
        ('LIMA', 'VILLA EL SALVADOR'),
        ('LIMA', 'VILLA MARÍA DEL TRIUNFO')

) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO
/* ============================================================
   DISTRITOS DE LIMA - PROVINCIAS RESTANTES
   TOTAL ADICIONAL: 128 DISTRITOS

   Lima Metropolitana ya contiene los 43 distritos
   de la provincia de Lima.
   ============================================================ */


/* ============================================================
   BARRANCA - 5 DISTRITOS
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        ('BARRANCA', 'BARRANCA'),
        ('BARRANCA', 'PARAMONGA'),
        ('BARRANCA', 'PATIVILCA'),
        ('BARRANCA', 'SUPE'),
        ('BARRANCA', 'SUPE PUERTO')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   CAJATAMBO - 5 DISTRITOS
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        ('CAJATAMBO', 'CAJATAMBO'),
        ('CAJATAMBO', 'COPA'),
        ('CAJATAMBO', 'GORGOR'),
        ('CAJATAMBO', 'HUANCAPÓN'),
        ('CAJATAMBO', 'MANÁS')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   CANTA - 7 DISTRITOS
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        ('CANTA', 'CANTA'),
        ('CANTA', 'ARAHUAY'),
        ('CANTA', 'HUAMANTANGA'),
        ('CANTA', 'HUAROS'),
        ('CANTA', 'LACHAQUI'),
        ('CANTA', 'SAN BUENAVENTURA'),
        ('CANTA', 'SANTA ROSA DE QUIVES')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   CAÑETE - 16 DISTRITOS
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        ('CAÑETE', 'SAN VICENTE DE CAÑETE'),
        ('CAÑETE', 'ASIA'),
        ('CAÑETE', 'CALANGO'),
        ('CAÑETE', 'CERRO AZUL'),
        ('CAÑETE', 'CHILCA'),
        ('CAÑETE', 'COAYLLO'),
        ('CAÑETE', 'IMPERIAL'),
        ('CAÑETE', 'LUNAHUANÁ'),
        ('CAÑETE', 'MALA'),
        ('CAÑETE', 'NUEVO IMPERIAL'),
        ('CAÑETE', 'PACARÁN'),
        ('CAÑETE', 'QUILMANÁ'),
        ('CAÑETE', 'SAN ANTONIO'),
        ('CAÑETE', 'SAN LUIS'),
        ('CAÑETE', 'SANTA CRUZ DE FLORES'),
        ('CAÑETE', 'ZUÑIGA')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   HUARAL - 12 DISTRITOS
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        ('HUARAL', 'HUARAL'),
        ('HUARAL', 'ATAVILLOS ALTO'),
        ('HUARAL', 'ATAVILLOS BAJO'),
        ('HUARAL', 'AUCALLAMA'),
        ('HUARAL', 'CHANCAY'),
        ('HUARAL', 'IHUARÍ'),
        ('HUARAL', 'LAMPIÁN'),
        ('HUARAL', 'PACARAOS'),
        ('HUARAL', 'SAN MIGUEL DE ACOS'),
        ('HUARAL', 'SANTA CRUZ DE ANDAMARCA'),
        ('HUARAL', 'SUMBILCA'),
        ('HUARAL', 'VEINTISIETE DE NOVIEMBRE')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   HUAROCHIRÍ - 32 DISTRITOS
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        ('HUAROCHIRÍ', 'MATUCANA'),
        ('HUAROCHIRÍ', 'ANTIOQUIA'),
        ('HUAROCHIRÍ', 'CALLAHUANCA'),
        ('HUAROCHIRÍ', 'CARAMPOMA'),
        ('HUAROCHIRÍ', 'CHICLA'),
        ('HUAROCHIRÍ', 'CUENCA'),
        ('HUAROCHIRÍ', 'HUACHUPAMPA'),
        ('HUAROCHIRÍ', 'HUANZA'),
        ('HUAROCHIRÍ', 'HUAROCHIRÍ'),
        ('HUAROCHIRÍ', 'LAHUAYTAMBO'),
        ('HUAROCHIRÍ', 'LANGA'),
        ('HUAROCHIRÍ', 'LARAOS'),
        ('HUAROCHIRÍ', 'MARIATANA'),
        ('HUAROCHIRÍ', 'RICARDO PALMA'),
        ('HUAROCHIRÍ', 'SAN ANDRÉS DE TUPICOCHA'),
        ('HUAROCHIRÍ', 'SAN ANTONIO'),
        ('HUAROCHIRÍ', 'SAN BARTOLOMÉ'),
        ('HUAROCHIRÍ', 'SAN DAMIÁN'),
        ('HUAROCHIRÍ', 'SAN JUAN DE IRIS'),
        ('HUAROCHIRÍ', 'SAN JUAN DE TANTARANCHE'),
        ('HUAROCHIRÍ', 'SAN LORENZO DE QUINTI'),
        ('HUAROCHIRÍ', 'SAN MATEO'),
        ('HUAROCHIRÍ', 'SAN MATEO DE OTAO'),
        ('HUAROCHIRÍ', 'SAN PEDRO DE CASTA'),
        ('HUAROCHIRÍ', 'SAN PEDRO DE HUANCAYRE'),
        ('HUAROCHIRÍ', 'SANGALLAYA'),
        ('HUAROCHIRÍ', 'SANTIAGO DE ANCHUCAYA'),
        ('HUAROCHIRÍ', 'SANTIAGO DE TUNA'),
        ('HUAROCHIRÍ', 'SANTO DOMINGO DE LOS OLLEROS'),
        ('HUAROCHIRÍ', 'SURCO'),
        ('HUAROCHIRÍ', 'COCACHACRA'),
        ('HUAROCHIRÍ', 'SANTA EULALIA')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   HUAURA - 12 DISTRITOS
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        ('HUAURA', 'HUACHO'),
        ('HUAURA', 'ÁMBAR'),
        ('HUAURA', 'CALETA DE CARQUÍN'),
        ('HUAURA', 'CHECRAS'),
        ('HUAURA', 'HUALMAY'),
        ('HUAURA', 'HUAURA'),
        ('HUAURA', 'LEONCIO PRADO'),
        ('HUAURA', 'PACCHO'),
        ('HUAURA', 'SANTA LEONOR'),
        ('HUAURA', 'SANTA MARÍA'),
        ('HUAURA', 'SAYÁN'),
        ('HUAURA', 'VEGUETA')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   OYÓN - 6 DISTRITOS
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        ('OYÓN', 'OYÓN'),
        ('OYÓN', 'ANDAJES'),
        ('OYÓN', 'CAUJUL'),
        ('OYÓN', 'COCHAMARCA'),
        ('OYÓN', 'NAVÁN'),
        ('OYÓN', 'PACHANGARA')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   YAUYOS - 33 DISTRITOS
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        ('YAUYOS', 'YAUYOS'),
        ('YAUYOS', 'ALIS'),
        ('YAUYOS', 'AYAUCA'),
        ('YAUYOS', 'AYAVIRI'),
        ('YAUYOS', 'AZÁNGARO'),
        ('YAUYOS', 'CACRA'),
        ('YAUYOS', 'CARANIA'),
        ('YAUYOS', 'CATAHUASI'),
        ('YAUYOS', 'CHOCOS'),
        ('YAUYOS', 'COCHAS'),
        ('YAUYOS', 'COLONIA'),
        ('YAUYOS', 'HONGOS'),
        ('YAUYOS', 'HUAMPARA'),
        ('YAUYOS', 'HUANCAYA'),
        ('YAUYOS', 'HUANGÁSCAR'),
        ('YAUYOS', 'HUANTÁN'),
        ('YAUYOS', 'HUAÑEC'),
        ('YAUYOS', 'LARAOS'),
        ('YAUYOS', 'LINCHA'),
        ('YAUYOS', 'MADEÁN'),
        ('YAUYOS', 'MIRAFLORES'),
        ('YAUYOS', 'OMAS'),
        ('YAUYOS', 'PUTINZA'),
        ('YAUYOS', 'QUINCHES'),
        ('YAUYOS', 'QUINOCAY'),
        ('YAUYOS', 'SAN JOAQUÍN'),
        ('YAUYOS', 'SAN PEDRO DE PILAS'),
        ('YAUYOS', 'TANTA'),
        ('YAUYOS', 'TAURIPAMPA'),
        ('YAUYOS', 'TOMAS'),
        ('YAUYOS', 'TUPE'),
        ('YAUYOS', 'VIÑAC'),
        ('YAUYOS', 'VITIS')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LIMA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO
/* ============================================================
   DEPARTAMENTOS
   CAJAMARCA - LAMBAYEQUE - ÁNCASH - MOQUEGUA
   ============================================================ */

INSERT INTO dbo.Departamento
(
    NombreDepartamento
)
SELECT V.NombreDepartamento
FROM
(
    VALUES
        ('CAJAMARCA'),
        ('LAMBAYEQUE'),
        ('ÁNCASH'),
        ('MOQUEGUA')
) V(NombreDepartamento)
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Departamento D
    WHERE D.NombreDepartamento = V.NombreDepartamento
);
GO


/* ============================================================
   PROVINCIAS DE CAJAMARCA
   ============================================================ */

INSERT INTO dbo.Provincia
(
    IdDepartamento,
    NombreProvincia
)
SELECT
    D.IdDepartamento,
    V.NombreProvincia
FROM
(
    VALUES
        ('CAJAMARCA', 'CAJAMARCA'),
        ('CAJAMARCA', 'CAJABAMBA'),
        ('CAJAMARCA', 'CELENDÍN'),
        ('CAJAMARCA', 'CHOTA'),
        ('CAJAMARCA', 'CONTUMAZÁ'),
        ('CAJAMARCA', 'CUTERVO'),
        ('CAJAMARCA', 'HUALGAYOC'),
        ('CAJAMARCA', 'JAÉN'),
        ('CAJAMARCA', 'SAN IGNACIO'),
        ('CAJAMARCA', 'SAN MARCOS'),
        ('CAJAMARCA', 'SAN MIGUEL'),
        ('CAJAMARCA', 'SAN PABLO'),
        ('CAJAMARCA', 'SANTA CRUZ')
) V(NombreDepartamento, NombreProvincia)
INNER JOIN dbo.Departamento D
    ON D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Provincia P
    WHERE P.IdDepartamento = D.IdDepartamento
      AND P.NombreProvincia = V.NombreProvincia
);
GO


/* ============================================================
   PROVINCIAS DE LAMBAYEQUE
   ============================================================ */

INSERT INTO dbo.Provincia
(
    IdDepartamento,
    NombreProvincia
)
SELECT
    D.IdDepartamento,
    V.NombreProvincia
FROM
(
    VALUES
        ('LAMBAYEQUE', 'CHICLAYO'),
        ('LAMBAYEQUE', 'FERREÑAFE'),
        ('LAMBAYEQUE', 'LAMBAYEQUE')
) V(NombreDepartamento, NombreProvincia)
INNER JOIN dbo.Departamento D
    ON D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Provincia P
    WHERE P.IdDepartamento = D.IdDepartamento
      AND P.NombreProvincia = V.NombreProvincia
);
GO


/* ============================================================
   PROVINCIAS DE ÁNCASH
   ============================================================ */

INSERT INTO dbo.Provincia
(
    IdDepartamento,
    NombreProvincia
)
SELECT
    D.IdDepartamento,
    V.NombreProvincia
FROM
(
    VALUES
        ('ÁNCASH', 'AIJA'),
        ('ÁNCASH', 'ANTONIO RAYMONDI'),
        ('ÁNCASH', 'ASUNCIÓN'),
        ('ÁNCASH', 'BOLOGNESI'),
        ('ÁNCASH', 'CARHUAZ'),
        ('ÁNCASH', 'CARLOS FERMÍN FITZCARRALD'),
        ('ÁNCASH', 'CASMA'),
        ('ÁNCASH', 'CORONGO'),
        ('ÁNCASH', 'HUARAZ'),
        ('ÁNCASH', 'HUARI'),
        ('ÁNCASH', 'HUARMEY'),
        ('ÁNCASH', 'HUAYLAS'),
        ('ÁNCASH', 'MARISCAL LUZURIAGA'),
        ('ÁNCASH', 'OCROS'),
        ('ÁNCASH', 'PALLASCA'),
        ('ÁNCASH', 'POMABAMBA'),
        ('ÁNCASH', 'RECUAY'),
        ('ÁNCASH', 'SANTA'),
        ('ÁNCASH', 'SIHUAS'),
        ('ÁNCASH', 'YUNGAY')
) V(NombreDepartamento, NombreProvincia)
INNER JOIN dbo.Departamento D
    ON D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Provincia P
    WHERE P.IdDepartamento = D.IdDepartamento
      AND P.NombreProvincia = V.NombreProvincia
);
GO
/* ============================================================
   PROVINCIAS DE MONQUEGUA
   ============================================================ */

INSERT INTO dbo.Provincia
(
    IdDepartamento,
    NombreProvincia
)
SELECT
    D.IdDepartamento,
    V.NombreProvincia
FROM
(
    VALUES
        ('MOQUEGUA', 'MARISCAL NIETO'),
        ('MOQUEGUA', 'GENERAL SÁNCHEZ CERRO'),
        ('MOQUEGUA', 'ILO')
) V(NombreDepartamento, NombreProvincia)
INNER JOIN dbo.Departamento D
    ON D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Provincia P
    WHERE P.IdDepartamento = D.IdDepartamento
      AND P.NombreProvincia = V.NombreProvincia
);
GO

/* ============================================================
   DISTRITOS DE CAJAMARCA
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES

        /* CAJAMARCA - 12 */
        ('CAJAMARCA', 'CAJAMARCA'),
        ('CAJAMARCA', 'ASUNCIÓN'),
        ('CAJAMARCA', 'CHETILLA'),
        ('CAJAMARCA', 'COS PÁN'),
        ('CAJAMARCA', 'LA ENCAÑADA'),
        ('CAJAMARCA', 'JESÚS'),
        ('CAJAMARCA', 'LLACANORA'),
        ('CAJAMARCA', 'LOS BAÑOS DEL INCA'),
        ('CAJAMARCA', 'MAGDALENA'),
        ('CAJAMARCA', 'MATARA'),
        ('CAJAMARCA', 'NAMORA'),
        ('CAJAMARCA', 'SAN JUAN'),

        /* CAJABAMBA - 4 */
        ('CAJABAMBA', 'CAJABAMBA'),
        ('CAJABAMBA', 'CACHACHI'),
        ('CAJABAMBA', 'CONDEBAMBA'),
        ('CAJABAMBA', 'SITACOCHA'),

        /* CELENDÍN - 12 */
        ('CELENDÍN', 'CELENDÍN'),
        ('CELENDÍN', 'CHUMUCH'),
        ('CELENDÍN', 'CORTEGANA'),
        ('CELENDÍN', 'HUASMIN'),
        ('CELENDÍN', 'JORGE CHÁVEZ'),
        ('CELENDÍN', 'JOSÉ GÁLVEZ'),
        ('CELENDÍN', 'MIGUEL IGLESIAS'),
        ('CELENDÍN', 'OXAMARCA'),
        ('CELENDÍN', 'SOROCHUCO'),
        ('CELENDÍN', 'SUCRE'),
        ('CELENDÍN', 'UTCO'),
        ('CELENDÍN', 'LA LIBERTAD DE PALLÁN'),

        /* CHOTA - 19 */
        ('CHOTA', 'CHOTA'),
        ('CHOTA', 'ANGUÍA'),
        ('CHOTA', 'CHADÍN'),
        ('CHOTA', 'CHIGUIRIP'),
        ('CHOTA', 'CHIMBÁN'),
        ('CHOTA', 'CHOROPAMPA'),
        ('CHOTA', 'COCHABAMBA'),
        ('CHOTA', 'CONCHÁN'),
        ('CHOTA', 'HUAMBOS'),
        ('CHOTA', 'LAJAS'),
        ('CHOTA', 'LLAMA'),
        ('CHOTA', 'MIRACOSTA'),
        ('CHOTA', 'PACCHA'),
        ('CHOTA', 'PIÓN'),
        ('CHOTA', 'QUEROCOTO'),
        ('CHOTA', 'SAN JUAN DE LICUPIS'),
        ('CHOTA', 'TACABAMBA'),
        ('CHOTA', 'TOCMOCHE'),
        ('CHOTA', 'CHALAMARCA'),

        /* CONTUMAZÁ - 8 */
        ('CONTUMAZÁ', 'CONTUMAZÁ'),
        ('CONTUMAZÁ', 'CHILETE'),
        ('CONTUMAZÁ', 'CUPISNIQUE'),
        ('CONTUMAZÁ', 'GUZMANGO'),
        ('CONTUMAZÁ', 'SAN BENITO'),
        ('CONTUMAZÁ', 'SANTA CRUZ DE TOLEDO'),
        ('CONTUMAZÁ', 'TANTARICA'),
        ('CONTUMAZÁ', 'YONÁN'),

        /* CUTERVO - 15 */
        ('CUTERVO', 'CUTERVO'),
        ('CUTERVO', 'CALLAYUC'),
        ('CUTERVO', 'CHOROS'),
        ('CUTERVO', 'CUJILLO'),
        ('CUTERVO', 'LA RAMADA'),
        ('CUTERVO', 'PIMPINGOS'),
        ('CUTERVO', 'QUEROCOTILLO'),
        ('CUTERVO', 'SAN ANDRÉS DE CUTERVO'),
        ('CUTERVO', 'SAN JUAN DE CUTERVO'),
        ('CUTERVO', 'SAN LUIS DE LUCMA'),
        ('CUTERVO', 'SANTA CRUZ'),
        ('CUTERVO', 'SANTO DOMINGO DE LA CAPILLA'),
        ('CUTERVO', 'SANTO TOMÁS'),
        ('CUTERVO', 'SOCOTA'),
        ('CUTERVO', 'TORIBIO CASANOVA'),

        /* HUALGAYOC - 3 */
        ('HUALGAYOC', 'BAMBAMARCA'),
        ('HUALGAYOC', 'CHUGUR'),
        ('HUALGAYOC', 'HUALGAYOC'),

        /* JAÉN - 12 */
        ('JAÉN', 'JAÉN'),
        ('JAÉN', 'BELLAVISTA'),
        ('JAÉN', 'CHONTALI'),
        ('JAÉN', 'COLASAY'),
        ('JAÉN', 'HUABAL'),
        ('JAÉN', 'LAS PIRIAS'),
        ('JAÉN', 'POMAHUACA'),
        ('JAÉN', 'PUCARÁ'),
        ('JAÉN', 'SALLIQUE'),
        ('JAÉN', 'SAN FELIPE'),
        ('JAÉN', 'SAN JOSÉ DEL ALTO'),
        ('JAÉN', 'SANTA ROSA'),

        /* SAN IGNACIO - 7 */
        ('SAN IGNACIO', 'SAN IGNACIO'),
        ('SAN IGNACIO', 'CHIRINOS'),
        ('SAN IGNACIO', 'HUARANGO'),
        ('SAN IGNACIO', 'LA COIPA'),
        ('SAN IGNACIO', 'NAMBALLE'),
        ('SAN IGNACIO', 'SAN JOSÉ DE LOURDES'),
        ('SAN IGNACIO', 'TABACONAS'),

        /* SAN MARCOS - 7 */
        ('SAN MARCOS', 'PEDRO GÁLVEZ'),
        ('SAN MARCOS', 'CHANCAY'),
        ('SAN MARCOS', 'EDUARDO VILLANUEVA'),
        ('SAN MARCOS', 'GREGORIO PITA'),
        ('SAN MARCOS', 'ICHOCÁN'),
        ('SAN MARCOS', 'JOSÉ MANUEL QUIROZ'),
        ('SAN MARCOS', 'JOSÉ SABOGAL'),

        /* SAN MIGUEL - 13 */
        ('SAN MIGUEL', 'SAN MIGUEL'),
        ('SAN MIGUEL', 'BOLÍVAR'),
        ('SAN MIGUEL', 'CALQUIS'),
        ('SAN MIGUEL', 'CATILLUC'),
        ('SAN MIGUEL', 'EL PRADO'),
        ('SAN MIGUEL', 'LA FLORIDA'),
        ('SAN MIGUEL', 'LLAPA'),
        ('SAN MIGUEL', 'NANCHOC'),
        ('SAN MIGUEL', 'NIEPOS'),
        ('SAN MIGUEL', 'SAN GREGORIO'),
        ('SAN MIGUEL', 'SAN SILVESTRE DE COCHÁN'),
        ('SAN MIGUEL', 'TONGOD'),
        ('SAN MIGUEL', 'UNIÓN AGUA BLANCA'),

        /* SAN PABLO - 4 */
        ('SAN PABLO', 'SAN PABLO'),
        ('SAN PABLO', 'SAN BERNARDINO'),
        ('SAN PABLO', 'SAN LUIS'),
        ('SAN PABLO', 'TUMBADÉN'),

        /* SANTA CRUZ - 11 */
        ('SANTA CRUZ', 'SANTA CRUZ'),
        ('SANTA CRUZ', 'ANDABAMBA'),
        ('SANTA CRUZ', 'CATACHE'),
        ('SANTA CRUZ', 'CHANCAYBAÑOS'),
        ('SANTA CRUZ', 'LA ESPERANZA'),
        ('SANTA CRUZ', 'NINABAMBA'),
        ('SANTA CRUZ', 'PULÁN'),
        ('SANTA CRUZ', 'SAUCEPAMPA'),
        ('SANTA CRUZ', 'SEXI'),
        ('SANTA CRUZ', 'UTICYACU'),
        ('SANTA CRUZ', 'YAUYUCÁN')

) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'CAJAMARCA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO


/* ============================================================
   DISTRITOS DE LAMBAYEQUE
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES

        /* CHICLAYO - 20 */
        ('CHICLAYO', 'CHICLAYO'),
        ('CHICLAYO', 'CHONGOYAPE'),
        ('CHICLAYO', 'ETEN'),
        ('CHICLAYO', 'PUERTO ETEN'),
        ('CHICLAYO', 'JOSÉ LEONARDO ORTIZ'),
        ('CHICLAYO', 'LA VICTORIA'),
        ('CHICLAYO', 'LAGUNAS'),
        ('CHICLAYO', 'MONSEFÚ'),
        ('CHICLAYO', 'NUEVA ARICA'),
        ('CHICLAYO', 'OYOTÚN'),
        ('CHICLAYO', 'PICSÍ'),
        ('CHICLAYO', 'PIMENTEL'),
        ('CHICLAYO', 'REQUE'),
        ('CHICLAYO', 'SANTA ROSA'),
        ('CHICLAYO', 'ZAÑA'),
        ('CHICLAYO', 'CAYALTÍ'),
        ('CHICLAYO', 'PÁTAPO'),
        ('CHICLAYO', 'POMALCA'),
        ('CHICLAYO', 'PUCALÁ'),
        ('CHICLAYO', 'TUMÁN'),

        /* FERREÑAFE - 6 */
        ('FERREÑAFE', 'FERREÑAFE'),
        ('FERREÑAFE', 'CAÑARIS'),
        ('FERREÑAFE', 'INCAHUASI'),
        ('FERREÑAFE', 'MANUEL ANTONIO MESONES MURO'),
        ('FERREÑAFE', 'PÍTIPO'),
        ('FERREÑAFE', 'PUEBLO NUEVO'),

        /* LAMBAYEQUE - 12 */
        ('LAMBAYEQUE', 'LAMBAYEQUE'),
        ('LAMBAYEQUE', 'CHÓCHOPE'),
        ('LAMBAYEQUE', 'ÍLLIMO'),
        ('LAMBAYEQUE', 'JAYANCA'),
        ('LAMBAYEQUE', 'MOCHUMÍ'),
        ('LAMBAYEQUE', 'MÓRROPE'),
        ('LAMBAYEQUE', 'MOTUPE'),
        ('LAMBAYEQUE', 'OLMOS'),
        ('LAMBAYEQUE', 'PACORA'),
        ('LAMBAYEQUE', 'SALAS'),
        ('LAMBAYEQUE', 'SAN JOSÉ'),
        ('LAMBAYEQUE', 'TÚCUME')

) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'LAMBAYEQUE'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO
/* ============================================================
   DISTRITOS DE ÁNCASH
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES

        /* AIJA - 5 */
        ('AIJA', 'AIJA'),
        ('AIJA', 'CORIS'),
        ('AIJA', 'HUACLLÁN'),
        ('AIJA', 'LA MERCED'),
        ('AIJA', 'SUCCHA'),

        /* ANTONIO RAYMONDI - 6 */
        ('ANTONIO RAYMONDI', 'LLAMELLÍN'),
        ('ANTONIO RAYMONDI', 'ACZO'),
        ('ANTONIO RAYMONDI', 'CHACCHO'),
        ('ANTONIO RAYMONDI', 'CHINGAS'),
        ('ANTONIO RAYMONDI', 'MIRGAS'),
        ('ANTONIO RAYMONDI', 'SAN JUAN DE RONTOY'),

        /* ASUNCIÓN - 2 */
        ('ASUNCIÓN', 'ACOCHACA'),
        ('ASUNCIÓN', 'CHACAS'),

        /* BOLOGNESI - 15 */
        ('BOLOGNESI', 'ABELARDO PARDO LEZAMETA'),
        ('BOLOGNESI', 'ANTONIO RAIMONDI'),
        ('BOLOGNESI', 'AQUIA'),
        ('BOLOGNESI', 'CAJACAY'),
        ('BOLOGNESI', 'CANIS'),
        ('BOLOGNESI', 'CHIQUIÁN'),
        ('BOLOGNESI', 'CÓLQUIOC'),
        ('BOLOGNESI', 'HUALLANCA'),
        ('BOLOGNESI', 'HUASTA'),
        ('BOLOGNESI', 'HUAYLLACAYÁN'),
        ('BOLOGNESI', 'LA PRIMAVERA'),
        ('BOLOGNESI', 'MANGAS'),
        ('BOLOGNESI', 'PACLLÓN'),
        ('BOLOGNESI', 'SAN MIGUEL DE CORPANQUI'),
        ('BOLOGNESI', 'TICLLOS'),

        /* CARHUAZ - 11 */
        ('CARHUAZ', 'CARHUAZ'),
        ('CARHUAZ', 'ACOPAMPA'),
        ('CARHUAZ', 'AMASHCA'),
        ('CARHUAZ', 'ANTA'),
        ('CARHUAZ', 'ATAQUERO'),
        ('CARHUAZ', 'MARCARÁ'),
        ('CARHUAZ', 'PARIAHUANCA'),
        ('CARHUAZ', 'SAN MIGUEL DE ACO'),
        ('CARHUAZ', 'SHILLA'),
        ('CARHUAZ', 'TINCO'),
        ('CARHUAZ', 'YUNGAR'),

        /* CARLOS FERMÍN FITZCARRALD - 3 */
        ('CARLOS FERMÍN FITZCARRALD', 'SAN LUIS'),
        ('CARLOS FERMÍN FITZCARRALD', 'SAN NICOLÁS'),
        ('CARLOS FERMÍN FITZCARRALD', 'YAUYA'),

        /* CASMA - 4 */
        ('CASMA', 'CASMA'),
        ('CASMA', 'BUENAVISTA ALTA'),
        ('CASMA', 'COMANDANTE NOEL'),
        ('CASMA', 'YAUTÁN'),

        /* CORONGO - 7 */
        ('CORONGO', 'CORONGO'),
        ('CORONGO', 'ACO'),
        ('CORONGO', 'BAMBAS'),
        ('CORONGO', 'CUSCA'),
        ('CORONGO', 'LA PAMPA'),
        ('CORONGO', 'YANAC'),
        ('CORONGO', 'YUPÁN'),

        /* HUARAZ - 12 */
        ('HUARAZ', 'HUARAZ'),
        ('HUARAZ', 'COCHABAMBA'),
        ('HUARAZ', 'COLCABAMBA'),
        ('HUARAZ', 'HUANCHAY'),
        ('HUARAZ', 'INDEPENDENCIA'),
        ('HUARAZ', 'JANGAS'),
        ('HUARAZ', 'LA LIBERTAD'),
        ('HUARAZ', 'OLLEROS'),
        ('HUARAZ', 'PAMPAS GRANDE'),
        ('HUARAZ', 'PARIACOTO'),
        ('HUARAZ', 'PIRA'),
        ('HUARAZ', 'TARICÁ'),

        /* HUARI - 16 */
        ('HUARI', 'HUARI'),
        ('HUARI', 'ANRA'),
        ('HUARI', 'CAJAY'),
        ('HUARI', 'CHAVÍN DE HUÁNTAR'),
        ('HUARI', 'HUACACHI'),
        ('HUARI', 'HUACCHIS'),
        ('HUARI', 'HUACHIS'),
        ('HUARI', 'HUÁNTAR'),
        ('HUARI', 'MASIN'),
        ('HUARI', 'PAUCAS'),
        ('HUARI', 'PONTÓ'),
        ('HUARI', 'RAHUAPAMPA'),
        ('HUARI', 'RAPAYÁN'),
        ('HUARI', 'SAN MARCOS'),
        ('HUARI', 'SAN PEDRO DE CHANÁ'),
        ('HUARI', 'UCO'),

        /* HUARMEY - 5 */
        ('HUARMEY', 'HUARMEY'),
        ('HUARMEY', 'COCHAPETI'),
        ('HUARMEY', 'CULEBRAS'),
        ('HUARMEY', 'HUAYÁN'),
        ('HUARMEY', 'MALVAS'),

        /* HUAYLAS - 10 */
        ('HUAYLAS', 'CARAZ'),
        ('HUAYLAS', 'HUALLANCA'),
        ('HUAYLAS', 'HUATA'),
        ('HUAYLAS', 'HUAYLAS'),
        ('HUAYLAS', 'MATO'),
        ('HUAYLAS', 'PAMPAROMÁS'),
        ('HUAYLAS', 'YURACMARCA'),
        ('HUAYLAS', 'PUEBLO LIBRE'),
        ('HUAYLAS', 'SANTA CRUZ'),
        ('HUAYLAS', 'SANTO TORIBIO'),

        /* MARISCAL LUZURIAGA - 8 */
        ('MARISCAL LUZURIAGA', 'PISCOBAMBA'),
        ('MARISCAL LUZURIAGA', 'CASCA'),
        ('MARISCAL LUZURIAGA', 'ELEAZAR GUZMÁN BARRÓN'),
        ('MARISCAL LUZURIAGA', 'FIDEL OLIVAS ESCUDERO'),
        ('MARISCAL LUZURIAGA', 'LLAMA'),
        ('MARISCAL LUZURIAGA', 'LLUMPA'),
        ('MARISCAL LUZURIAGA', 'MUSGA'),
        ('MARISCAL LUZURIAGA', 'LUCMA'),

        /* OCROS - 10 */
        ('OCROS', 'OCROS'),
        ('OCROS', 'ACAS'),
        ('OCROS', 'CAJAMARQUILLA'),
        ('OCROS', 'CARHUAPAMPA'),
        ('OCROS', 'COCHAS'),
        ('OCROS', 'CONGAS'),
        ('OCROS', 'LLIPA'),
        ('OCROS', 'SAN CRISTÓBAL DE RAJÁN'),
        ('OCROS', 'SAN PEDRO'),
        ('OCROS', 'SANTIAGO DE CHILCAS'),

        /* PALLASCA - 11 */
        ('PALLASCA', 'CABANA'),
        ('PALLASCA', 'BOLOGNESI'),
        ('PALLASCA', 'CONCHUCOS'),
        ('PALLASCA', 'HUACASCHUQUE'),
        ('PALLASCA', 'HUANDOVAL'),
        ('PALLASCA', 'LACABAMBA'),
        ('PALLASCA', 'LLAPO'),
        ('PALLASCA', 'PALLASCA'),
        ('PALLASCA', 'PAMPAS'),
        ('PALLASCA', 'SANTA ROSA'),
        ('PALLASCA', 'TAUCA'),

        /* POMABAMBA - 4 */
        ('POMABAMBA', 'POMABAMBA'),
        ('POMABAMBA', 'HUAYLLÁN'),
        ('POMABAMBA', 'PAROBAMBA'),
        ('POMABAMBA', 'QUINUABAMBA'),

        /* RECUAY - 10 */
        ('RECUAY', 'RECUAY'),
        ('RECUAY', 'CÁTAC'),
        ('RECUAY', 'COTAPARACO'),
        ('RECUAY', 'HUAYLLAPAMPA'),
        ('RECUAY', 'LLACLLÍN'),
        ('RECUAY', 'MARCA'),
        ('RECUAY', 'PAMPAS CHICO'),
        ('RECUAY', 'PARARÍN'),
        ('RECUAY', 'TAPACOCHA'),
        ('RECUAY', 'TICAPAMPA'),

        /* SANTA - 9 */
        ('SANTA', 'CHIMBOTE'),
        ('SANTA', 'CÁCERES DEL PERÚ'),
        ('SANTA', 'COISHCO'),
        ('SANTA', 'MACATE'),
        ('SANTA', 'MORO'),
        ('SANTA', 'NEPEÑA'),
        ('SANTA', 'NUEVO CHIMBOTE'),
        ('SANTA', 'SAMANCO'),
        ('SANTA', 'SANTA'),

        /* SIHUAS - 10 */
        ('SIHUAS', 'SIHUAS'),
        ('SIHUAS', 'ACOBAMBA'),
        ('SIHUAS', 'ALFONSO UGARTE'),
        ('SIHUAS', 'CASHAPAMPA'),
        ('SIHUAS', 'CHINGALPO'),
        ('SIHUAS', 'HUAYLLABAMBA'),
        ('SIHUAS', 'QUICHES'),
        ('SIHUAS', 'RAGASH'),
        ('SIHUAS', 'SAN JUAN'),
        ('SIHUAS', 'SICSIBAMBA'),

        /* YUNGAY - 8 */
        ('YUNGAY', 'YUNGAY'),
        ('YUNGAY', 'CASCAPARA'),
        ('YUNGAY', 'MANCOS'),
        ('YUNGAY', 'MATACOTO'),
        ('YUNGAY', 'QUILLO'),
        ('YUNGAY', 'RANRAHIRCA'),
        ('YUNGAY', 'SHUPLUY'),
        ('YUNGAY', 'YANAMA')

) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'ÁNCASH'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO
/* ============================================================
   DISTRITOS DE ÁNCASH
   ============================================================ */

INSERT INTO dbo.Distrito
(
    IdProvincia,
    NombreDistrito
)
SELECT
    P.IdProvincia,
    V.NombreDistrito
FROM
(
    VALUES
        /* MARISCAL NIETO - 7 */
        ('MARISCAL NIETO', 'MOQUEGUA'),
        ('MARISCAL NIETO', 'CARUMAS'),
        ('MARISCAL NIETO', 'CUCHUMBAYA'),
        ('MARISCAL NIETO', 'SAMEGUA'),
        ('MARISCAL NIETO', 'SAN ANTONIO'),
        ('MARISCAL NIETO', 'SAN CRISTÓBAL'),
        ('MARISCAL NIETO', 'TORATA'),

        /* GENERAL SÁNCHEZ CERRO - 11 */
        ('GENERAL SÁNCHEZ CERRO', 'OMATE'),
        ('GENERAL SÁNCHEZ CERRO', 'CHOJATA'),
        ('GENERAL SÁNCHEZ CERRO', 'COALAQUE'),
        ('GENERAL SÁNCHEZ CERRO', 'ICHUÑA'),
        ('GENERAL SÁNCHEZ CERRO', 'LA CAPILLA'),
        ('GENERAL SÁNCHEZ CERRO', 'LLOQUE'),
        ('GENERAL SÁNCHEZ CERRO', 'MATALAQUE'),
        ('GENERAL SÁNCHEZ CERRO', 'PUQUINA'),
        ('GENERAL SÁNCHEZ CERRO', 'QUINISTAQUILLAS'),
        ('GENERAL SÁNCHEZ CERRO', 'UBINAS'),
        ('GENERAL SÁNCHEZ CERRO', 'YUNGA'),

        /* ILO - 3 */
        ('ILO', 'ILO'),
        ('ILO', 'EL ALGARROBAL'),
        ('ILO', 'PACOCHA')
) V(NombreProvincia, NombreDistrito)
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = 'MOQUEGUA'
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Distrito DI
    WHERE DI.IdProvincia = P.IdProvincia
      AND DI.NombreDistrito = V.NombreDistrito
);
GO
SELECT
    D.NombreDepartamento,
    COUNT(DISTINCT P.IdProvincia) AS CantidadProvincias,
    COUNT(DI.IdDistrito) AS CantidadDistritos
FROM dbo.Departamento D
LEFT JOIN dbo.Provincia P
    ON P.IdDepartamento = D.IdDepartamento
LEFT JOIN dbo.Distrito DI
    ON DI.IdProvincia = P.IdProvincia
WHERE D.NombreDepartamento IN
(
    'LA LIBERTAD',
    'LIMA',
    'CAJAMARCA',
    'LAMBAYEQUE',
    'ÁNCASH',
    'MOQUEGUA'
)
GROUP BY
    D.NombreDepartamento
ORDER BY
    D.NombreDepartamento;