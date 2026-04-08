export const PASS_PERCENT = 60
export const LESSON_POINT_PER_CORRECT = 10

export const topics = [
  {
    id: 'climate-change',
    topic: 'Climate Change',
    game: 'climate-action',
    visualTitle: 'Planet Temperature Shift',
    theory:
      'Climate change is the long-term warming of Earth caused mostly by burning fossil fuels. This adds greenhouse gases that trap heat in the atmosphere.',
    bulletPoints: [
      'Carbon dioxide from coal, oil, and gas is the largest contributor.',
      'Hotter oceans and air increase extreme weather like heatwaves and floods.',
      'Reducing emissions and restoring forests slows global warming.',
    ],
    ecoAction:
      'Take lower-carbon transport and reduce electricity waste at home.',
    questions: [
      {
        question: 'What is the main human cause of climate change?',
        options: [
          'Burning fossil fuels',
          'Ocean currents alone',
          'Moon phases',
          'Earthquake activity',
        ],
        answer: 0,
        explanation:
          'Fossil fuel use releases greenhouse gases that trap heat and warm the planet.',
      },
      {
        question: 'Which gas is most linked with fossil fuel emissions?',
        options: ['Nitrogen', 'Carbon dioxide', 'Helium', 'Hydrogen'],
        answer: 1,
        explanation:
          'Carbon dioxide is the dominant greenhouse gas produced from burning fossil fuels.',
      },
      {
        question: 'A practical way to reduce household emissions is to:',
        options: [
          'Keep unused lights on',
          'Use more single-use plastics',
          'Switch to efficient appliances',
          'Drive short distances whenever possible',
        ],
        answer: 2,
        explanation:
          'Efficient appliances use less electricity and reduce total emissions.',
      },
      {
        question: 'Which impact is strongly tied to climate change?',
        options: [
          'Lower sea levels worldwide',
          'Fewer heatwaves every year',
          'More frequent extreme weather',
          'Permanent global winter',
        ],
        answer: 2,
        explanation:
          'A warming atmosphere can increase the intensity and frequency of extreme weather events.',
      },
    ],
  },
  {
    id: 'pollution',
    topic: 'Pollution',
    game: 'clean-ocean',
    visualTitle: 'Air, Water, and Soil Health',
    theory:
      'Pollution happens when harmful substances enter air, water, or soil. It can damage ecosystems, affect health, and reduce quality of life.',
    bulletPoints: [
      'Air pollution can trigger respiratory disease and lower productivity.',
      'Water pollution affects drinking water and aquatic biodiversity.',
      'Reducing waste and emissions improves public and ecosystem health.',
    ],
    ecoAction:
      'Support clean transport and avoid littering in streets and water systems.',
    questions: [
      {
        question: 'Which is a major source of urban air pollution?',
        options: [
          'Vehicle exhaust',
          'Cloud formation',
          'Plant growth',
          'Solar flares',
        ],
        answer: 0,
        explanation:
          'Vehicle exhaust releases pollutants such as nitrogen oxides and particulates.',
      },
      {
        question: 'Water pollution can directly harm:',
        options: [
          'Only desert animals',
          'Fish and freshwater ecosystems',
          'Only mountain rocks',
          'Only underground metals',
        ],
        answer: 1,
        explanation:
          'Contaminated water harms fish, plants, and organisms that rely on clean water.',
      },
      {
        question: 'What is a good personal step to reduce pollution?',
        options: [
          'Burn household waste',
          'Dump oil into drains',
          'Use public transport when possible',
          'Leave plastic in open fields',
        ],
        answer: 2,
        explanation:
          'Public transport lowers per-person emissions and helps reduce city pollution.',
      },
      {
        question: 'Soil pollution can reduce:',
        options: [
          'Crop quality and safety',
          'Sunlight intensity',
          'Wind speed',
          'Ocean salinity',
        ],
        answer: 0,
        explanation:
          'Contaminated soil can reduce crop yields and introduce toxins into food chains.',
      },
    ],
  },
  {
    id: 'recycling',
    topic: 'Recycling',
    game: 'recycling-sort',
    visualTitle: 'Circular Resource Use',
    theory:
      'Recycling turns used materials into new products. It conserves resources, saves energy, and reduces landfill pressure.',
    bulletPoints: [
      'Separating dry and wet waste improves recycling efficiency.',
      'Recycling metals and paper saves energy compared with new production.',
      'A circular economy keeps materials in use for longer.',
    ],
    ecoAction:
      'Sort waste correctly and reuse containers before discarding them.',
    questions: [
      {
        question: 'What is the main benefit of recycling aluminum?',
        options: [
          'It uses more energy than mining',
          'It saves significant energy',
          'It cannot be reused',
          'It increases landfill use',
        ],
        answer: 1,
        explanation:
          'Recycling aluminum requires far less energy than producing it from raw ore.',
      },
      {
        question: 'Which action helps recycling systems most?',
        options: [
          'Mixing food waste with paper',
          'Sorting waste into proper bins',
          'Burning plastics at home',
          'Throwing glass in rivers',
        ],
        answer: 1,
        explanation:
          'Source segregation keeps recyclable materials clean and easier to process.',
      },
      {
        question: 'A circular economy aims to:',
        options: [
          'Use products once and discard them',
          'Maximize landfill dependency',
          'Keep materials in use and recover them',
          'Ban all manufacturing',
        ],
        answer: 2,
        explanation:
          'Circular systems recover, reuse, and remanufacture materials to cut waste.',
      },
      {
        question: 'Which material is often highly recyclable?',
        options: ['Glass', 'Food scraps in mixed trash', 'Wet paper', 'Painted soil'],
        answer: 0,
        explanation:
          'Glass can often be recycled repeatedly with proper sorting and collection.',
      },
    ],
  },
  {
    id: 'wildlife-conservation',
    topic: 'Wildlife Conservation',
    game: 'habitat-rescue',
    visualTitle: 'Protecting Ecosystems',
    theory:
      'Wildlife conservation protects species and habitats. Healthy ecosystems provide food security, climate stability, and biodiversity.',
    bulletPoints: [
      'Habitat loss is one of the biggest threats to wildlife.',
      'Protected areas and community stewardship preserve biodiversity.',
      'Reducing illegal trade and pollution supports species recovery.',
    ],
    ecoAction:
      'Support habitat restoration efforts and avoid products linked to wildlife exploitation.',
    questions: [
      {
        question: 'A primary threat to wildlife is:',
        options: ['Habitat destruction', 'Moonlight', 'Rainfall cycles', 'Natural migration'],
        answer: 0,
        explanation:
          'When habitats are destroyed, species lose food, shelter, and breeding grounds.',
      },
      {
        question: 'Why are protected reserves important?',
        options: [
          'They increase poaching rates',
          'They safeguard habitats and species',
          'They remove all local communities',
          'They stop all plant growth',
        ],
        answer: 1,
        explanation:
          'Reserves preserve critical habitats and support long-term ecological balance.',
      },
      {
        question: 'A responsible consumer choice is to:',
        options: [
          'Buy products from illegal wildlife trade',
          'Ignore species labels',
          'Choose certified sustainable products',
          'Support habitat-clearing goods',
        ],
        answer: 2,
        explanation:
          'Certified products reduce pressure on endangered species and ecosystems.',
      },
      {
        question: 'Biodiversity is important because it:',
        options: [
          'Weakens ecosystems',
          'Makes food systems unstable',
          'Supports resilient ecosystems',
          'Eliminates pollination',
        ],
        answer: 2,
        explanation:
          'More biodiversity usually means stronger ecosystem resilience and stability.',
      },
    ],
  },
  {
    id: 'sustainable-living',
    topic: 'Sustainable Living',
    game: 'sustainable-choice',
    visualTitle: 'Daily Choices With Lower Impact',
    theory:
      'Sustainable living means using resources wisely so future generations can meet their needs too. It combines personal habits with community action.',
    bulletPoints: [
      'Energy, water, and transport choices significantly affect footprints.',
      'Buying durable products reduces waste and repeated consumption.',
      'Small daily habits add up when practiced consistently.',
    ],
    ecoAction:
      'Adopt low-waste routines, conserve water, and choose durable local products.',
    questions: [
      {
        question: 'A sustainable habit at home is to:',
        options: [
          'Leave taps running',
          'Fix leaks and use water efficiently',
          'Use disposable items every day',
          'Ignore energy ratings',
        ],
        answer: 1,
        explanation:
          'Fixing leaks and using efficient fixtures saves both water and energy.',
      },
      {
        question: 'Which shopping choice supports sustainability?',
        options: [
          'Frequent impulse purchases',
          'Durable and repairable products',
          'Products with excessive packaging only',
          'Single-use options whenever possible',
        ],
        answer: 1,
        explanation:
          'Durable products reduce waste by lasting longer and needing fewer replacements.',
      },
      {
        question: 'Sustainable transport for short trips is often:',
        options: ['Driving alone', 'Walking or cycling', 'Idling in traffic', 'Using larger engines'],
        answer: 1,
        explanation:
          'Walking and cycling reduce emissions and improve local air quality.',
      },
      {
        question: 'Community-level sustainability improves when people:',
        options: [
          'Avoid local environmental efforts',
          'Ignore waste segregation',
          'Support recycling and green initiatives',
          'Increase avoidable consumption',
        ],
        answer: 2,
        explanation:
          'Collective participation in green initiatives creates large long-term impact.',
      },
    ],
  },
  {
    id: 'green-city-planning',
    topic: 'Green City Planning',
    game: 'eco-city-sim',
    visualTitle: 'Real-World Sustainability Decisions',
    theory:
      'Green city planning balances public needs, budget limits, and environmental impact. Policies in transport, waste, energy, and water directly affect emissions and quality of life.',
    bulletPoints: [
      'Sustainable transport reduces congestion and carbon footprint.',
      'Segregated waste systems increase recycling and reduce landfill pressure.',
      'Distributed renewable energy improves resilience and lowers pollution.',
    ],
    ecoAction:
      'Support local planning policies that expand public transport and clean energy access.',
    questions: [
      {
        question: 'Which city policy usually cuts transport emissions fastest?',
        options: ['More parking supply', 'Public transport upgrades', 'Longer traffic lights', 'Wider highways only'],
        answer: 1,
        explanation:
          'Reliable public transport can reduce private vehicle use and lower emissions quickly.',
      },
      {
        question: 'Why is source segregation important in cities?',
        options: ['It increases mixed landfill waste', 'It lowers recycling quality', 'It improves recycling recovery rates', 'It removes need for collection systems'],
        answer: 2,
        explanation:
          'Sorting waste at source keeps materials cleaner and easier to recover at scale.',
      },
      {
        question: 'A resilient city energy strategy should prioritize:',
        options: ['Only diesel backup', 'Distributed renewables and storage', 'No demand management', 'Higher peak consumption'],
        answer: 1,
        explanation:
          'Distributed generation with storage improves reliability and reduces fossil dependence.',
      },
      {
        question: 'A sustainable water policy focuses on:',
        options: ['Ignoring leakage', 'Higher extraction only', 'Rainwater harvesting and leak control', 'Single-use tanker dependency'],
        answer: 2,
        explanation:
          'Harvesting and leak reduction improve long-term water security.',
      },
    ],
  },
]

