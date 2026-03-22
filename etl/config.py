"""Configuration for the Spain Immigration ETL pipeline."""

import os

INE_BASE_URL = "https://servicios.ine.es/wstempus/js/ES"

# SQLite database path
DB_PATH = os.path.join(os.path.dirname(__file__), "data", "spain-immigration.db")

# GeoJSON paths
GEO_DIR = os.path.join(os.path.dirname(__file__), "data", "geo")

# INE Table IDs (verified working)
TABLES = {
    # Population stock - national level, per-country nationality breakdown
    "population_nationality": {
        "id": "56936",
        "description": "Resident population by date, sex, age, and specific nationality",
        "nult": 4,
    },
    # Population stock - CCAA level, española/extranjera split
    "population_ccaa": {
        "id": "56951",
        "description": "Resident population by CCAA, sex, española/extranjera",
        "nult": 4,
    },
    # Immigration flows - national, per-country (historical 2008-2021)
    "flows_historical": {
        "id": "24287",
        "description": "Immigration flows by year, sex, age, and specific nationality (2008-2021)",
        "nult": 14,
    },
    # Immigration flows - CCAA + per-country (historical 2008-2021)
    "flows_ccaa_historical": {
        "id": "24313",
        "description": "Immigration flows by CCAA, year, and specific nationality (2008-2021)",
        "nult": 5,
    },
    # Immigration flows - CCAA + per-country (current 2022-2024)
    "flows_ccaa_current": {
        "id": "69693",
        "description": "Immigration flows by CCAA, year, and specific nationality (2022-2024)",
        "nult": 3,
    },
}

# CCAA codes and names
CCAA_MAP = {
    "01": "Andalucía",
    "02": "Aragón",
    "03": "Asturias, Principado de",
    "04": "Balears, Illes",
    "05": "Canarias",
    "06": "Cantabria",
    "07": "Castilla y León",
    "08": "Castilla - La Mancha",
    "09": "Cataluña",
    "10": "Comunitat Valenciana",
    "11": "Extremadura",
    "12": "Galicia",
    "13": "Madrid, Comunidad de",
    "14": "Murcia, Región de",
    "15": "Navarra, Comunidad Foral de",
    "16": "País Vasco",
    "17": "Rioja, La",
    "18": "Ceuta",
    "19": "Melilla",
}

# Continent groupings for nationalities
CONTINENT_MAP = {
    "Europa": [
        "Rumanía", "Bulgaria", "Ucrania", "Reino Unido", "Italia", "Francia",
        "Alemania", "Portugal", "Polonia", "Rusia", "Países Bajos", "Lituania",
        "Bélgica", "Suecia", "República Checa", "Irlanda", "Hungría", "Grecia",
        "Austria", "Suiza", "Noruega", "Dinamarca", "Finlandia", "Eslovaquia",
        "Croacia", "Serbia", "Albania", "Bosnia y Herzegovina", "Moldavia",
        "Georgia", "Armenia", "Letonia", "Estonia", "Macedonia del Norte",
        "Montenegro", "Kosovo", "Islandia", "Malta", "Chipre", "Luxemburgo",
        "Eslovenia", "Bielorrusia",
    ],
    "África": [
        "Marruecos", "Argelia", "Senegal", "Nigeria", "Gambia", "Mali",
        "Ghana", "Guinea Ecuatorial", "Mauritania", "Guinea", "Camerún",
        "Costa de Marfil", "Túnez", "Egipto", "Sudáfrica", "Kenia",
        "República Democrática del Congo", "Congo", "Etiopía", "Cabo Verde",
        "Sierra Leona", "Burkina Faso", "Níger", "Togo", "Benín", "Liberia",
        "Uganda", "Tanzania", "Mozambique", "Angola", "Zimbabue", "Eritrea",
        "Somalia", "Sudán",
    ],
    "América del Sur": [
        "Colombia", "Venezuela", "Ecuador", "Perú", "Argentina", "Bolivia",
        "Brasil", "Chile", "Paraguay", "Uruguay", "Guyana", "Surinam",
    ],
    "América Central y Caribe": [
        "Honduras", "República Dominicana", "Cuba", "Nicaragua", "El Salvador",
        "Guatemala", "Costa Rica", "Panamá", "México", "Jamaica", "Haití",
        "Trinidad y Tobago",
    ],
    "América del Norte": [
        "Estados Unidos de América", "Canadá",
    ],
    "Asia": [
        "China", "Pakistán", "India", "Filipinas", "Bangladesh", "Japón",
        "Corea del Sur", "Indonesia", "Vietnam", "Tailandia", "Nepal",
        "Sri Lanka", "Irán", "Iraq", "Siria", "Líbano", "Jordania",
        "Israel", "Arabia Saudí", "Turquía", "Uzbekistán", "Kazajistán",
        "Afganistán", "Myanmar", "Malasia", "Taiwán",
    ],
    "Oceanía": [
        "Australia", "Nueva Zelanda",
    ],
}

# Reverse lookup: nationality -> continent
NATIONALITY_TO_CONTINENT = {}
for continent, countries in CONTINENT_MAP.items():
    for country in countries:
        NATIONALITY_TO_CONTINENT[country] = continent

# Rate limiting
REQUEST_DELAY_SECONDS = 1.0
