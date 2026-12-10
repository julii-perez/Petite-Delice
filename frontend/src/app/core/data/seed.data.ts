import { Category, Recipe } from '../models/recipe.model';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-reposteria', name: 'Repostería', description: 'Tartaletas, masas finas y delicias de pastelería francesa.', icon: '🥐', accentColor: '#F8DDE4', isSystem: true },
  { id: 'cat-postres', name: 'Postres', description: 'Mousses, cremas, flanes y dulces para cerrar cualquier comida.', icon: '🍮', accentColor: '#E8E1F5', isSystem: true },
  { id: 'cat-tortas', name: 'Tortas y pasteles', description: 'Bizcochos esponjosos, tortas decoradas y pasteles artesanales.', icon: '🎂', accentColor: '#FBECEF', isSystem: true },
  { id: 'cat-galletas', name: 'Galletas', description: 'Crujientes, suaves, craqueladas y con especias aromáticas.', icon: '🍪', accentColor: '#F3EAE3', isSystem: true },
  { id: 'cat-desayunos', name: 'Desayunos', description: 'Opciones dulces y saladas para comenzar la mañana con calma.', icon: '🥞', accentColor: '#FDF4E3', isSystem: true },
  { id: 'cat-almuerzos', name: 'Almuerzos', description: 'Platos principales equilibrados, reconfortantes y llenos de sabor.', icon: '🍽️', accentColor: '#EBF5EE', isSystem: true },
  { id: 'cat-cenas', name: 'Cenas', description: 'Recetas ligeras, pastas y preparaciones elegantes para la noche.', icon: '🍝', accentColor: '#EFEBF8', isSystem: true },
  { id: 'cat-bebidas', name: 'Bebidas', description: 'Infusiones, lattes artesanales, limonadas y bebidas frías.', icon: '🍵', accentColor: '#EBF5EE', isSystem: true },
  { id: 'cat-panaderia', name: 'Panadería', description: 'Panes de masa madre, brioches y hogazas recién horneadas.', icon: '🥖', accentColor: '#F3EAE3', isSystem: true },
  { id: 'cat-saludable', name: 'Comida saludable', description: 'Bowls frescos, ensaladas tibias y cocina nutritiva de temporada.', icon: '🥗', accentColor: '#EBF5EE', isSystem: true }
];

