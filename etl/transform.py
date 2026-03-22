"""Transform raw INE API data into structured rows.

INE API response format (DATOS_TABLA):
Each item is a series with:
  - Nombre: dot-separated dimension string e.g. "Andalucía. Marruecos. Dato base. Inmigraciones procedentes del extranjero."
  - Data: list of {Fecha, FK_TipoDato, FK_Periodo, Anyo, Valor, Secreto}
"""

from config import CCAA_MAP, NATIONALITY_TO_CONTINENT

# Known values to skip (aggregates, groupings)
SKIP_NATIONALITIES = {
    "total", "española", "extranjera", "total extranjeros",
    "ue27_2020 sin españa", "resto ue27_2020 sin españa",
    "resto de europa", "africa", "américa", "asia", "oceanía",
    "no consta", "apátrida", "europa", "américa del norte",
    "américa central", "caribe", "américa del sur",
    "resto del mundo", "otros países de europa",
    "resto de asia", "resto de africa", "resto de américa",
    "sudamérica (otros)", "centro américa y caribe",
    "europa menos ue27_2020", "ue27_2020 (otros)",
    "africa (otros)", "asia (otros)", "oceanía (otros)",
    "resto ue-27", "ue-27 sin españa", "europa (otros)",
    "norteamérica", "centroamérica", "sudamérica",
    "dato base", "flujo de inmigraciones procedentes del extranjero",
    "inmigraciones procedentes del extranjero",
    "áfrica", "otro país de asia", "otro país de centro américa y caribe",
    "otro país de la unión europea sin españa", "otro país del resto de europa",
    "otro país de áfrica", "apátridas", "otro país de sudamérica",
    "otro país de norteamérica", "otro país de oceanía",
}

# Map from INE CCAA names in the Nombre field to our codes
CCAA_NAME_TO_CODE = {}
for code, name in CCAA_MAP.items():
    CCAA_NAME_TO_CODE[name.lower()] = code
    # Add simplified versions
    simple = name.split(",")[0].strip().lower()
    CCAA_NAME_TO_CODE[simple] = code

# Additional common INE variations
CCAA_NAME_TO_CODE.update({
    "andalucía": "01",
    "aragón": "02",
    "principado de asturias": "03",
    "asturias": "03",
    "illes balears": "04",
    "balears": "04",
    "islas baleares": "04",
    "canarias": "05",
    "cantabria": "06",
    "castilla y león": "07",
    "castilla - la mancha": "08",
    "castilla-la mancha": "08",
    "cataluña": "09",
    "catalunya": "09",
    "comunitat valenciana": "10",
    "comunidad valenciana": "10",
    "valencia": "10",
    "extremadura": "11",
    "galicia": "12",
    "comunidad de madrid": "13",
    "madrid": "13",
    "región de murcia": "14",
    "murcia": "14",
    "comunidad foral de navarra": "15",
    "navarra": "15",
    "país vasco": "16",
    "euskadi": "16",
    "la rioja": "17",
    "rioja": "17",
    "ceuta": "18",
    "melilla": "19",
})


def _find_ccaa_code(text: str) -> str | None:
    """Try to match text to a CCAA code."""
    t = text.lower().strip()
    if t in CCAA_NAME_TO_CODE:
        return CCAA_NAME_TO_CODE[t]
    # Fuzzy match
    for name, code in CCAA_NAME_TO_CODE.items():
        if name in t or t in name:
            return code
    return None


def _is_skip_nationality(text: str) -> bool:
    """Check if this is an aggregate/skip value."""
    return text.lower().strip() in SKIP_NATIONALITIES


def _is_national_total(text: str) -> bool:
    """Check if this represents national total (not a specific CCAA)."""
    t = text.lower().strip()
    return t in ("total nacional", "total", "nacional")


def parse_flows_ccaa(raw_data: list[dict]) -> list[dict]:
    """Parse immigration flows by CCAA and nationality (tables 69693, 24313).

    Nombre format: "CCAA. Nationality. Dato base. Inmigraciones procedentes del extranjero."
    or: "Total Nacional. Nationality. Dato base. ..."
    """
    rows = []
    skipped = 0

    for series in raw_data:
        nombre = series.get("Nombre", "")
        parts = [p.strip() for p in nombre.split(".") if p.strip()]

        if len(parts) < 3:
            continue

        # parts[0] = CCAA or "Total Nacional"
        # parts[1] = Nationality
        geography = parts[0]
        nationality = parts[1]

        if _is_skip_nationality(nationality):
            skipped += 1
            continue

        # Determine if this is CCAA-level or national
        ccaa_code = None
        if _is_national_total(geography):
            ccaa_code = "00"  # national total
        else:
            ccaa_code = _find_ccaa_code(geography)

        if not ccaa_code:
            skipped += 1
            continue

        continent = NATIONALITY_TO_CONTINENT.get(nationality, "Otros")

        for dp in series.get("Data", []):
            value = dp.get("Valor")
            if value is None:
                continue
            year = dp.get("Anyo")
            if not year:
                continue

            rows.append({
                "year": int(year),
                "ccaa_code": ccaa_code,
                "nationality": nationality,
                "continent": continent,
                "flow_count": int(value),
            })

    print(f"  Parsed {len(rows)} flow rows (skipped {skipped} aggregate series)")
    return rows


