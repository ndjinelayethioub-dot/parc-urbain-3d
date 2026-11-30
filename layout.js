const PARK_LAYOUT={
  "area": 200,
  "width": 10,
  "length": 20,
  "assumption": "Rectangle de 10 × 20 m : forme et orientation à confirmer sur relevé.",
  "spawn": [
    0,
    8.8
  ],
  "mainPathWidth": 2,
  "sidePathWidth": 1.5,
  "gateWidth": 2,
  "play": {
    "bounds": [
      -4.5,
      -9.5,
      4.5,
      0.25
    ],
    "slide": {
      "x": 1.5,
      "zOffset": -7,
      "accessZ": -8.1,
      "clearance": [
        -1.15,
        -9.45,
        4.15,
        -1
      ]
    },
    "rider": {
      "x": -3,
      "z": -4.5,
      "clearance": [
        -4.4,
        -5.9,
        -1.6,
        -3.1
      ]
    },
    "hopscotch": {
      "bounds": [-4.4, -9.25, -1.65, -6.2],
      "x": -3.02,
      "z": -6.48,
      "tileSize": 0.54,
      "tiles": [[-3.02, -6.48], [-3.02, -7.05], [-3.32, -7.62], [-2.72, -7.62], [-3.02, -8.19], [-3.02, -8.76]]
    },
    "puzzle": {
      "bounds": [-4.4, -2.9, -1.65, 0.08],
      "x": -3.0,
      "z": -0.36
    }
  },
  "benches": [
    {
      "x": -3.9,
      "z": 6.5,
      "a": 1.5707963267948966,
      "purpose": "Repos à l’ombre, face à l’espace de rencontre"
    },
    {
      "x": -1.5,
      "z": 6.5,
      "a": -1.5707963267948966,
      "purpose": "Repos à l’ombre, hors du passage central"
    },
    {
      "x": 3.25,
      "z": 2.25,
      "a": 3.141592653589793,
      "purpose": "Surveillance visuelle de l’aire de jeux"
    },
    {
      "x": 3.6,
      "z": 6.6,
      "a": -1.5707963267948966,
      "purpose": "Repos calme face au cheminement"
    }
  ],
  "trees": [
    [
      -3.4,
      2.3,
      3.9,
      1.45
    ],
    [
      3.45,
      3.7,
      4.1,
      1.45
    ],
    [
      3.35,
      8.55,
      4,
      1.4
    ]
  ],
  "routes": [
    [
      [
        0,
        7.5
      ],
      [
        0,
        4.5
      ],
      [
        0,
        1.2
      ],
      [
        0,
        4.5
      ],
      [
        2.5,
        5.25
      ],
      [
        0,
        5.25
      ]
    ],
    [
      [
        -2.7,
        6.9
      ],
      [
        -2.7,
        4.6
      ],
      [
        0,
        4.6
      ],
      [
        0,
        7.6
      ],
      [
        -2.7,
        7.6
      ]
    ]
  ],
  "notes": [
    "Proposition d’implantation, non dossier d’exécution.",
    "Fondations, sols amortissants, équipements certifiés, réseaux, exutoire et règles locales à valider avant travaux.",
    "Zones de dégagement indicatives : dimensions définitives selon les fabricants et les hauteurs de chute."
  ]
};
if(typeof module!=='undefined'&&module.exports)module.exports=PARK_LAYOUT;else globalThis.PARK_LAYOUT=PARK_LAYOUT;

