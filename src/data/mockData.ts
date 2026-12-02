import { ReviewItem, CarouselSlide } from '../types';

export const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: 'slide-1',
    titlePrefix: 'Fritadeira Elétrica',
    titleHighlight: 'Philco Air Fryer 4L',
    productTitle: 'Fritadeira Elétrica Philco Air Fryer 4L Digital Chrome',
    ctaText: 'Confira →',
    imageUrl: '/src/assets/images/airfryer_hero_1794240942459.jpg',
    reviewId: 'airfryer-2025',
    badge: 'Cozinha · Nº 1 em Vendas'
  },
  {
    id: 'slide-2',
    titlePrefix: 'Chuveiro Elétrico',
    titleHighlight: 'Lorenzetti Acqua Duo',
    productTitle: 'Chuveiro Elétrico Lorenzetti Acqua Duo Ultra Branco 7800W',
    ctaText: 'Confira →',
    imageUrl: '/src/assets/images/chuveiro_eletrico_1794240942647.jpg',
    reviewId: 'chuveiro-eletrico',
    badge: 'Banheiro · Mais Avaliado'
  },
  {
    id: 'slide-3',
    titlePrefix: 'Kit Organizador',
    titleHighlight: 'Vidro e Bambu',
    productTitle: 'Kit Organizadores Herméticos de Vidro com Tampa de Bambu',
    ctaText: 'Confira →',
    imageUrl: '/src/assets/images/organizacao_cozinha_1794240943423.jpg',
    reviewId: 'como-organizar-cozinha',
    badge: 'Cozinha · Tendência'
  },
  {
    id: 'slide-4',
    titlePrefix: 'Mop Spray',
    titleHighlight: 'FlashLimp Original',
    productTitle: 'Mop Spray com Reservatório FlashLimp Microfibra Original',
    ctaText: 'Confira →',
    imageUrl: '/src/assets/images/mop_spray_limpeza_1794240943106.jpg',
    reviewId: 'mop-spray',
    badge: 'Limpeza · Praticidade'
  },
  {
    id: 'slide-5',
    titlePrefix: 'Vinho Chileno',
    titleHighlight: 'Concha Y Toro',
    productTitle: 'Vinho Chileno Tinto Concha Y Toro Reservado Cabernet Sauvignon 750ml',
    ctaText: 'Confira →',
    imageUrl: 'https://http2.mlstatic.com/D_NQ_NP_656843-MLA114959652295_072026-O.webp',
    reviewId: 'vinho-chileno-concha-y-toro',
    badge: 'Gourmet · Destaque'
  }
];

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'airfryer-2025',
    title: 'Melhor Air Fryer 2025: Top 10 modelos e como escolher',
    category: 'cozinha',
    rating: 4.8,
    ratingStarsCount: 3,
    reviewCount: 1420,
    imageUrl: '/src/assets/images/airfryer_hero_1794240942459.jpg',
    readTime: '6 min de leitura',
    summary: 'Avaliamos potência, facilidade de limpeza e tecnologia antiaderente das principais fritadeiras elétricas do mercado brasileiro.',
    fullReview: 'As fritadeiras elétricas sem óleo se consolidaram como item obrigatório na cozinha moderna. Em nossos testes laboratoriais de 2025, analisamos o consumo elétrico, tempo de preparo de batatas e carnes, durabilidade do cesto antiaderente e nível de ruído em operação contínua.',
    topPickBadge: 'Escolha Nº 1 do Editor',
    priceEstimate: 'R$ 389 - R$ 749',
    pros: [
      'Cesto com tecnologia antiaderente cerâmica ultra-resistente',
      'Painel touch intuitivo com 8 programas automáticos pré-configurados',
      'Economia de até 40% de energia comparada ao forno convencional',
      'Design compacto com capacidade interna útil de 4.5 litros'
    ],
    cons: [
      'Cabo de energia ligeiramente curto (cerca de 90 cm)',
      'Avisos sonoros de fim de cozimento um pouco altos'
    ],
    specs: [
      { label: 'Marca / Fabricante', value: 'Philco Eletrônicos Brasil' },
      { label: 'Modelo', value: 'Air Fryer Digital Chrome Touch' },
      { label: 'Capacidade Total Útil', value: '4.5 Litros (cesto quadrado)' },
      { label: 'Potência Elétrica', value: '1500W a 1800W de alta performance' },
      { label: 'Faixa de Temperatura', value: '80°C a 200°C com controle digital' },
      { label: 'Temporizador (Timer)', value: 'Até 60 minutos com aviso sonoro e desligamento automático' },
      { label: 'Revestimento Antiaderente', value: 'Cerâmica Maxx Clean livre de PFOA e atóxico' },
      { label: 'Tensão / Voltagem', value: '127V ou 220V (Plugue ABNT 3 pinos)' },
      { label: 'Consumo Energético', value: '1,5 kWh (Selo Procel A - Baixo consumo)' },
      { label: 'Dimensões (A x L x P)', value: '34,5 x 29,5 x 36,0 cm' },
      { label: 'Garantia de Fábrica', value: '12 meses oficial com rede de assistência nacional' }
    ],
    storeLinks: [
      { store: 'Amazon Brasil', price: 'R$ 389,90', url: 'https://amazon.com.br', isBestPrice: true },
      { store: 'Mercado Livre', price: 'R$ 409,00', url: 'https://mercadolivre.com.br' },
      { store: 'Magazine Luiza', price: 'R$ 419,90', url: 'https://magazineluiza.com.br' }
    ],
    expertVerdict: 'Para quem busca praticidade com comida crocante e saudável no dia a dia, os modelos digitais com cesto quadrado oferecem a melhor distribuição térmica e facilidade no pós-uso.',
    customerReviews: [
      {
        id: 'rev-af-1',
        author: 'Mariana S.',
        rating: 5,
        date: '14 de janeiro de 2025',
        title: 'Sensacional, superou muito minhas expectativas!',
        comment: 'Comprei com um pouco de receio por já ter tido outra marca que descascou o cesto, mas essa Philco é perfeita! As batatas ficam crocantes de verdade e o frango fica dourado por fora e suculento por dentro. Cesto antiaderente muito fácil de lavar com esponja macia. Entrega Full do Mercado Livre chegou em 18 horas!',
        verifiedPurchase: true,
        likesCount: 142
      },
      {
        id: 'rev-af-2',
        author: 'Carlos Eduardo R.',
        rating: 5,
        date: '3 de fevereiro de 2025',
        title: 'Silenciosa, espaçosa e acabamento premium',
        comment: 'O painel digital touch é muito elegante e responsivo. É bem mais silenciosa que os modelos de entrada. Cabe um frango inteiro pequeno tranquilamente. Economizou muito o consumo de gás aqui em casa.',
        verifiedPurchase: true,
        likesCount: 89
      },
      {
        id: 'rev-af-3',
        author: 'Juliana P. Albuquerque',
        rating: 5,
        date: '28 de janeiro de 2025',
        title: 'Melhor compra do ano para a minha cozinha',
        comment: 'Uso praticamente todos os dias. Faço pão de queijo, carnes, legumes grelhados e bolo. Não faz fumaça e a cozinha não fica com cheiro de gordura. Recomendo de olhos fechados!',
        verifiedPurchase: true,
        likesCount: 65
      }
    ],
    keywords: [
      'melhor air fryer 2025',
      'fritadeira eletrica sem oleo',
      'air fryer philco 4l',
      'air fryer custo beneficio brasil',
      'qual air fryer comprar em 2025',
      'mercado livre entrega full',
      'fritadeira antiaderente facil de limpar',
      'air fryer 110v 220v'
    ],
    geoHighlights: [
      'Entrega Full em 24h para São Paulo, Rio de Janeiro, Minas Gerais e capitais',
      'Voltagens 127V ou 220V no padrão brasileiro de tomadas ABNT',
      'Garantia oficial de 12 meses com Nota Fiscal Eletrônica no Brasil',
      'Rede de assistência técnica autorizada em todos os estados brasileiros'
    ]
  },
  {
    id: 'chuveiro-eletrico',
    title: 'Chuveiro Elétrico: Guia Completo',
    category: 'banheiro',
    rating: 4.7,
    ratingStarsCount: 2,
    reviewCount: 980,
    imageUrl: '/src/assets/images/chuveiro_eletrico_1794240942647.jpg',
    readTime: '5 min de leitura',
    summary: 'Dicas práticas para escolher chuveiros eletrônicos potentes, com controle gradual de temperatura e jato uniforme.',
    fullReview: 'Chegar em casa e tomar um banho revigorante depende diretamente do chuveiro certo. Testamos a pressão necessária, facilidade de troca de resistência sem ferramentas e durabilidade dos componentes contra acúmulo de cloro e calcário.',
    topPickBadge: 'Mais Confortável',
    priceEstimate: 'R$ 159 - R$ 420',
    pros: [
      'Controle eletrônico de temperatura por haste de fácil alcance',
      'Espalhador largo tipo ducha para cobertura completa do corpo',
      'Compatível com sistema solar e aquecimento a gás',
      'Engate rápido que facilita a instalação em menos de 10 minutos'
    ],
    cons: [
      'Exige disjuntor de 50A e fiação de 10mm² para versões 127V',
      'Pressão mínima de água recomendada de 2 mca'
    ],
    specs: [
      { label: 'Marca / Fabricante', value: 'Lorenzetti S.A.' },
      { label: 'Modelo', value: 'Acqua Duo Ultra Eletrônico Branco' },
      { label: 'Potência Máxima', value: '7800W (220V) / 5500W (127V)' },
      { label: 'Tipo de Comando', value: 'Eletrônico gradual por haste de fácil alcance' },
      { label: 'Tipo de Resistência', value: 'Loren Ultra em cartucho (troca rápida sem ferramentas)' },
      { label: 'Pressão de Trabalho', value: '10 a 400 kPa (1 a 40 metros de coluna de água)' },
      { label: 'Material da Carcaça', value: 'Termoplástico de engenharia de alta resistência' },
      { label: 'Fiação Recomendada', value: '6 mm² para 220V / 10 mm² para 127V' },
      { label: 'Disjuntor Adequado', value: '40A (220V) / 50A (127V)' },
      { label: 'Compatibilidade de Aquecimento', value: 'Compatível com aquecimento solar e a gás' },
      { label: 'Garantia', value: '12 meses do fabricante no Brasil' }
    ],
    storeLinks: [
      { store: 'Amazon Brasil', price: 'R$ 189,00', url: 'https://amazon.com.br', isBestPrice: true },
      { store: 'Leroy Merlin', price: 'R$ 199,90', url: 'https://leroymerlin.com.br' },
      { store: 'Mercado Livre', price: 'R$ 192,50', url: 'https://mercadolivre.com.br' }
    ],
    expertVerdict: 'Modelos eletrônicos com haste prolongadora eliminam o choque térmico e reduzem o desperdício de energia nas estações de transição como primavera e outono.',
    customerReviews: [
      {
        id: 'rev-ch-1',
        author: 'Roberto Fontes',
        rating: 5,
        date: '20 de janeiro de 2025',
        title: 'Banho de hotel na minha casa!',
        comment: 'Ducha fantástica! O volume de água é muito generoso e a temperatura é regulada no milímetro através da haste, sem precisar desligar o chuveiro. Esquenta muito bem até nos dias frios de inverno.',
        verifiedPurchase: true,
        likesCount: 112
      },
      {
        id: 'rev-ch-2',
        author: 'Camila Neves',
        rating: 5,
        date: '10 de fevereiro de 2025',
        title: 'Design lindo e instalação descomplicada',
        comment: 'Eu mesma instalei usando o engate rápido que acompanha na caixa, levou nem 15 minutos com veda-rosca. O acabamento branco clean combinou perfeitamente com os azulejos do banheiro.',
        verifiedPurchase: true,
        likesCount: 74
      }
    ],
    keywords: [
      'chuveiro lorenzetti acqua duo ultra',
      'melhor chuveiro eletrico 220v',
      'chuveiro e ducha lorenzetti',
      'resistencia loren ultra durabilidade',
      'chuveiro potente inverno brasil',
      'mercado livre frete gratis chuveiro',
      'chuveiro com controle eletronico temperatura'
    ],
    geoHighlights: [
      'Projetado para as pressões hidráulicas e encanamentos das residências no Brasil',
      'Disponível em 127V (5500W) e 220V (7800W) para todas as regiões do país',
      'Fabricação 100% nacional com peças e resistências em qualquer loja de construção',
      'Garantia oficial Lorenzetti com Nota Fiscal e suporte local'
    ]
  },
  {
    id: 'como-organizar-cozinha',
    title: 'Como Organizar sua Cozinha',
    category: 'cozinha',
    rating: 4.6,
    ratingStarsCount: 2,
    reviewCount: 754,
    imageUrl: '/src/assets/images/organizacao_cozinha_1794240943423.jpg',
    readTime: '4 min de leitura',
    summary: 'Acessórios, potes herméticos de vidro com bambu e aramados que triplicam o espaço de armários e gavetas.',
    fullReview: 'Uma cozinha organizada economiza tempo no preparo de receitas e evita desperdício de alimentos perecíveis. Neste guia especial do Te Achei, selecionamos kits de potes herméticos que mantêm os temperos e grãos secos, além de organizadores suspensos para pratos e xícaras.',
    topPickBadge: 'Organização Prática',
    priceEstimate: 'R$ 89 - R$ 240',
    pros: [
      'Vidro borossilicato de alta resistência a impactos térmicos',
      'Tampas herméticas de bambu antibacteriano com anel de silicone',
      'Acompanha cartela de etiquetas impermeáveis personalizadas',
      'Otimização vertical de até 60% do espaço de armários'
    ],
    cons: [
      'Não recomendamos lavagem da tampa de bambu em lava-louças'
    ],
    specs: [
      { label: 'Itens Inclusos no Kit', value: '12 a 24 potes herméticos com tampas correspondentes' },
      { label: 'Volumes dos Recipientes', value: '250ml, 500ml, 800ml, 1200ml e 1800ml' },
      { label: 'Material dos Recipientes', value: 'Vidro borossilicato 100% livre de chumbo' },
      { label: 'Material das Tampas', value: 'Bambu natural tratado antibacteriano' },
      { label: 'Sistema de Vedação', value: 'Anel de silicone atóxico alimentício de alta compressão' },
      { label: 'Resistência Térmica', value: '-20°C (congelador) até 300°C (vidro em forno/micro-ondas)' },
      { label: 'Acessórios Inclusos', value: 'Cartela de etiquetas à prova d’água e caneta giz líquida' },
      { label: 'Indicação de Uso', value: 'Grãos secos, farinhas, especiarias, café, massas e biscoitos' },
      { label: 'Garantia', value: '6 meses contra defeitos de fabricação' }
    ],
    storeLinks: [
      { store: 'Shopee Brasil', price: 'R$ 89,90', url: 'https://shopee.com.br', isBestPrice: true },
      { store: 'Amazon Brasil', price: 'R$ 109,00', url: 'https://amazon.com.br' },
      { store: 'Mercado Livre', price: 'R$ 98,00', url: 'https://mercadolivre.com.br' }
    ],
    expertVerdict: 'Padronizar potes transparentes etiquetados é o método mais eficaz contra compras duplicadas no supermercado e perda de validade de mantimentos.',
    keywords: [
      'potes hermeticos de vidro tampa bambu',
      'organizacao de armarios de cozinha',
      'porta mantimentos vedacao silicone',
      'kit organizadores hermeticos vidro',
      'cozinha moderna pinterest brasil',
      'comprar potes hermeticos mercado livre atacado'
    ],
    geoHighlights: [
      'Embalagem reforçada anti-impacto com plástico bolha duplo para transporte no Brasil',
      'Envio rápido com Nota Fiscal e seguro total de carga',
      'Vidro borossilicato resistente a variações térmicas e ao clima tropical'
    ]
  },
  {
    id: 'mop-spray',
    title: 'Mop Spray: Limpeza fácil',
    category: 'limpeza',
    rating: 4.5,
    ratingStarsCount: 2,
    reviewCount: 1120,
    imageUrl: '/src/assets/images/mop_spray_limpeza_1794240943106.jpg',
    readTime: '4 min de leitura',
    summary: 'Adeus ao rodo e pano de chão molhado: testamos o alcance do gatilho e a absorção da microfibra em porcelanatos e laminados.',
    fullReview: 'O Mop com reservatório integrado revolucionou a manutenção diária da casa. Esqueça baldes pesados e mãos em contato com água suja ou produtos químicos agressivos. Com um simples acionamento no cabo, você pulveriza a quantidade exata de limpador.',
    topPickBadge: 'Melhor Custo-Benefício',
    priceEstimate: 'R$ 54 - R$ 119',
    pros: [
      'Cabeça articulada 360° alcança cantos embaixo de camas e sofás',
      'Reservatório de 400ml suficiente para limpar apartamentos inteiros',
      'Refis de microfibra laváveis em máquina por centenas de ciclos',
      'Não risca porcelanato polido nem estufa pisos laminados'
    ],
    cons: [
      'Não indicado para limpeza pesada de pós-obra ou terra densa',
      'Gatilho requer acionamento suave para não cansar o pulso'
    ],
    specs: [
      { label: 'Marca / Fabricante', value: 'FlashLimp Indústria e Comércio' },
      { label: 'Modelo', value: 'Mop Spray com Gatilho Anatômico e Reservatório' },
      { label: 'Capacidade do Tanque', value: '400 ml com vedação de silicone' },
      { label: 'Comprimento do Cabo', value: '128 cm em alumínio anodizado ultraleve' },
      { label: 'Largura da Base', value: '40 cm com sistema de velcro de fixação rápida' },
      { label: 'Material do Refil', value: '100% Microfibra de alto rendimento' },
      { label: 'Articulação do Cabeçote', value: 'Giro 360° para limpar debaixo de móveis e cantos' },
      { label: 'Indicação de Pisos', value: 'Porcelanatos polidos, laminados, tacos de madeira e cerâmicas' },
      { label: 'Lavável em Máquina', value: 'Sim, suporta mais de 100 lavagens sem perder o poder estático' },
      { label: 'Garantia', value: '12 meses oficial do fabricante no Brasil' }
    ],
    storeLinks: [
      { store: 'Amazon Brasil', price: 'R$ 64,90', url: 'https://amazon.com.br', isBestPrice: true },
      { store: 'Mercado Livre', price: 'R$ 69,00', url: 'https://mercadolivre.com.br' },
      { store: 'Magazine Luiza', price: 'R$ 72,50', url: 'https://magazineluiza.com.br' }
    ],
    expertVerdict: 'É a ferramenta mais eficiente já inventada para quem tem pets ou crianças em casa e precisa de limpeza rápida sem montar estrutura de faxina.',
    customerReviews: [
      {
        id: 'rev-mop-1',
        author: 'Tatiana R.',
        rating: 5,
        date: '25 de janeiro de 2025',
        title: 'Salvou minha rotina e minha coluna!',
        comment: 'A melhor invenção para quem mora em apartamento! Limpa sem encharcar o porcelanato e não preciso mais molhar a mão em balde de água suja. O refil dura meses e lava fácil na máquina.',
        verifiedPurchase: true,
        likesCount: 98
      },
      {
        id: 'rev-mop-2',
        author: 'Diego Martins',
        rating: 5,
        date: '2 de fevereiro de 2025',
        title: 'Prático e muito resistente',
        comment: 'O spray espalha perfeitamente a névoa de desinfetante sem gotejar. O cabo de alumínio é leve e a cabeça gira 360°, entrando fácil embaixo do sofá.',
        verifiedPurchase: true,
        likesCount: 52
      }
    ],
    keywords: [
      'mop spray flashlimp original',
      'melhor mop spray limpeza facil',
      'mop com reservatorio microfibra',
      'como limpar porcelanato sem riscar',
      'mop spray mercado livre full',
      'vassoura magica com borrifador'
    ],
    geoHighlights: [
      'Ideal para pisos de cerâmica, porcelanato e laminados comuns no Brasil',
      'Refis de microfibra de fácil reposição em todo o território nacional',
      'Envio expresso Full com rastreamento detalhado',
      'Garantia do fabricante de 12 meses no Brasil'
    ]
  },
  {
    id: 'vinho-chileno-concha-y-toro',
    title: 'Vinho Chileno Tinto Concha Y Toro Reservado Cabernet Sauvignon 750ml',
    category: 'cozinha',
    rating: 4.8,
    ratingStarsCount: 3,
    reviewCount: 3840,
    imageUrl: 'https://http2.mlstatic.com/D_NQ_NP_656843-MLA114959652295_072026-O.webp',
    readTime: '4 min de leitura',
    summary: 'Avaliamos sabor, notas de degustação e harmonização do vinho tinto chileno mais vendido do Mercado Livre.',
    fullReview: 'O Concha y Toro Reservado Cabernet Sauvignon é um clássico do Vale Central chileno. Apresenta coloração rubi intensa, notas marcantes de frutas vermelhas como ameixa e cassis, com taninos aveludados e acidez equilibrada.',
    topPickBadge: 'Campeão de Vendas',
    priceEstimate: 'R$ 22,90',
    pros: [
      'Excelente equilíbrio entre acidez e taninos para o dia a dia',
      'Harmoniza perfeitamente com massas ao molho vermelho, queijos e carnes',
      'Preço imbatível com procedência original garantida',
      'Embalagem segura com entrega rápida Mercado Envios Full'
    ],
    cons: [
      'Graduação alcoólica de 12.5% requer consumo com moderação',
      'Rolha tradicional que exige saca-rolhas manual'
    ],
    specs: [
      { label: 'País de Origem', value: 'Chile' },
      { label: 'Região / Terroir', value: 'Valle Central' },
      { label: 'Vinícola / Produtor', value: 'Viña Concha y Toro S.A.' },
      { label: 'Uva / Casta', value: '100% Cabernet Sauvignon' },
      { label: 'Tipo de Vinho', value: 'Fino Tinto Seco' },
      { label: 'Volume Líquido', value: '750 ml' },
      { label: 'Teor Alcoólico', value: '12.5% Vol.' },
      { label: 'Temperatura Ideal de Serviço', value: '16°C a 18°C' },
      { label: 'Potencial de Guarda', value: '3 a 5 anos mantido em local fresco e ao abrigo da luz' },
      { label: 'Tipo de Fechamento', value: 'Rolha de cortiça natural' },
      { label: 'Harmonização Recomendada', value: 'Carnes vermelhas assadas, churrasco, massas ao molho vermelho e queijos maturados' },
      { label: 'Registro de Importação', value: 'Importação oficial com selo fiscal no Brasil' }
    ],
    storeLinks: [
      { store: 'Mercado Livre Oficial', price: 'R$ 22,90', url: 'https://meli.la/1yAmLCA', isBestPrice: true }
    ],
    expertVerdict: 'Pelo valor de R$ 22,90, é simplesmente o vinho de melhor custo-benefício do mercado brasileiro para refeições e confraternizações.',
    customerReviews: [
      {
        id: 'rev-vn-1',
        author: 'Rodrigo Alencar',
        rating: 5,
        date: '28 de janeiro de 2025',
        title: 'Vinho excelente para o dia a dia, imbatível pelo preço!',
        comment: 'Compro sempre em caixas fechadas. É um vinho muito redondo, frutado e desce fácil. Não dá dor de cabeça no dia seguinte. Pelo preço de R$ 22,90 não tem concorrente no Brasil.',
        verifiedPurchase: true,
        likesCount: 164
      },
      {
        id: 'rev-vn-2',
        author: 'Patricia Gomide',
        rating: 5,
        date: '5 de fevereiro de 2025',
        title: 'Chegou perfeito, garrafas muito bem protegidas',
        comment: 'O Mercado Livre Full entregou no dia seguinte em caixa com divisórias e plástico bolha reforçado. Nenhuma garrafa quebrou. Produto 100% original.',
        verifiedPurchase: true,
        likesCount: 88
      },
      {
        id: 'rev-vn-3',
        author: 'Renato S. Mendes',
        rating: 5,
        date: '14 de janeiro de 2025',
        title: 'Saboroso e encorpado na medida certa',
        comment: 'Harmonizou muito bem com churrasco e tábua de queijos. Recomendo deixar respirar uns 10 minutos antes de servir para liberar todo o aroma.',
        verifiedPurchase: true,
        likesCount: 47
      }
    ],
    keywords: [
      'vinho concha y toro reservado cabernet sauvignon',
      'vinho chileno bom e barato brasil',
      'harmonizacao churrasco massas queijo',
      'comprar vinho mercado livre oficial 750ml',
      'melhor vinho dia a dia ate 30 reais',
      'vinho tinto seco vale central chile',
      'entrega full vinho sem quebrar'
    ],
    geoHighlights: [
      'Importação oficial com selo fiscal IPI de autenticidade no Brasil',
      'Embalagem inflável com certificação anti-quebra para envio interestadual',
      'Entrega no mesmo dia em capitais e regiões metropolitanas selecionadas',
      'Procedência garantida por loja oficial do Mercado Livre'
    ]
  },
  {
    id: 'aspirador-robo',
    title: 'Aspirador Robô Inteligente: Mapeamento a Laser',
    category: 'limpeza',
    rating: 4.9,
    ratingStarsCount: 3,
    reviewCount: 640,
    imageUrl: '/src/assets/images/mop_spray_limpeza_1794240943106.jpg',
    readTime: '7 min de leitura',
    summary: 'Comparamos modelos com sensor LiDAR, sucção para pelos de animais e retorno automático para a base.',
    fullReview: 'Para quem busca automação completa na limpeza diária, os robôs aspiradores com mapeamento inteligente salvam a planta da casa e evitam quedas ou colisões com móveis nobres.',
    topPickBadge: 'Alta Tecnologia',
    priceEstimate: 'R$ 990 - R$ 2.499',
    pros: [
      'Navegação precisa sem bater repetidamente nos móveis',
      'Agendamento de limpeza por cômodos via aplicativo de celular',
      'Escova especial antienroscamento de pelos e cabelos'
    ],
    cons: [
      'Requer retirar cabos e pequenos tapetes finos do chão'
    ],
    specs: [
      { label: 'Poder de Sucção', value: '4000 Pa' },
      { label: 'Autonomia', value: '150 minutos contínuos' },
      { label: 'Mapeamento', value: 'Sensor Laser LiDAR 3D' }
    ],
    storeLinks: [
      { store: 'Amazon Brasil', price: 'R$ 1.199,00', url: 'https://amazon.com.br', isBestPrice: true },
      { store: 'Mercado Livre', price: 'R$ 1.250,00', url: 'https://mercadolivre.com.br' }
    ],
    expertVerdict: 'Investimento que se paga rapidamente pelo ganho de horas livres no fim de semana.'
  },
  {
    id: 'torneira-gourmet',
    title: 'Torneira Gourmet Monocomando: Vale a Pena?',
    category: 'cozinha',
    rating: 4.6,
    ratingStarsCount: 2,
    reviewCount: 512,
    imageUrl: '/src/assets/images/organizacao_cozinha_1794240943423.jpg',
    readTime: '5 min de leitura',
    summary: 'Duchas extensoras, acabamento escovado ou cromado e pressão hidráulica necessária para uma instalação sem surpresas.',
    fullReview: 'As torneiras gourmet transformam a estética da bancada da cozinha e trazem a flexibilidade da mangueira extensora para lavar panelas grandes e a própria cuba.',
    priceEstimate: 'R$ 180 - R$ 560',
    pros: [
      'Bico com duplo jato (spray concentrado e arejador suave)',
      'Cartucho cerâmico com teste para mais de 500 mil acionamentos',
      'Mangueira flexível que alcança todos os cantos da cuba'
    ],
    cons: [
      'Necessita de boa pressão de água (mínimo 4 mca)'
    ],
    specs: [
      { label: 'Acabamento', value: 'Aço Inox 304 Escovado' },
      { label: 'Furo de Instalação', value: '35 mm padrão' }
    ],
    storeLinks: [
      { store: 'Amazon Brasil', price: 'R$ 199,90', url: 'https://amazon.com.br', isBestPrice: true }
    ],
    expertVerdict: 'Um upgrade de alto impacto visual e funcional para qualquer bancada de cozinha.'
  }
];