export const badgeCatalog = [
  {
    id: 'eco-starter',
    name: 'Eco Starter',
    description: 'Maintain a 7-day streak with daily eco learning.',
  },
  {
    id: 'eco-champion',
    name: 'Eco Champion',
    description: 'Reach a 30-day streak of consistent environmental learning.',
  },
  {
    id: 'quiz-master',
    name: 'Quiz Master',
    description: 'Score 100% in any topic quiz.',
  },
]

export const missionCatalog = [
  {
    id: 'complete-3-lessons',
    title: 'Complete 3 lessons',
    description: 'Pass any three lessons to unlock this mission reward.',
    target: 3,
    rewardXp: 30,
  },
  {
    id: 'score-80-quiz',
    title: 'Score 80% in quiz',
    description: 'Reach at least 80% in any lesson quiz.',
    target: 80,
    rewardXp: 40,
  },
]

export const dailyQuestions = [
  {
    id: 'dq-1',
    question: 'Which action best reduces plastic pollution in daily life?',
    options: [
      'Use single-use plastic bottles',
      'Carry a reusable bottle and bag',
      'Burn plastic waste at home',
      'Throw waste in open fields',
    ],
    answer: 1,
  },
  {
    id: 'dq-2',
    question: 'A strong way to save household energy is:',
    options: [
      'Leave chargers plugged in all day',
      'Use LED lights and switch off unused devices',
      'Keep AC at the lowest setting constantly',
      'Run half-load washing cycles',
    ],
    answer: 1,
  },
  {
    id: 'dq-3',
    question: 'What helps protect biodiversity most directly?',
    options: [
      'Habitat restoration and protection',
      'Clearing forests for short-term use',
      'Illegal wildlife trade',
      'Dumping chemicals in rivers',
    ],
    answer: 0,
  },
  {
    id: 'dq-4',
    question: 'Which commute choice usually has the lowest emissions per person?',
    options: ['Solo car trip', 'Public transport', 'Idling in traffic', 'Short flights'],
    answer: 1,
  },
  {
    id: 'dq-5',
    question: 'Recycling works best when:',
    options: [
      'Waste is mixed together',
      'Materials are segregated at source',
      'All waste is burned',
      'Glass is thrown with wet trash',
    ],
    answer: 1,
  },
]
