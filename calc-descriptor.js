'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "it-imu-calc",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IT",
    "jurisdiction": "Italy (Ministero dell'Economia e delle Finanze / Comuni)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Dipartimento delle Finanze (MEF) — Legge 27 dicembre 2019, n. 160 (Art. 1 Commi 738–783, Disciplina Nuova IMU) & Legge 296/2006 Art. 1 Commi 166–168",
    "officialUrl": "https://www.finanze.gov.it/it/fiscalita-regionale-e-locale/Imposta-municipale-propria-IMU/",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Rome",
    "sources": [
      "Dipartimento delle Finanze (MEF / finanze.gov.it) — Imposta Municipale Propria (IMU): Base imponibile rendita catastale × 1,05 × 160 (Gruppo A escluso A/10); esenzione abitazione principale non di lusso (A/2–A/7); aliquota base 0,86% fino a 1,06% (1,14% con maggiorazione ex-TASI).",
      "Normattiva — Legge 27 dicembre 2019, n. 160, Art. 1 commi 738–783 (Nuova IMU: detrazione €200 abitazione principale di lusso A/1, A/8, A/9; riduzione 50% base imponibile c. 747; riduzione 25% canone concordato c. 760; scadenze 16 giugno e 16 dicembre).",
      "Legge 27 dicembre 2006, n. 296, Art. 1 commi 166–168 — Arrotondamento all'euro per versamenti F24 (HALF_UP) e importo minimo nazionale €12."
    ],
    "exclusions": [
      "Scope covers Italian residential properties in Cadastral Group A (excluding A/10 offices; multiplier ×160). Commercial shops (C/1 ×55), offices (A/10 ×80), workshops (B/C3–C5 ×140), industrial (D ×65), agricultural land, and building plots are excluded.",
      "Assumes single-municipality constant rate across Acconto and Saldo (no prior-year rate delta adjustment) and single-resident €200 deduction without multi-resident co-occupant split."
    ],
    "assumptions": [
      "All EUR amounts are computed in exact integer EUR cents (1 EUR = 100 cents; zero IEEE-754 floats) using HALF_UP rounding to 2 decimal places (`annualImuEur`), plus statutory F24 whole-Euro HALF_UP rounding (`annualImuF24Eur`, L. 296/2006 c. 166).",
      "Acconto (due 16 June) is 50% of annual IMU and Saldo (due 16 December) is the remaining balance; national €12 minimum payable notice applies unless the municipality sets a lower threshold."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "it-imu-calc-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "it2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "renditaCatastaleEur",
      "type": "money",
      "min": "1",
      "max": "100000000",
      "default": "1000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isPrimaryResidence",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "isLuxuryCategory",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "municipalRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "114",
      "default": "1.06",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ownershipSharePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "10000",
      "default": "100.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthsOwned",
      "type": "integer",
      "min": "1",
      "max": "12",
      "default": "12",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "reliefMode",
      "type": "enum",
      "options": [
        "none",
        "half_base",
        "concordato_25"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "it2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "twelve": "12",
      "hundred": "100",
      "revalNum": "105",
      "resCombinedFactor": "168",
      "fullDenom": "4800000000",
      "deductionScale": "400000000",
      "luxuryDeductionAnnualCents": "20000",
      "minPayableCents": "1200",
      "validBoolTable": {
        "false": "1",
        "true": "1"
      },
      "boolFlagTable": {
        "false": "0",
        "true": "1"
      },
      "validReliefTable": {
        "none": "1",
        "half_base": "1",
        "concordato_25": "1"
      },
      "reliefQuarterNumTable": {
        "none": "4",
        "half_base": "2",
        "concordato_25": "3"
      },
      "isHalfBaseTable": {
        "none": "0",
        "half_base": "1",
        "concordato_25": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "guardRendita",
      "op": "round.clamp",
      "args": [
        "$in.renditaCatastaleEur"
      ],
      "hardMin": "1",
      "hardMax": "100000000",
      "errorField": "renditaCatastaleEur"
    },
    {
      "id": "guardRate",
      "op": "round.clamp",
      "args": [
        "$in.municipalRatePct"
      ],
      "hardMin": "0",
      "hardMax": "114",
      "errorField": "municipalRatePct"
    },
    {
      "id": "guardShare",
      "op": "round.clamp",
      "args": [
        "$in.ownershipSharePct"
      ],
      "hardMin": "0",
      "hardMax": "10000",
      "errorField": "ownershipSharePct"
    },
    {
      "id": "guardMonths",
      "op": "round.clamp",
      "args": [
        "$in.monthsOwned"
      ],
      "hardMin": "1",
      "hardMax": "12",
      "errorField": "monthsOwned"
    },
    {
      "id": "primaryValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.isPrimaryResidence"
      ]
    },
    {
      "id": "guardPrimary",
      "op": "round.clamp",
      "args": [
        "$n.primaryValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isPrimaryResidence"
    },
    {
      "id": "luxuryValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.isLuxuryCategory"
      ]
    },
    {
      "id": "guardLuxury",
      "op": "round.clamp",
      "args": [
        "$n.luxuryValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isLuxuryCategory"
    },
    {
      "id": "reliefValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validReliefTable",
        "$in.reliefMode"
      ]
    },
    {
      "id": "guardRelief",
      "op": "round.clamp",
      "args": [
        "$n.reliefValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "reliefMode"
    },
    {
      "id": "primaryFlag",
      "op": "lookup.exact",
      "args": [
        "$p.boolFlagTable",
        "$in.isPrimaryResidence"
      ],
      "requires": [
        "$n.guardPrimary"
      ]
    },
    {
      "id": "luxuryFlag",
      "op": "lookup.exact",
      "args": [
        "$p.boolFlagTable",
        "$in.isLuxuryCategory"
      ],
      "requires": [
        "$n.guardLuxury"
      ]
    },
    {
      "id": "isPrimaryBool",
      "op": "logic.eq",
      "args": [
        "$n.primaryFlag",
        "$p.one"
      ]
    },
    {
      "id": "isLuxuryBool",
      "op": "logic.eq",
      "args": [
        "$n.luxuryFlag",
        "$p.one"
      ]
    },
    {
      "id": "notLuxuryBool",
      "op": "logic.not",
      "args": [
        "$n.isLuxuryBool"
      ]
    },
    {
      "id": "isExemptPrimary",
      "op": "logic.and",
      "args": [
        "$n.isPrimaryBool",
        "$n.notLuxuryBool"
      ]
    },
    {
      "id": "isLuxuryPrimary",
      "op": "logic.and",
      "args": [
        "$n.isPrimaryBool",
        "$n.isLuxuryBool"
      ]
    },
    {
      "id": "renditaRivalutataEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.renditaCatastaleEur",
        "$p.revalNum",
        "$p.hundred"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardRendita"
      ]
    },
    {
      "id": "baseImponibileEur",
      "op": "math.mul",
      "args": [
        "$in.renditaCatastaleEur",
        "$p.resCombinedFactor"
      ],
      "requires": [
        "$n.guardRendita"
      ]
    },
    {
      "id": "isHalfBaseFlag",
      "op": "lookup.exact",
      "args": [
        "$p.isHalfBaseTable",
        "$in.reliefMode"
      ],
      "requires": [
        "$n.guardRelief"
      ]
    },
    {
      "id": "isHalfBaseBool",
      "op": "logic.eq",
      "args": [
        "$n.isHalfBaseFlag",
        "$p.one"
      ]
    },
    {
      "id": "halfBaseEur",
      "op": "math.divRound",
      "args": [
        "$n.baseImponibileEur",
        "$p.two"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveBaseEur",
      "op": "logic.if",
      "args": [
        "$n.isHalfBaseBool",
        "$n.halfBaseEur",
        "$n.baseImponibileEur"
      ]
    },
    {
      "id": "reliefQuarterNum",
      "op": "lookup.exact",
      "args": [
        "$p.reliefQuarterNumTable",
        "$in.reliefMode"
      ],
      "requires": [
        "$n.guardRelief"
      ]
    },
    {
      "id": "stepRate",
      "op": "math.mul",
      "args": [
        "$n.baseImponibileEur",
        "$in.municipalRatePct"
      ],
      "requires": [
        "$n.guardRate"
      ]
    },
    {
      "id": "stepShare",
      "op": "math.mul",
      "args": [
        "$n.stepRate",
        "$in.ownershipSharePct"
      ],
      "requires": [
        "$n.guardShare"
      ]
    },
    {
      "id": "stepMonths",
      "op": "math.mul",
      "args": [
        "$n.stepShare",
        "$in.monthsOwned"
      ],
      "requires": [
        "$n.guardMonths"
      ]
    },
    {
      "id": "rawImuNum",
      "op": "math.mul",
      "args": [
        "$n.stepMonths",
        "$n.reliefQuarterNum"
      ]
    },
    {
      "id": "rawImuRounded",
      "op": "math.divRound",
      "args": [
        "$n.rawImuNum",
        "$p.fullDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "zeroBig",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "rawImuEur",
      "op": "logic.if",
      "args": [
        "$n.isExemptPrimary",
        "$n.zeroBig",
        "$n.rawImuRounded"
      ]
    },
    {
      "id": "deductionMonthsScaled",
      "op": "math.mul",
      "args": [
        "$p.luxuryDeductionAnnualCents",
        "$in.monthsOwned"
      ],
      "requires": [
        "$n.guardMonths"
      ]
    },
    {
      "id": "deductionFullNum",
      "op": "math.mul",
      "args": [
        "$n.deductionMonthsScaled",
        "$p.deductionScale"
      ]
    },
    {
      "id": "deductionNumActive",
      "op": "logic.if",
      "args": [
        "$n.isLuxuryPrimary",
        "$n.deductionFullNum",
        "$n.zeroBig"
      ]
    },
    {
      "id": "deductionStatutoryCents",
      "op": "math.divRound",
      "args": [
        "$n.deductionMonthsScaled",
        "$p.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "deductionActiveCents",
      "op": "logic.if",
      "args": [
        "$n.isLuxuryPrimary",
        "$n.deductionStatutoryCents",
        "$n.zeroBig"
      ]
    },
    {
      "id": "deductionAppliedEur",
      "op": "math.min",
      "args": [
        "$n.rawImuEur",
        "$n.deductionActiveCents"
      ]
    },
    {
      "id": "netImuNumRaw",
      "op": "math.sub",
      "args": [
        "$n.rawImuNum",
        "$n.deductionNumActive"
      ]
    },
    {
      "id": "netImuNumClamped",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.netImuNumRaw"
      ]
    },
    {
      "id": "annualImuTaxable",
      "op": "math.divRound",
      "args": [
        "$n.netImuNumClamped",
        "$p.fullDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualImuEur",
      "op": "logic.if",
      "args": [
        "$n.isExemptPrimary",
        "$n.zeroBig",
        "$n.annualImuTaxable"
      ]
    },
    {
      "id": "annualImuF24Whole",
      "op": "math.divRound",
      "args": [
        "$n.annualImuEur",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualImuF24Eur",
      "op": "math.mul",
      "args": [
        "$n.annualImuF24Whole",
        "$p.hundred"
      ]
    },
    {
      "id": "accontoExactEur",
      "op": "math.divRound",
      "args": [
        "$n.annualImuEur",
        "$p.two"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "saldoExactEur",
      "op": "math.sub",
      "args": [
        "$n.annualImuEur",
        "$n.accontoExactEur"
      ]
    },
    {
      "id": "accontoF24Whole",
      "op": "math.divRound",
      "args": [
        "$n.accontoExactEur",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "accontoF24Eur",
      "op": "math.mul",
      "args": [
        "$n.accontoF24Whole",
        "$p.hundred"
      ]
    },
    {
      "id": "saldoF24Raw",
      "op": "math.sub",
      "args": [
        "$n.annualImuF24Eur",
        "$n.accontoF24Eur"
      ]
    },
    {
      "id": "saldoF24Eur",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.saldoF24Raw"
      ]
    },
    {
      "id": "f24GtZero",
      "op": "logic.gt",
      "args": [
        "$n.annualImuF24Eur",
        "$p.zero"
      ]
    },
    {
      "id": "f24LtMin",
      "op": "logic.lt",
      "args": [
        "$n.annualImuF24Eur",
        "$p.minPayableCents"
      ]
    },
    {
      "id": "isBelowMinimum",
      "op": "logic.and",
      "args": [
        "$n.f24GtZero",
        "$n.f24LtMin"
      ]
    }
  ],
  "outputs": [
    {
      "id": "renditaRivalutataEur",
      "ref": "$n.renditaRivalutataEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "baseImponibileEur",
      "ref": "$n.baseImponibileEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "effectiveBaseEur",
      "ref": "$n.effectiveBaseEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "rawImuEur",
      "ref": "$n.rawImuEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "deductionAppliedEur",
      "ref": "$n.deductionAppliedEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualImuEur",
      "ref": "$n.annualImuEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "annualImuF24Eur",
      "ref": "$n.annualImuF24Eur",
      "type": "money",
      "primary": false
    },
    {
      "id": "accontoExactEur",
      "ref": "$n.accontoExactEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "saldoExactEur",
      "ref": "$n.saldoExactEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "accontoF24Eur",
      "ref": "$n.accontoF24Eur",
      "type": "money",
      "primary": false
    },
    {
      "id": "saldoF24Eur",
      "ref": "$n.saldoF24Eur",
      "type": "money",
      "primary": false
    },
    {
      "id": "isExemptPrimary",
      "ref": "$n.isExemptPrimary",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isLuxuryPrimary",
      "ref": "$n.isLuxuryPrimary",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isBelowMinimum",
      "ref": "$n.isBelowMinimum",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
