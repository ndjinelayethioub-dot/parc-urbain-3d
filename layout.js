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
      -4.87,
      -9.5,
      4.5,
      1.48
    ],
    "entry": [-0.4, 1.4],
    "swingPassage": [-0.16, 1.36],
    "swings": [
      {"x": -3.0, "z": -4.5, "height": 1.6, "length": 1.09, "color": "#376c66", "clearance": [-3.875, -7.2, -2.125, -1.8]},
      {"x": -1.04, "z": -4.5, "height": 1.6, "length": 1.09, "color": "#a45c3e", "clearance": [-1.915, -7.2, -0.165, -1.8]}
    ],
    "slide": {
      "x": 2.88,
      "zOffset": -7,
      "accessZ": -8.1,
      "clearance": [
        1.36,
        -9.45,
        4.45,
        -1
      ]
    },
    "rider": {
      "x": -3.12,
      "z": -0.38,
      "clearance": [
        -4.52,
        -1.78,
        -1.72,
        1.02
      ]
    },
    "hopscotch": {
      "bounds": [-3.76, -8.96, -0.55, -7.50],
      "x": -0.92,
      "z": -8.24,
      "tileSize": 0.54,
      "tiles": [[-0.92, -8.24], [-1.49, -8.24], [-2.06, -8.54], [-2.06, -7.94], [-2.63, -8.24], [-3.20, -8.24]]
    },
    "puzzle": {
      "bounds": [2.42, 0.29, 4.49, 1.48],
      "x": 3.48,
      "z": 0.43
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

