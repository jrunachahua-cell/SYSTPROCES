USE SystProces;
GO

/* ============================================================
   1. MOCHE
   ============================================================ */

INSERT INTO dbo.RutaTuristicaProvincia
(
    IdRutaTuristica,
    IdProvincia
)
SELECT
    R.IdRutaTuristica,
    P.IdProvincia
FROM
(
    VALUES
        ('MOCHE', 'LA LIBERTAD', 'VIRÚ'),
        ('MOCHE', 'LA LIBERTAD', 'TRUJILLO'),
        ('MOCHE', 'LA LIBERTAD', 'ASCOPE'),
        ('MOCHE', 'LA LIBERTAD', 'PACASMAYO'),
        ('MOCHE', 'LA LIBERTAD', 'CHEPÉN')
) V
(
    NombreRuta,
    NombreDepartamento,
    NombreProvincia
)
INNER JOIN dbo.RutaTuristica R
    ON R.NombreRuta = V.NombreRuta
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.RutaTuristicaProvincia RP
    WHERE RP.IdRutaTuristica = R.IdRutaTuristica
      AND RP.IdProvincia = P.IdProvincia
);
GO


/* ============================================================
   2. DEL MAR DE LOS ANDES
   ============================================================ */

INSERT INTO dbo.RutaTuristicaProvincia
(
    IdRutaTuristica,
    IdProvincia
)
SELECT
    R.IdRutaTuristica,
    P.IdProvincia
FROM
(
    VALUES
        ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'TRUJILLO'),
        ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'OTUZCO'),
        ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'SÁNCHEZ CARRIÓN'),
        ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'SANTIAGO DE CHUCO'),
        ('DEL MAR A LOS ANDES', 'LA LIBERTAD', 'JULCÁN')
) V
(
    NombreRuta,
    NombreDepartamento,
    NombreProvincia
)
INNER JOIN dbo.RutaTuristica R
    ON R.NombreRuta = V.NombreRuta
INNER JOIN dbo.Provincia P
    ON P.NombreProvincia = V.NombreProvincia
INNER JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
   AND D.NombreDepartamento = V.NombreDepartamento
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.RutaTuristicaProvincia RP
    WHERE RP.IdRutaTuristica = R.IdRutaTuristica
      AND RP.IdProvincia = P.IdProvincia
);
GO


/* ============================================================
   3. VERIFICACIÓN
   ============================================================ */

SELECT
    R.IdRutaTuristica,
    R.NombreRuta,
    D.NombreDepartamento,
    P.IdProvincia,
    P.NombreProvincia,
    RP.Estado,
    RP.FechaRegistro
FROM dbo.RutaTuristica R
LEFT JOIN dbo.RutaTuristicaProvincia RP
    ON RP.IdRutaTuristica = R.IdRutaTuristica
LEFT JOIN dbo.Provincia P
    ON P.IdProvincia = RP.IdProvincia
LEFT JOIN dbo.Departamento D
    ON D.IdDepartamento = P.IdDepartamento
ORDER BY
    R.IdRutaTuristica,
    P.NombreProvincia;
GO