def parse_flows_historical(raw_data: list[dict]) -> list[dict]:
    """Parse historical immigration flows (table 24287).

    Nombre format: "Sex. Nationality. Description. Geography. Age."
    e.g. "Hombres. Marruecos. Flujo de inmigraciones procedentes del extranjero. Total Nacional. Todas las edades."
    """
    rows = []
    skipped = 0

    for series in raw_data:
        nombre = series.get("Nombre", "")
        parts = [p.strip() for p in nombre.split(".") if p.strip()]

        if len(parts) < 5:
            continue

        sex_label = parts[0]
        nationality = parts[1]
        age_group = parts[4] if len(parts) > 4 else parts[-1]

        # Only take "Todas las edades" and "Total" sex to avoid double counting
        if "todas las edades" not in age_group.lower():
            continue
        if sex_label.lower() != "total":
            continue

        if _is_skip_nationality(nationality):
            skipped += 1
            continue

        continent = NATIONALITY_TO_CONTINENT.get(nationality, "Otros")

        for dp in series.get("Data", []):
            value = dp.get("Valor")
            if value is None:
                continue
            year = dp.get("Anyo")
            if not year:
                continue

            rows.append({
                "year": int(year),
                "ccaa_code": "00",  # national level only
                "nationality": nationality,
                "continent": continent,
                "flow_count": int(value),
            })

    print(f"  Parsed {len(rows)} historical flow rows (skipped {skipped} aggregate series)")
    return rows


def parse_population_nationality(raw_data: list[dict]) -> list[dict]:
    """Parse population stock by nationality (table 56936).

    Nombre format: "Total Nacional. Nationality. Age. Sex. Población. Número."
    """
    rows = []
    skipped = 0

    for series in raw_data:
        nombre = series.get("Nombre", "")
        parts = [p.strip() for p in nombre.split(".") if p.strip()]

        if len(parts) < 6:
            continue

        # parts: [Geography, Nationality, Age, Sex, "Población", "Número"]
        nationality = parts[1]
        age_group = parts[2]
        sex_label = parts[3]

        # Only take "Todas las edades" (all ages) to avoid double counting
        if "todas las edades" not in age_group.lower():
            continue

        if _is_skip_nationality(nationality):
            skipped += 1
            continue

        # Map sex
        sex_lower = sex_label.lower()
        if "hombre" in sex_lower:
            sex = "male"
        elif "mujer" in sex_lower:
            sex = "female"
        elif "total" in sex_lower:
            sex = "total"
        else:
            continue

        continent = NATIONALITY_TO_CONTINENT.get(nationality, "Otros")

        for dp in series.get("Data", []):
            value = dp.get("Valor")
            if value is None:
                continue
            year = dp.get("Anyo")
            if not year:
                continue

            rows.append({
                "year": int(year),
                "ccaa_code": "00",  # national level only for this table
                "nationality": nationality,
                "continent": continent,
                "sex": sex,
                "population": int(value),
            })

    print(f"  Parsed {len(rows)} population rows (skipped {skipped} aggregate series)")
    return rows


def parse_population_ccaa(raw_data: list[dict]) -> list[dict]:
    """Parse population by CCAA, española/extranjera (table 56951).

    Nombre format varies. This gives us CCAA-level totals for foreign population.
    """
    rows = []
    skipped = 0

    for series in raw_data:
        nombre = series.get("Nombre", "")
        parts = [p.strip() for p in nombre.split(".") if p.strip()]

        if len(parts) < 3:
            continue

        # Try to find CCAA
        ccaa_code = None
        is_extranjera = False
        sex = "total"

        for part in parts:
            part_lower = part.lower().strip()
            # Check CCAA
            if not ccaa_code and not _is_national_total(part):
                code = _find_ccaa_code(part)
                if code:
                    ccaa_code = code

            # Check nationality type
            if "extranjera" in part_lower:
                is_extranjera = True

            # Check sex
            if "hombre" in part_lower:
                sex = "male"
            elif "mujer" in part_lower:
                sex = "female"
            elif "total" == part_lower:
                sex = "total"

        if not ccaa_code or not is_extranjera:
            skipped += 1
            continue

        for dp in series.get("Data", []):
            value = dp.get("Valor")
            if value is None:
                continue
            year = dp.get("Anyo")
            if not year:
                continue

            rows.append({
                "year": int(year),
                "ccaa_code": ccaa_code,
                "sex": sex,
                "population": int(value),
            })

    print(f"  Parsed {len(rows)} CCAA population rows (skipped {skipped} non-matching series)")
    return rows