export const INITIAL_RECIPES: Recipe[] = [
  {
    id: 'rec-tartaleta-frutos',
    title: 'Tartaleta de Frutos Rojos y Crema Diplomática',
    description: 'Base sablée crujiente de mantequilla rellena de suave crema diplomática de vainilla y frutos rojos frescos.',
    categoryId: 'cat-reposteria',
    categoryName: 'Repostería',
    difficulty: 'Media',
    prepTimeMinutes: 55,
    servings: 6,
    imageUrl: 'assets/images/recipe-tart.svg',
    ingredients: [
      { name: 'Harina de trigo', amount: '250', unit: 'g' },
      { name: 'Mantequilla fría', amount: '125', unit: 'g' },
      { name: 'Azúcar pulverizada', amount: '90', unit: 'g' },
      { name: 'Leche entera', amount: '300', unit: 'ml' },
      { name: 'Yemas de huevo', amount: '3', unit: 'unidades' },
      { name: 'Crema para batir', amount: '200', unit: 'ml' },
      { name: 'Fresas y arándanos', amount: '250', unit: 'g' },
      { name: 'Esencia de vainilla', amount: '1', unit: 'cdta' }
    ],
    steps: [
      'Mezcla la harina, el azúcar pulverizada y la mantequilla fría en cubos hasta lograr una textura arenosa.',
      'Integra una yema de huevo, forma un disco, envuelve y refrigera durante 30 minutos.',
      'Estira la masa, fórrala en un molde de tartaleta y hornea a 180 °C por 18 minutos con peso.',
      'Prepara la crema pastelera calentando la leche con vainilla y vertiéndola sobre las yemas batidas con maicena.',
      'Una vez fría la crema, incorpora la crema para batir montada con movimientos envolventes.',
      'Rellena la tartaleta fría y decora generosamente con frutos rojos frescos.'
    ],
    authorId: 'seed-admin',
    authorName: 'Atelier Petite Délice',
    isFeatured: true,
    isPopular: true,
    isSeed: true,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-01-10T10:00:00.000Z'
  },
  {
    id: 'rec-croissant-mantequilla',
    title: 'Croissants Artesanales de Mantequilla',
    description: 'Hojaldre dorado de capas aireadas con mantequilla fermentada y miga tierna estilo boulangerie.',
    categoryId: 'cat-panaderia',
    categoryName: 'Panadería',
    difficulty: 'Difícil',
    prepTimeMinutes: 120,
    servings: 8,
    imageUrl: 'assets/images/recipe-croissant.svg',
    ingredients: [
      { name: 'Harina de fuerza', amount: '500', unit: 'g' },
      { name: 'Mantequilla para laminar', amount: '250', unit: 'g' },
      { name: 'Leche tibia', amount: '260', unit: 'ml' },
      { name: 'Levadura fresca', amount: '15', unit: 'g' },
      { name: 'Azúcar', amount: '50', unit: 'g' },
      { name: 'Sal fina', amount: '10', unit: 'g' }
    ],
    steps: [
      'Amasa harina, leche, levadura, azúcar y sal hasta obtener una masa lisa y reposa en frío 1 hora.',
      'Encierra la lámina de mantequilla fría dentro de la masa estirada y realiza tres pliegues simples con reposos en frío.',
      'Estira la masa a 4 mm de grosor, corta triángulos alargados y enróllalos desde la base.',
      'Deja fermentar hasta que dupliquen su volumen y pincela suavemente con huevo batido.',
      'Hornea a 195 °C durante 18 a 20 minutos hasta lograr un dorado uniforme.'
    ],
    authorId: 'seed-admin',
    authorName: 'Atelier Petite Délice',
    isFeatured: true,
    isPopular: true,
    isSeed: true,
    createdAt: '2026-01-12T09:30:00.000Z',
    updatedAt: '2026-01-12T09:30:00.000Z'
  },
  {
    id: 'rec-risotto-champinones',
    title: 'Risotto Cremoso de Champiñones y Tomillo',
    description: 'Arroz arborio cocinado lentamente en caldo aromático con champiñones salteados y queso parmesano.',
    categoryId: 'cat-almuerzos',
    categoryName: 'Almuerzos',
    difficulty: 'Media',
    prepTimeMinutes: 40,
    servings: 4,
    imageUrl: 'assets/images/recipe-risotto.svg',
    ingredients: [
      { name: 'Arroz arborio', amount: '320', unit: 'g' },
      { name: 'Champiñones frescos', amount: '300', unit: 'g' },
      { name: 'Caldo de verduras caliente', amount: '1', unit: 'L' },
      { name: 'Cebolla blanca', amount: '1', unit: 'unidad' },
      { name: 'Queso parmesano rallado', amount: '80', unit: 'g' },
      { name: 'Mantequilla', amount: '40', unit: 'g' },
      { name: 'Tomillo fresco', amount: '2', unit: 'ramitas' }
    ],
    steps: [
      'Saltea los champiñones laminados con la mitad de la mantequilla y el tomillo; reserva.',
      'Sofríe la cebolla picada finamente y añade el arroz arborio para nacararlo 2 minutos.',
      'Agrega el caldo caliente cucharón a cucharón removiendo con suavidad hasta absorber cada porción.',
      'A los 18 minutos, retira del fuego, incorpora los champiñones, el resto de mantequilla y el parmesano.',
      'Reposa 2 minutos tapado y sirve de inmediato.'
    ],
    authorId: 'seed-admin',
    authorName: 'Chef Camille',
    isFeatured: true,
    isPopular: false,
    isSeed: true,
    createdAt: '2026-01-15T12:00:00.000Z',
    updatedAt: '2026-01-15T12:00:00.000Z'
  },
  {
    id: 'rec-galletas-lavanda',
    title: 'Galletas Craqueladas de Chocolate y Lavanda',
    description: 'Galletas suaves por dentro, crujientes por fuera, con cacao puro y un toque sutil de lavanda culinaria.',
    categoryId: 'cat-galletas',
    categoryName: 'Galletas',
    difficulty: 'Fácil',
    prepTimeMinutes: 30,
    servings: 16,
    imageUrl: 'assets/images/recipe-cookies.svg',
    ingredients: [
      { name: 'Chocolate semiamargo', amount: '180', unit: 'g' },
      { name: 'Harina de trigo', amount: '150', unit: 'g' },
      { name: 'Mantequilla', amount: '60', unit: 'g' },
      { name: 'Huevos', amount: '2', unit: 'unidades' },
      { name: 'Azúcar morena', amount: '120', unit: 'g' },
      { name: 'Azúcar pulverizada', amount: '80', unit: 'g' },
      { name: 'Lavanda culinaria seca', amount: '1', unit: 'cdta' }
    ],
    steps: [
      'Derrite el chocolate junto con la mantequilla a baño María y deja entibiar.',
      'Bate los huevos con el azúcar morena y la lavanda molida hasta aclarar la mezcla.',
      'Integra el chocolate derretido y luego la harina tamizada.',
      'Refrigera la masa 45 minutos, forma bolitas y rebózalas en azúcar pulverizada.',
      'Hornea a 180 °C durante 11 minutos hasta que aparezca el efecto craquelado.'
    ],
    authorId: 'seed-admin',
    authorName: 'Atelier Petite Délice',
    isFeatured: false,
    isPopular: true,
    isSeed: true,
    createdAt: '2026-01-18T15:00:00.000Z',
    updatedAt: '2026-01-18T15:00:00.000Z'
  },
  {
    id: 'rec-tostadas-durazno',
    title: 'Tostadas Francesas con Compota de Durazno',
    description: 'Rebanadas gruesas de pan brioche doradas en mantequilla con compota tibia de duraznos y miel.',
    categoryId: 'cat-desayunos',
    categoryName: 'Desayunos',
    difficulty: 'Fácil',
    prepTimeMinutes: 20,
    servings: 2,
    imageUrl: 'assets/images/recipe-toast.svg',
    ingredients: [
      { name: 'Pan brioche en rebanadas', amount: '4', unit: 'unidades' },
      { name: 'Huevos', amount: '2', unit: 'unidades' },
      { name: 'Leche', amount: '120', unit: 'ml' },
      { name: 'Canela en polvo', amount: '1', unit: 'cdta' },
      { name: 'Duraznos maduros', amount: '2', unit: 'unidades' },
      { name: 'Miel de abejas', amount: '2', unit: 'cdas' },
      { name: 'Mantequilla', amount: '20', unit: 'g' }
    ],
    steps: [
      'Cocina los duraznos en cubos con la miel y un chorrito de agua por 6 minutos hasta formar compota.',
      'Bate los huevos con la leche, canela y una pizca de vainilla.',
      'Sumerge cada rebanada de brioche por ambos lados sin dejar que se deshaga.',
      'Dora en sartén con mantequilla a fuego medio 3 minutos por lado.',
      'Sirve con la compota tibia por encima.'
    ],
    authorId: 'seed-admin',
    authorName: 'Chef Camille',
    isFeatured: false,
    isPopular: true,
    isSeed: true,
    createdAt: '2026-01-20T08:15:00.000Z',
    updatedAt: '2026-01-20T08:15:00.000Z'
  },
  {
    id: 'rec-salmon-glaseado',
    title: 'Salmón Glaseado con Miel y Limón',
    description: 'Filetes de salmón sellados a la perfección con glaseado cítrico de miel, ajo y hierbas frescas.',
    categoryId: 'cat-almuerzos',
    categoryName: 'Almuerzos',
    difficulty: 'Fácil',
    prepTimeMinutes: 25,
    servings: 2,
    imageUrl: 'assets/images/recipe-salmon.svg',
    ingredients: [
      { name: 'Filetes de salmón', amount: '2', unit: 'unidades' },
      { name: 'Miel de abejas', amount: '2', unit: 'cdas' },
      { name: 'Jugo de limón', amount: '3', unit: 'cdas' },
      { name: 'Ajo picado', amount: '2', unit: 'dientes' },
      { name: 'Aceite de oliva', amount: '1', unit: 'cda' },
      { name: 'Sal y pimienta', amount: '1', unit: 'pizca' }
    ],
    steps: [
      'Salpimenta los filetes de salmón y sécalos bien con papel de cocina.',
      'Mezcla la miel, el jugo de limón y el ajo picado en un tazón pequeño.',
      'Sella el salmón en sartén con aceite de oliva 3 minutos por el lado de la piel.',
      'Voltea, vierte el glaseado y cocina 3 minutos más bañando con la salsa reducida.'
    ],
    authorId: 'seed-admin',
    authorName: 'Chef Camille',
    isFeatured: false,
    isPopular: false,
    isSeed: true,
    createdAt: '2026-01-22T13:10:00.000Z',
    updatedAt: '2026-01-22T13:10:00.000Z'
  },
  {
    id: 'rec-torta-vainilla-rosas',
    title: 'Torta Esponjosa de Vainilla y Agua de Rosas',
    description: 'Bizcocho tierno de tres capas con crema suave de mascarpone y aroma delicado de rosas.',
    categoryId: 'cat-tortas',
    categoryName: 'Tortas y pasteles',
    difficulty: 'Media',
    prepTimeMinutes: 75,
    servings: 10,
    imageUrl: 'assets/images/recipe-cake.svg',
    ingredients: [
      { name: 'Harina de trigo', amount: '300', unit: 'g' },
      { name: 'Azúcar blanca', amount: '240', unit: 'g' },
      { name: 'Mantequilla sin sal', amount: '180', unit: 'g' },
      { name: 'Huevos', amount: '4', unit: 'unidades' },
      { name: 'Queso mascarpone', amount: '250', unit: 'g' },
      { name: 'Crema para batir', amount: '250', unit: 'ml' },
      { name: 'Agua de rosas culinaria', amount: '1', unit: 'cdta' }
    ],
    steps: [
      'Bate la mantequilla con el azúcar hasta que esté pálida y esponjosa.',
      'Añade los huevos uno a uno y luego alterna la harina con leche y vainilla.',
      'Hornea en dos moldes de 18 cm a 175 °C durante 30 minutos y deja enfriar por completo.',
      'Monta el mascarpone con la crema fría, azúcar pulverizada y el agua de rosas.',
      'Rellena y cubre el pastel con espátula lisa.'
    ],
    authorId: 'seed-admin',
    authorName: 'Atelier Petite Délice',
    isFeatured: true,
    isPopular: true,
    isSeed: true,
    createdAt: '2026-01-25T16:00:00.000Z',
    updatedAt: '2026-01-25T16:00:00.000Z'
  },
  {
    id: 'rec-matcha-latte-frio',
    title: 'Matcha Latte Cremoso con Leche de Avena',
    description: 'Bebida aterciopelada de té verde matcha ceremonial batido a mano sobre hielo y leche vegetal.',
    categoryId: 'cat-bebidas',
    categoryName: 'Bebidas',
    difficulty: 'Fácil',
    prepTimeMinutes: 10,
    servings: 1,
    imageUrl: 'assets/images/recipe-matcha.svg',
    ingredients: [
      { name: 'Té matcha en polvo', amount: '2', unit: 'g' },
      { name: 'Agua caliente (80 °C)', amount: '60', unit: 'ml' },
      { name: 'Leche de avena', amount: '180', unit: 'ml' },
      { name: 'Sirope de vainilla o miel', amount: '1', unit: 'cda' },
      { name: 'Cubos de hielo', amount: '5', unit: 'unidades' }
    ],
    steps: [
      'Tamiza el polvo de matcha en un tazón pequeño para evitar grumos.',
      'Añade el agua caliente y bate enérgicamente en zigzag hasta formar espuma fina.',
      'Coloca hielo y el sirope en un vaso alto, vierte la leche de avena y corona con el matcha.'
    ],
    authorId: 'seed-admin',
    authorName: 'Atelier Petite Délice',
    isFeatured: false,
    isPopular: false,
    isSeed: true,
    createdAt: '2026-01-27T10:30:00.000Z',
    updatedAt: '2026-01-27T10:30:00.000Z'
  },
  {
    id: 'rec-mousse-lavanda',
    title: 'Mousse Ligero de Chocolate Blanco y Lavanda',
    description: 'Postre aireado en vasitos individuales con notas florales suaves y virutas de chocolate blanco.',
    categoryId: 'cat-postres',
    categoryName: 'Postres',
    difficulty: 'Media',
    prepTimeMinutes: 35,
    servings: 4,
    imageUrl: 'assets/images/recipe-mousse.svg',
    ingredients: [
      { name: 'Chocolate blanco', amount: '200', unit: 'g' },
      { name: 'Crema para batir', amount: '300', unit: 'ml' },
      { name: 'Leche entera', amount: '80', unit: 'ml' },
      { name: 'Lavanda culinaria', amount: '1', unit: 'cdta' }
    ],
    steps: [
      'Infusiona la leche caliente con la lavanda durante 10 minutos y cuela.',
      'Vierte la leche tibia sobre el chocolate blanco troceado y mezcla hasta fundir.',
      'Semimonta la crema fría e incorpórala en tres tandas con movimientos suaves.',
      'Reparte en vasitos y refrigera al menos 3 horas antes de servir.'
    ],
    authorId: 'seed-admin',
    authorName: 'Atelier Petite Délice',
    isFeatured: false,
    isPopular: true,
    isSeed: true,
    createdAt: '2026-01-28T17:00:00.000Z',
    updatedAt: '2026-01-28T17:00:00.000Z'
  },
  {
    id: 'rec-bowl-mediterraneo',
    title: 'Bowl Mediterráneo de Quinoa y Garbanzos Asados',
    description: 'Plato saludable y colorido con quinoa esponjosa, garbanzos especiados, aguacate y aderezo tahini.',
    categoryId: 'cat-saludable',
    categoryName: 'Comida saludable',
    difficulty: 'Fácil',
    prepTimeMinutes: 30,
    servings: 2,
    imageUrl: 'assets/images/recipe-salad.svg',
    ingredients: [
      { name: 'Quinoa cocida', amount: '200', unit: 'g' },
      { name: 'Garbanzos cocidos', amount: '200', unit: 'g' },
      { name: 'Aguacate', amount: '1', unit: 'unidad' },
      { name: 'Tomates cherry', amount: '150', unit: 'g' },
      { name: 'Tahini', amount: '2', unit: 'cdas' },
      { name: 'Jugo de limón', amount: '2', unit: 'cdas' }
    ],
    steps: [
      'Hornea los garbanzos con aceite de oliva, pimentón y sal a 200 °C durante 18 minutos.',
      'Prepara el aderezo mezclando tahini, jugo de limón, agua tibia y sal hasta emulsionar.',
      'Sirve en bowls la quinoa base, los garbanzos crujientes, tomates cherry y láminas de aguacate.'
    ],
    authorId: 'seed-admin',
    authorName: 'Chef Camille',
    isFeatured: false,
    isPopular: false,
    isSeed: true,
    createdAt: '2026-01-29T12:45:00.000Z',
    updatedAt: '2026-01-29T12:45:00.000Z'
  },
  {
    id: 'rec-pasta-ricotta-limon',
    title: 'Pasta Tagliatelle con Ricotta, Limón y Albahaca',
    description: 'Cena rápida y elegante con salsa cremosa de queso ricotta, ralladura de limón y albahaca fresca.',
    categoryId: 'cat-cenas',
    categoryName: 'Cenas',
    difficulty: 'Fácil',
    prepTimeMinutes: 20,
    servings: 2,
    imageUrl: 'assets/images/recipe-pasta.svg',
    ingredients: [
      { name: 'Pasta tagliatelle', amount: '220', unit: 'g' },
      { name: 'Queso ricotta', amount: '180', unit: 'g' },
      { name: 'Limón amarillo', amount: '1', unit: 'unidad' },
      { name: 'Queso parmesano rallado', amount: '40', unit: 'g' },
      { name: 'Albahaca fresca', amount: '10', unit: 'hojas' },
      { name: 'Aceite de oliva', amount: '2', unit: 'cdas' }
    ],
    steps: [
      'Cuece la pasta en agua con sal hasta que esté al dente y reserva medio vaso del agua de cocción.',
      'En un bol mezcla la ricotta, el parmesano, la ralladura y jugo de medio limón y aceite de oliva.',
      'Integra la pasta caliente junto con un poco de agua de cocción para lograr una salsa sedosa.',
      'Decora con hojas de albahaca fresca y pimienta recién molida.'
    ],
    authorId: 'seed-admin',
    authorName: 'Chef Camille',
    isFeatured: false,
    isPopular: false,
    isSeed: true,
    createdAt: '2026-01-30T19:20:00.000Z',
    updatedAt: '2026-01-30T19:20:00.000Z'
  },
  {
    id: 'rec-pan-masa-madre',
    title: 'Hogaza Rústica de Masa Madre',
    description: 'Pan artesanal de corteza crujiente y miga alveolada con fermentación lenta en frío.',
    categoryId: 'cat-panaderia',
    categoryName: 'Panadería',
    difficulty: 'Difícil',
    prepTimeMinutes: 90,
    servings: 12,
    imageUrl: 'assets/images/recipe-bread.svg',
    ingredients: [
      { name: 'Harina panificable', amount: '500', unit: 'g' },
      { name: 'Agua filtrada', amount: '350', unit: 'ml' },
      { name: 'Masa madre activa', amount: '100', unit: 'g' },
      { name: 'Sal marina', amount: '10', unit: 'g' }
    ],
    steps: [
      'Mezcla la harina con el agua y reposa 40 minutos (autólisis).',
      'Incorpora la masa madre y la sal; realiza 4 series de pliegues cada 30 minutos.',
      'Forma el batard y fermenta en frío toda la noche en banetón.',
      'Greña la superficie y hornea en olla de hierro tapada 20 min a 240 °C y 22 min destapada a 215 °C.'
    ],
    authorId: 'seed-admin',
    authorName: 'Atelier Petite Délice',
    isFeatured: false,
    isPopular: false,
    isSeed: true,
    createdAt: '2026-02-01T07:30:00.000Z',
    updatedAt: '2026-02-01T07:30:00.000Z'
  }
];
