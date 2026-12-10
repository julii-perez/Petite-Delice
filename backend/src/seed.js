const bcrypt = require('bcryptjs');
const { queryOne, runStmt, saveDb } = require('./db');

const SEED_CATEGORIES = [
  { id: 'cat-reposteria', name: 'Repostería', description: 'Tartaletas, éclairs, macarons y delicias de pastelería francesa.', icon: '🥐', accentColor: '#F8DDE4', isSystem: 1 },
  { id: 'cat-postres', name: 'Postres', description: 'Tiramisú, panna cotta, crème brûlée y dulces refinados.', icon: '🍮', accentColor: '#E8E1F5', isSystem: 1 },
  { id: 'cat-tortas', name: 'Tortas y pasteles', description: 'Bizcochos esponjosos, cheesecakes y tortas artesanales.', icon: '🎂', accentColor: '#FBECEF', isSystem: 1 },
  { id: 'cat-galletas', name: 'Galletas', description: 'Crujientes, suaves, de mantequilla, matcha y chocolate.', icon: '🍪', accentColor: '#F3EAE3', isSystem: 1 },
  { id: 'cat-desayunos', name: 'Desayunos', description: 'Tostadas francesas, bowls, huevos y mañanas especiales.', icon: '🥞', accentColor: '#FDF4E3', isSystem: 1 },
  { id: 'cat-almuerzos', name: 'Almuerzos', description: 'Platos principales equilibrados, risottos y carnes al sartén.', icon: '🍽️', accentColor: '#EBF5EE', isSystem: 1 },
  { id: 'cat-cenas', name: 'Cenas', description: 'Pastas artesanales, raviolis, sopas tibias y platos ligeros.', icon: '🍝', accentColor: '#EFEBF8', isSystem: 1 },
  { id: 'cat-bebidas', name: 'Bebidas', description: 'Matcha lattes, limonadas florales y cafés fríos de autor.', icon: '🍵', accentColor: '#EBF5EE', isSystem: 1 },
  { id: 'cat-panaderia', name: 'Panadería', description: 'Brioches, focaccias, rollos de canela y baguettes doradas.', icon: '🥖', accentColor: '#F3EAE3', isSystem: 1 },
  { id: 'cat-saludable', name: 'Comida saludable', description: 'Bowls mediterráneos, poke de salmón y ensaladas frescas.', icon: '🥗', accentColor: '#EBF5EE', isSystem: 1 }
];

function buildSeedRecipes() {
  const specs = [
    // 1. REPOSTERÍA (4 únicas)
    ['rec-rep-1', 'Tartaleta Hojaldrada de Frutos Rojos', 'Base crujiente de hojaldre caramelizado con crema diplomática de vainilla, moras, frambuesas y durazno.', 'cat-reposteria', 'Repostería', 'Media', 50, 6,
      'https://img-cdn.publive.online/fit-in/1200x675/filters:format(webp)/sanjeev-kapoor/media/media_files/bTP5BFa6wydTVUQKCnBF.JPG', true, true,
      [['Masa hojaldrada','300','g'],['Crema pastelera','250','ml'],['Frambuesas y moras','200','g'],['Durazno en gajos','1','unidad'],['Azúcar pulverizada','2','cdas']],
      ['Corta círculos de hojaldre, pincela con mantequilla y hornea a 190 °C por 16 minutos.','Rellena el centro con crema diplomática fría.','Decora con frambuesas, moras y gajos de durazno fresco.']],
    ['rec-rep-2', 'Tartaletas de Limón y Merengue Tostado', 'Masa sablée dorada rellena de curd cítrico de limón amarillo y copos de merengue suizo flameado.', 'cat-reposteria', 'Repostería', 'Media', 65, 8,
      'https://images.squarespace-cdn.com/content/v1/549367d9e4b0b0a3e2543543/1517248250335-KWP71GTTTEKT72IIPNIS/Lemon+Tarts+%281+of+1%29.jpg', true, false,
      [['Harina de trigo','240','g'],['Mantequilla fría','120','g'],['Jugo de limón amarillo','150','ml'],['Huevos','3','unidades'],['Azúcar','180','g']],
      ['Hornea las bases de masa sablée en moldes individuales durante 15 minutos.','Cocina el curd de limón con yemas, azúcar y mantequilla hasta espesar.','Cubre con merengue suizo y dora suavemente con soplete.']],
    ['rec-rep-3', 'Éclairs Clásicos de Chocolate y Crema', 'Pasta choux ligera rellena de crema pastelera de vainilla y cubierta con glaseado brillante de cacao.', 'cat-reposteria', 'Repostería', 'Difícil', 80, 10,
      'https://sallysbakingaddiction.com/wp-content/uploads/2018/09/eclairs-pastry-cream.jpg', false, true,
      [['Agua','125','ml'],['Mantequilla','60','g'],['Harina de trigo','80','g'],['Huevos','3','unidades'],['Chocolate semiamargo','150','g']],
      ['Hierve agua con mantequilla, añade harina de golpe y seca la masa al fuego.','Integra los huevos uno a uno, manga bastones y hornea a 200 °C por 25 minutos.','Rellena con crema pastelera y baña la parte superior en ganache de chocolate.']],
    ['rec-rep-4', 'Macarons Franceses de Frutos y Vainilla', 'Delicadas conchas de almendra y merengue con relleno cremoso de ganache pastel.', 'cat-reposteria', 'Repostería', 'Difícil', 90, 18,
      'https://upload.wikimedia.org/wikipedia/commons/1/17/Macarons_at_Croissant_D%27Or_Patisserie%2C_French_Quarter%2C_New_Orleans.jpg', false, false,
      [['Harina de almendra','150','g'],['Azúcar pulverizada','150','g'],['Claras de huevo','110','g'],['Azúcar blanca','135','g'],['Chocolate blanco','150','g']],
      ['Tamiza almendra y azúcar pulverizada dos veces.','Prepara merengue firme e integra los secos con movimientos envolventes.','Deja formar piel 40 minutos, hornea a 145 °C por 14 minutos y rellena.']],

    // 2. POSTRES (4 únicos)
    ['rec-pos-1', 'Panna Cotta de Fresa y Vainilla', 'Postre italiano sedoso en vaso con crema de fresas naturales y coulis brillante superior.', 'cat-postres', 'Postres', 'Fácil', 25, 4,
      'https://www.abakingjourney.com/wp-content/uploads/2021/02/Strawberry-Panna-Cotta-Feature.jpg', true, true,
      [['Crema para batir','400','ml'],['Leche entera','150','ml'],['Fresas frescas','250','g'],['Azúcar','75','g'],['Gelatina sin sabor','7','g']],
      ['Hidrata la gelatina en agua fría durante 5 minutos.','Calienta la crema con leche, azúcar y puré de fresas sin hervir; disuelve la gelatina.','Vierte en vasos, refrigera 4 horas y corona con salsa de fresa y menta.']],
    ['rec-pos-2', 'Crème Brûlée Tradicional de Vainilla', 'Natilla horneada suave con vaina de vainilla natural y capa crocante de azúcar caramelizada.', 'cat-postres', 'Postres', 'Media', 50, 4,
      'https://www.tablefortwoblog.com/wp-content/uploads/2023/08/creme-brulee-recipe-photo-tablefortwoblog-8-scaled.jpg', true, false,
      [['Crema de leche','450','ml'],['Yemas de huevo','5','unidades'],['Azúcar blanca','80','g'],['Vaina de vainilla','1','unidad']],
      ['Infusiona la crema tibia con las semillas de vainilla.','Mezcla suavemente con las yemas y el azúcar sin generar espuma.','Hornea a baño María a 150 °C por 35 minutos, refrigera y carameliza el azúcar encima.']],
    ['rec-pos-3', 'Tiramisú Italiano al Espresso', 'Capas de soletillas humedecidas en café espresso con crema ligera de mascarpone y cacao puro.', 'cat-postres', 'Postres', 'Fácil', 35, 6,
      'https://bromabakery.com/wp-content/uploads/2022/07/Classic-Tiramisu-5-1067x1600.jpg', false, true,
      [['Queso mascarpone','500','g'],['Yemas de huevo','4','unidades'],['Café espresso frío','250','ml'],['Bizcochos de soletilla','24','unidades'],['Cacao amargo','2','cdas']],
      ['Bate las yemas con azúcar hasta blanquear e incorpora el mascarpone.','Sumerge las soletillas en espresso y alterna capas con la crema.','Refrigera 4 horas y espolvorea cacao antes de servir.']],
    ['rec-pos-4', 'Verrine de Crème Brûlée y Frutos del Bosque', 'Versión fresca en copa con crema suave, salsa de fresas y galleta molida.', 'cat-postres', 'Postres', 'Fácil', 30, 4,
      'https://upload.wikimedia.org/wikipedia/commons/a/a2/Creme_Brulee_Cheesecake.jpg', false, false,
      [['Queso crema','250','g'],['Crema batida','200','ml'],['Fresas y moras','150','g'],['Galletas de vainilla','120','g']],
      ['Tritura las galletas como base en copas o moldes.','Bate el queso crema con crema batida y vainilla.','Cubre con frutos rojos frescos y refrigera 2 horas.']],

    // 3. TORTAS Y PASTELES (4 únicas)
    ['rec-tor-1', 'Pastel Rosado de Fresas Naturales', 'Bizcocho esponjoso con puré de fresa natural y cobertura suave de buttercream rosado pastel.', 'cat-tortas', 'Tortas y pasteles', 'Media', 70, 10,
      'https://preppykitchen.com/wp-content/uploads/2022/05/Strawberry-Cake-Feature.jpg', true, true,
      [['Harina de trigo','320','g'],['Puré de fresas reducido','180','ml'],['Mantequilla sin sal','200','g'],['Claras de huevo','4','unidades'],['Azúcar pulverizada','350','g']],
      ['Reduce el puré de fresas a fuego lento hasta concentrar su sabor.','Bate mantequilla con azúcar, alterna harina y puré de fresa, y hornea a 175 °C por 28 minutos.','Cubre con frosting de fresa y decora con fresas enteras.']],
    ['rec-tor-2', 'Torta Cheesecake de Tiramisú', 'Pastel cremoso de queso y mascarpone con centro de bizcocho al café y cacao espolvoreado.', 'cat-tortas', 'Tortas y pasteles', 'Media', 75, 10,
      'https://juliemarieeats.com/wp-content/uploads/2023/11/Tiramisu-Cheesecake-2.0.jpg', true, true,
      [['Queso crema','600','g'],['Mascarpone','250','g'],['Azúcar','180','g'],['Café espresso','60','ml'],['Huevos','3','unidades']],
      ['Prepara base de galleta de chocolate en molde desmontable.','Bate los quesos con azúcar, café y huevos; hornea 50 minutos a 160 °C.','Refrigera toda la noche y espolvorea cacao amargo.']],
    ['rec-tor-3', 'Tarta Vasca de Queso Quemado', 'Cheesecake caramelizado por fuera con corazón sumamente cremoso y aterciopelado.', 'cat-tortas', 'Tortas y pasteles', 'Fácil', 55, 8,
      'https://butternutbakeryblog.com/wp-content/uploads/2019/02/basque-cheesecake.jpg', false, true,
      [['Queso crema','700','g'],['Crema para batir','350','ml'],['Huevos','4','unidades'],['Azúcar','220','g'],['Harina de trigo','30','g']],
      ['Bate el queso crema con el azúcar hasta obtener una mezcla lisa.','Agrega los huevos uno a uno, la crema y la harina tamizada.','Hornea a 220 °C durante 32 minutos sobre papel pergamino hasta dorar intensamente.']],
    ['rec-tor-4', 'Cheesecake Intenso de Chocolate Oscuro', 'Pastel frío de chocolate 70% sobre base crujiente de galleta de cacao.', 'cat-tortas', 'Tortas y pasteles', 'Media', 60, 8,
      'https://upload.wikimedia.org/wikipedia/commons/1/15/Chocolate_Cheesecake.jpg', false, false,
      [['Chocolate oscuro 70%','220','g'],['Queso crema','500','g'],['Crema ácida','150','g'],['Galletas de cacao','180','g'],['Mantequilla','80','g']],
      ['Prensa las galletas con mantequilla en el fondo del molde.','Funde el chocolate e intégralo al queso crema batido.','Hornea a baño María 45 minutos y refrigera antes de desmoldar.']],

    // 4. GALLETAS (4 únicas)
    ['rec-gal-1', 'Galletas de Mantequilla Tostada y Chocolate', 'Galletas estilo panadería con centro fundente de chocolate oscuro y escamas de sal marina.', 'cat-galletas', 'Galletas', 'Fácil', 28, 12,
      'https://butternutbakeryblog.com/wp-content/uploads/2024/04/brown-butter-chocolate-chip-cookie.jpg', true, true,
      [['Mantequilla dorada','170','g'],['Azúcar morena','160','g'],['Harina de trigo','260','g'],['Chocolate oscuro picado','200','g'],['Sal en escamas','1','pizca']],
      ['Dora la mantequilla en sartén hasta que huela a avellana y deja entibiar.','Mezcla con azúcares, huevo, harina y trozos de chocolate.','Refrigera 30 minutos y hornea a 180 °C por 11 minutos.']],
    ['rec-gal-2', 'Galletas Florales de Mantequilla y Mermelada', 'Galletas tipo shortbread que se deshacen en la boca, rellenas de mermelada de albaricoque.', 'cat-galletas', 'Galletas', 'Fácil', 35, 18,
      'https://www.eatwell101.com/wp-content/uploads/2017/12/Butter-Shortbread-Cookies.jpg', false, true,
      [['Mantequilla pomada','200','g'],['Azúcar pulverizada','100','g'],['Harina de trigo','300','g'],['Mermelada de albaricoque','120','g'],['Vainilla','1','cdta']],
      ['Cremar mantequilla con azúcar pulverizada y vainilla.','Incorporar la harina, estirar a 5 mm y cortar flores perforando la mitad superior.','Hornear 12 minutos a 175 °C y rellenar con mermelada tibia.']],
    ['rec-gal-3', 'Galletas de Té Matcha y Chocolate Blanco', 'Galletas suaves de té verde japonés con trozos cremosos de chocolate blanco.', 'cat-galletas', 'Galletas', 'Fácil', 30, 14,
      'https://teakandthyme.com/wp-content/uploads/2023/09/matcha-white-chocolate-cookies-DSC_5105-1600.jpg', true, false,
      [['Harina de trigo','240','g'],['Matcha culinario','12','g'],['Mantequilla','140','g'],['Chocolate blanco en trozos','160','g'],['Huevo','1','unidad']],
      ['Tamiza la harina junto con el matcha.','Bate mantequilla, azúcar y huevo; integra los secos y el chocolate blanco.','Hornea 11 minutos a 180 °C dejando el centro tierno.']],
    ['rec-gal-4', 'Galletas Clásicas Crujientes de Chispas', 'Receta tradicional dorada y crujiente perfecta para la merienda.', 'cat-galletas', 'Galletas', 'Fácil', 25, 16,
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Chocolate_chip_cookies.jpg/960px-Chocolate_chip_cookies.jpg', false, false,
      [['Harina','280','g'],['Mantequilla','150','g'],['Azúcar morena','150','g'],['Chispas de chocolate','180','g'],['Huevo','1','unidad']],
      ['Mezcla mantequilla, azúcar y huevo hasta obtener crema uniforme.','Agrega harina y chispas; hornea a 180 °C durante 12 minutos.']],

    // 5. DESAYUNOS (4 únicos)
    ['rec-des-1', 'Tostadas Francesas de Brioche y Moras', 'Pan brioche grueso dorado en mantequilla con canela, azúcar pulverizada, fresas y moras.', 'cat-desayunos', 'Desayunos', 'Fácil', 18, 2,
      'https://lilluna.com/wp-content/uploads/2020/01/brioche-french-toast-resize-6.jpg', true, true,
      [['Pan brioche grueso','4','rebanadas'],['Huevos','2','unidades'],['Leche','120','ml'],['Fresas y moras','150','g'],['Canela','1','cdta']],
      ['Bate huevos, leche, canela y vainilla en un plato hondo.','Sumerge el brioche y dora en sartén con mantequilla 3 minutos por lado.','Sirve con frutos rojos y lluvia de azúcar pulverizada.']],
    ['rec-des-2', 'Bowl de Açaí, Vainilla y Frutos Rojos', 'Desayuno frío vibrante con base cremosa de açaí, banano, granola crocante y semillas.', 'cat-desayunos', 'Desayunos', 'Fácil', 10, 1,
      'https://nourishingamy.com/wp-content/uploads/2020/05/vanilla-berry-acai-bowl-2.jpg', false, true,
      [['Pulpa de açaí congelada','200','g'],['Banano congelado','1','unidad'],['Granola artesanal','45','g'],['Fresas y granada','80','g']],
      ['Licúa el açaí con medio banano y un chorrito de leche vegetal hasta quedar espeso.','Sirve en bowl y decora con rodajas de banano, fresas y granola.']],
    ['rec-des-3', 'Shakshuka de Tomate y Huevos Pochados', 'Sartén caliente de salsa especiada de tomates asados, pimentón y huevos tiernos con perejil.', 'cat-desayunos', 'Desayunos', 'Media', 25, 3,
      'https://downshiftology.com/wp-content/uploads/2023/12/Shakshuka-main-1.jpg', true, false,
      [['Tomates triturados','500','g'],['Pimentón rojo','1','unidad'],['Huevos','5','unidades'],['Comino y pimentón dulce','1','cdta'],['Perejil fresco','2','cdas']],
      ['Sofríe cebolla y pimentón; añade tomates y especias cocinando 10 minutos.','Abre huecos en la salsa, casca los huevos y tapa 6 minutos hasta cuajar las claras.']],
    ['rec-des-4', 'Tostada de Aguacate y Huevo Pochado', 'Pan tostado rústico con aguacate machacado, huevo pochado de yema líquida y tomates cherry.', 'cat-desayunos', 'Desayunos', 'Fácil', 15, 2,
      'https://pinchofyum.com/uploads/2014/07/poached-egg-toast-5.jpg', false, false,
      [['Pan artesanal','2','rebanadas'],['Aguacate maduro','1','unidad'],['Huevos frescos','2','unidades'],['Tomates cherry','100','g']],
      ['Pocha los huevos en agua caliente con un chorrito de vinagre por 3 minutos.','Unta el aguacate sobre pan tostado y coloca el huevo pochado encima.']],

    // 6. ALMUERZOS (4 únicos)
    ['rec-alm-1', 'Risotto Cremoso de Setas y Espinaca', 'Arroz arborio cocinado lentamente con hongos dorados al tomillo, espinaca baby y parmesano.', 'cat-almuerzos', 'Almuerzos', 'Media', 40, 4,
      'https://foxeslovelemons.com/wp-content/uploads/2024/11/Creamy-Mushroom-Risotto-Foxes-Love-Lemons.jpg', true, true,
      [['Arroz arborio','320','g'],['Setas y champiñones','350','g'],['Caldo de verduras caliente','1','L'],['Espinaca fresca','80','g'],['Queso parmesano','75','g']],
      ['Dora las setas laminadas con ajo y reserva.','Nacara el arroz y agrega caldo caliente cucharón a cucharón durante 18 minutos.','Integra las setas, la espinaca y el parmesano fuera del fuego.']],
    ['rec-alm-2', 'Salmón Glaseado con Miel y Vegetales Asados', 'Filete de salmón dorado con semillas de sésamo, limón y vegetales salteados al punto.', 'cat-almuerzos', 'Almuerzos', 'Fácil', 28, 2,
      'https://www.healthyfood.com/wp-content/uploads/2021/02/HoneyGlazedSalmon.jpg', true, false,
      [['Filetes de salmón','2','unidades'],['Miel de abejas','2','cdas'],['Calabacín y pimentón','250','g'],['Semillas de sésamo','1','cda'],['Limón','1','unidad']],
      ['Pincela el salmón con miel, limón y sésamo.','Hornea junto con los vegetales a 200 °C durante 16 minutos.']],
    ['rec-alm-3', 'Salmón a la Toscana en Salsa Cremosa', 'Lomos de salmón sellados en sartén con salsa cremosa de espinacas, ajo y tomates secos.', 'cat-almuerzos', 'Almuerzos', 'Media', 30, 4,
      'https://therealfooddietitians.com/wp-content/uploads/2022/02/Skillet-Tuscan-Salmon-4-768x1152.jpg', false, true,
      [['Filetes de salmón','4','unidades'],['Crema para cocinar','250','ml'],['Espinaca baby','100','g'],['Tomates secos','60','g'],['Albahaca fresca','6','hojas']],
      ['Sella el salmón 4 minutos por lado y retira brevemente.','En la misma sartén cocina ajo, tomates secos, crema y espinacas; regresa el salmón 3 minutos.']],
    ['rec-alm-4', 'Filete al Ajo con Espárragos y Papas Doradas', 'Corte sellado en mantequilla de ajo y romero acompañado de papas rústicas y espárragos.', 'cat-almuerzos', 'Almuerzos', 'Media', 35, 2,
      'https://hostthetoast.com/wp-content/uploads/2019/02/Garlic-Butter-Ribeye-Steak-and-Potatoes-6.jpg', false, false,
      [['Filete de res','450','g'],['Papas cambray','300','g'],['Espárragos verdes','200','g'],['Mantequilla y ajo','40','g'],['Romero fresco','2','ramitas']],
      ['Dora las papas partidas a la mitad en sartén de hierro hasta que estén tiernas.','Sella el filete bañándolo con mantequilla de ajo y romero; saltea los espárragos 4 minutos.']],

    // 7. CENAS (4 únicas)
    ['rec-cen-1', 'Pasta Cremosa de Limón y Albahaca', 'Linguine suave en emulsión sedosa de crema, mantequilla, queso parmesano y limón fresco.', 'cat-cenas', 'Cenas', 'Fácil', 20, 3,
      'https://theviewfromgreatisland.com/wp-content/uploads/2021/08/lemonbasilpasta-9.jpg', true, true,
      [['Pasta linguine','250','g'],['Limón amarillo','1','unidad'],['Queso parmesano','70','g'],['Crema de leche','120','ml'],['Albahaca fresca','12','hojas']],
      ['Cuece la pasta al dente y reserva media taza de agua de cocción.','Mezcla en sartén suave la crema, ralladura y jugo de limón y parmesano.','Integra la pasta con hojas frescas de albahaca.']],
    ['rec-cen-2', 'Pollo Caprese con Pasta al Pesto', 'Pechuga gratinada con mozzarella, tomates cherry asados y espaguetis al pesto verde.', 'cat-cenas', 'Cenas', 'Media', 32, 4,
      'https://assets.purewow.com/wp-content/uploads/2022/05/baked-caprese-chicken-skillet-recipe.jpg', false, true,
      [['Pechugas de pollo','2','unidades'],['Mozzarella fresca','150','g'],['Tomates cherry','200','g'],['Espaguetis','250','g'],['Pesto de albahaca','3','cdas']],
      ['Sella el pollo, cubre con mozzarella y tomates cherry y hornea 15 minutos.','Mezcla la pasta cocida con el pesto y sirve junto al pollo caprese.']],
    ['rec-cen-3', 'Crema de Tomate Asado y Albahaca', 'Sopa aterciopelada de tomates horneados al ajo servida con pan crujiente gratinado.', 'cat-cenas', 'Cenas', 'Fácil', 35, 4,
      'https://somuchfoodblog.com/wp-content/uploads/2021/09/roasted-tomato-soup-22-494x740.jpg', false, false,
      [['Tomates maduros','800','g'],['Ajo','4','dientes'],['Caldo de verduras','500','ml'],['Crema de leche','80','ml'],['Albahaca fresca','10','hojas']],
      ['Asa los tomates con ajo y aceite de oliva a 200 °C por 25 minutos.','Licúa con el caldo caliente, ajusta de sal y decora con crema y albahaca.']],
    ['rec-cen-4', 'Raviolis de Calabaza en Mantequilla de Salvia', 'Pasta rellena artesanal bañada en mantequilla avellanada con salvia fresca y nueces.', 'cat-cenas', 'Cenas', 'Media', 25, 2,
      'https://food.fnr.sndimg.com/content/dam/images/food/fullset/2014/4/28/0/HG1D17_Roasted-Butternut-Squash-Ravioli-with-Sage-Hazelnut-and-Brown-Butter_Sauce_s4x3.jpg.rend.hgtvcom.1280.1280.suffix/1402857900385.webp', false, false,
      [['Raviolis de calabaza','300','g'],['Mantequilla','50','g'],['Hojas de salvia fresca','8','unidades'],['Avellanas tostadas','30','g'],['Queso parmesano','40','g']],
      ['Cuece los raviolis en agua hirviendo 4 minutos hasta que floten.','Dora la mantequilla con la salvia y avellanas picadas; baña los raviolis al servir.']],

    // 8. BEBIDAS (4 únicas)
    ['rec-beb-1', 'Matcha Latte Helado con Arándanos', 'Capas refrescantes de compota de arándanos, leche fría y té matcha ceremonial batido.', 'cat-bebidas', 'Bebidas', 'Fácil', 8, 1,
      'https://www.calgiant.com/wp-content/uploads/2024/06/Iced-Blueberry-Matcha-Latte-1-768x1152.jpg', true, true,
      [['Arándanos frescos','60','g'],['Té matcha ceremonial','2','g'],['Leche de avena','180','ml'],['Miel o sirope','1','cda'],['Hielo','6','cubos']],
      ['Machaca los arándanos con miel en el fondo del vaso y añade hielo y leche.','Bate el matcha con agua a 80 °C y viértelo suavemente encima.']],
    ['rec-beb-2', 'Latte Helado de Caramelo y Espuma Fría', 'Café espresso sobre hielo con leche cremosa, hilos de caramelo y espuma dulce.', 'cat-bebidas', 'Bebidas', 'Fácil', 6, 1,
      'https://images.pexels.com/photos/15086187/pexels-photo-15086187.jpeg?cs=srgb&dl=pexels-bokehmo-15086187.jpg&fm=jpg', false, true,
      [['Café espresso doble','60','ml'],['Leche fría','180','ml'],['Salsa de caramelo','2','cdas'],['Crema fría para espuma','40','ml']],
      ['Decora el vaso con caramelo, agrega hielo y leche fría.','Añade el espresso y corona con espuma fría batida.']],
    ['rec-beb-3', 'Limonada Floral de Lavanda', 'Bebida cítrica artesanal con sirope casero de lavanda culinaria y rodajas de limón.', 'cat-bebidas', 'Bebidas', 'Fácil', 12, 2,
      'https://www.moodymixologist.com/wp-content/uploads/2025/03/lav-lemonade-1.jpg', true, false,
      [['Limones frescos','3','unidades'],['Lavanda culinaria seca','1','cda'],['Azúcar o miel','3','cdas'],['Agua fría o con gas','400','ml']],
      ['Prepara un sirope rápido hirviendo agua, azúcar y lavanda 5 minutos; cuela y enfría.','Mezcla con jugo de limón, agua fría y hielo.']],
    ['rec-beb-4', 'Strawberry Iced Coffee Latte', 'Combinación pastel de puré de fresas naturales, leche fría y café espresso suave.', 'cat-bebidas', 'Bebidas', 'Fácil', 8, 1,
      'https://plantbasedjess.com/wp-content/uploads/2023/08/IMG_7606-1024x683.jpg', false, false,
      [['Fresas frescas','80','g'],['Leche vegetal o entera','180','ml'],['Espresso frío','50','ml'],['Hielo','5','cubos']],
      ['Tritura las fresas con un toque de azúcar y colócalas en la base del vaso.','Añade hielo, leche y termina con el espresso por encima.']],

    // 9. PANADERÍA (4 únicas)
    ['rec-pan-1', 'Rollos de Canela con Glaseado de Queso Crema', 'Bollos tiernos y esponjosos rellenos de azúcar morena y canela con glaseado cremoso tibio.', 'cat-panaderia', 'Panadería', 'Media', 95, 9,
      'https://www.hummingbirdhigh.com/wp-content/uploads/2023/12/01b_cream-cheese-frosting-for-cinnamon-rolls_IMG_0135.jpg', true, true,
      [['Harina panificable','480','g'],['Leche tibia','240','ml'],['Mantequilla','80','g'],['Canela en polvo','2','cdas'],['Queso crema','120','g']],
      ['Amasa harina, leche, levadura, huevo y mantequilla; deja levar 1 hora.','Estira, unta mantequilla con azúcar morena y canela, enrolla y corta en 9 piezas.','Hornea a 180 °C por 24 minutos y cubre tibios con frosting de queso crema.']],
    ['rec-pan-2', 'Pan Brioche Francés Trenzado', 'Hogaza dorada de miga sumamente suave, aromática y enriquecida con mantequilla y huevos.', 'cat-panaderia', 'Panadería', 'Difícil', 130, 10,
      'https://www.between2kitchens.com/wp-content/uploads/2022/04/Brioche-Hero-25-of-1.jpg', true, false,
      [['Harina de fuerza','500','g'],['Huevos','4','unidades'],['Mantequilla fría en cubos','180','g'],['Azúcar','60','g'],['Levadura seca','7','g']],
      ['Amasa harina, huevos, azúcar y levadura hasta desarrollar gluten.','Incorpora la mantequilla poco a poco y refrigera la masa toda la noche.','Forma bolas en molde de pan, fermenta y hornea 30 minutos a 180 °C.']],
    ['rec-pan-3', 'Focaccia de Romero, Ajo y Oliva', 'Pan italiano aireado con corteza crujiente en aceite de oliva virgen extra y hierbas.', 'cat-panaderia', 'Panadería', 'Media', 110, 8,
      'https://www.aheadofthyme.com/wp-content/uploads/2020/04/easy-rosemary-garlic-focaccia-bread-2.jpg', false, true,
      [['Harina de trigo','450','g'],['Agua tibia','340','ml'],['Aceite de oliva virgen extra','60','ml'],['Romero fresco','2','ramitas'],['Sal en escamas','1','cdta']],
      ['Mezcla harina, agua, levadura y sal; realiza pliegues y deja levar en bandeja aceitada.','Hunde los dedos formando hoyuelos, baña con aceite, ajo y romero.','Hornea a 220 °C durante 22 minutos hasta dorar.']],
    ['rec-pan-4', 'Baguettes Francesas Artesanales', 'Barras tradicionales de corteza fina y crocante con miga alveolada.', 'cat-panaderia', 'Panadería', 'Media', 120, 4,
      'https://upload.wikimedia.org/wikipedia/commons/0/05/French_baguette_-_bread_art.jpg', false, false,
      [['Harina panificable','500','g'],['Agua fría','340','ml'],['Levadura seca','4','g'],['Sal marina','10','g']],
      ['Amasa ligeramente y realiza 3 pliegues cada 30 minutos.','Forma 3 barras alargadas, fermenta 45 minutos, greña y hornea con vapor a 240 °C por 22 minutos.']],

    // 10. COMIDA SALUDABLE (4 únicas)
    ['rec-sal-1', 'Buddha Bowl Mediterráneo de Quinoa y Hummus', 'Bowl completo con quinoa, garbanzos, pepino, aceitunas kalamata, queso feta y hummus cremoso.', 'cat-saludable', 'Comida saludable', 'Fácil', 20, 2,
      'https://biancazapatka.com/wp-content/uploads/2021/07/buddha-bowl-mediterran.jpg', true, true,
      [['Quinoa cocida','200','g'],['Garbanzos cocidos','180','g'],['Hummus','4','cdas'],['Pepino y tomates cherry','180','g'],['Queso feta','60','g']],
      ['Dispón la quinoa y espinacas como base del bowl.','Agrega garbanzos, pepino, tomates, aceitunas, feta y una porción generosa de hummus en el centro.']],
    ['rec-sal-2', 'Ensalada de Espinacas, Fresas y Feta', 'Mezcla fresca de hojas verdes, fresas laminadas, nueces pecanas y vinagreta balsámica.', 'cat-saludable', 'Comida saludable', 'Fácil', 12, 2,
      'https://www.wellplated.com/wp-content/uploads/2019/04/Spinach-Strawberry-Salad.jpg', false, true,
      [['Espinaca baby','140','g'],['Fresas frescas laminadas','180','g'],['Queso feta desmoronado','60','g'],['Nueces pecanas','40','g'],['Vinagreta balsámica','3','cdas']],
      ['Coloca la espinaca limpia en una ensaladera amplia.','Añade fresas, nueces y feta; aliña justo antes de servir.']],
    ['rec-sal-3', 'Poke Bowl de Salmón, Mango y Aguacate', 'Bowl nutritivo con cubos de salmón fresco, mango dulce, pepino y aderezo cítrico.', 'cat-saludable', 'Comida saludable', 'Fácil', 18, 2,
      'https://images.getrecipekit.com/20220615224834-salmon-20avocado-20fruit-20bowl.jpg?aspect_ratio=4:3&quality=90', true, false,
      [['Salmón fresco en cubos','220','g'],['Mango maduro','1','unidad'],['Aguacate','1','unidad'],['Pepino','100','g'],['Sésamo negro','1','cdta']],
      ['Corta salmón, mango, pepino y aguacate en cubos uniformes.','Sirve sobre base de arroz o greens y rocía con vinagreta de soya y limón.']],
    ['rec-sal-4', 'Ensalada Mediterránea de Pasta Orzo y Salmón', 'Pasta orzo fría con salmón desmenuzado, albahaca fresca, aceitunas y tomates dulces.', 'cat-saludable', 'Comida saludable', 'Fácil', 22, 3,
      'https://images.getrecipekit.com/20230713151522-salmon-20pasta-20salad-20main-20image.jpg?aspect_ratio=1:1&quality=90', false, false,
      [['Pasta orzo','200','g'],['Salmón cocido','200','g'],['Tomates cherry','150','g'],['Pepino y cebolla morada','120','g'],['Albahaca fresca','10','hojas']],
      ['Cuece el orzo al dente, enfría bajo agua y mezcla con vegetales picados y salmón.','Aliña con aceite de oliva, jugo de limón y albahaca fresca.']],

    // === 10 RECETAS ADICIONALES (5 POR CATEGORÍA = 50 ÚNICAS) ===
    ['rec-rep-5', 'Galette Rústica de Manzana y Helado', 'Masa hojaldrada horneada con láminas finas de manzana caramelizada, canela y bola de helado de vainilla.', 'cat-reposteria', 'Repostería', 'Fácil', 45, 6,
      'https://yogaofcooking.co/wp-content/uploads/2023/10/apple-galette-with-puff-pastry-vanilla-ice-cream-caramel-sauce.yoga-of-cooking.jpg', false, true,
      [['Masa hojaldrada','1','lámina'],['Manzanas rojas','3','unidades'],['Azúcar morena','60','g'],['Canela en polvo','1','cdta'],['Mantequilla','25','g']],
      ['Extiende la masa sobre papel pergamino y acomoda las manzanas laminadas en el centro.','Dobla los bordes hacia adentro, espolvorea azúcar con canela y hornea 30 min a 190 °C.','Sirve tibia con helado de vainilla y caramelo.']],
    ['rec-pos-5', 'Cheesecake Mousse de Mango y Maracuyá', 'Postre tropical ligero en capas de galleta, mousse suave de queso y coco, y gelée de maracuyá.', 'cat-postres', 'Postres', 'Media', 40, 6,
      'https://peninsulalarder.com.au/wp-content/uploads/2024/10/Mango-and-Coconut-Cheesecake-with-Passionfruit-Flavour-Pearls-scaled.jpg.webp', true, false,
      [['Queso crema','300','g'],['Crema de coco','200','ml'],['Pulpa de mango','220','g'],['Maracuyá fresco','2','unidades'],['Galletas de vainilla','150','g']],
      ['Forma una base prensada de galleta molida con mantequilla.','Bate el queso crema con crema de coco y cubre con puré de mango y maracuyá.','Refrigera 4 horas antes de cortar.']],
    ['rec-tor-5', 'Budín Glaseado de Limón y Amapola', 'Bizcocho húmedo aromático de limón amarillo con semillas de amapola y glaseado cremoso cítrico.', 'cat-tortas', 'Tortas y pasteles', 'Fácil', 55, 8,
      'https://www.rainbownourishments.com/wp-content/uploads/2024/05/vegan-lemon-poppy-seed-cake-1.jpg', false, true,
      [['Harina de trigo','280','g'],['Semillas de amapola','2','cdas'],['Ralladura y jugo de limón','2','unidades'],['Yogur natural','180','g'],['Azúcar','200','g']],
      ['Mezcla los ingredientes húmedos con ralladura de limón y luego integra harina y amapola.','Hornea en molde rectangular a 175 °C durante 42 minutos.','Decora frío con crema de limón y ralladura fresca.']],
    ['rec-gal-5', 'Blondies de Frambuesa y Chocolate Blanco', 'Cuadritos suaves y acaramelados de vainilla horneados con frambuesas frescas y trozos de chocolate blanco.', 'cat-galletas', 'Galletas', 'Fácil', 35, 12,
      'https://www.nestle-confectionery.co.uk/sites/default/files/2025-05/3.20%20White%20Chocolate%20%26%20Raspberry%20Blondie_M%20Header.jpg', false, false,
      [['Mantequilla derretida','150','g'],['Azúcar morena','180','g'],['Harina de trigo','210','g'],['Chocolate blanco','150','g'],['Frambuesas','120','g']],
      ['Mezcla mantequilla tibia con azúcar, huevo y vainilla; añade la harina.','Incorpora chocolate blanco y frambuesas en un molde cuadrado.','Hornea 24 minutos a 180 °C y corta en cuadros al enfriar.']],
    ['rec-des-5', 'Pancakes Esponjosos de Ricotta y Arándanos', 'Torre de pancakes tiernos con queso ricotta, ralladura de limón y salsa tibia de arándanos.', 'cat-desayunos', 'Desayunos', 'Fácil', 20, 3,
      'https://www.theoriginaldish.com/wp-content/uploads/2020/04/Lemon-Ricotta-Pancakes-9.jpg', false, true,
      [['Queso ricotta','200','g'],['Harina de trigo','150','g'],['Huevos','2','unidades'],['Leche','120','ml'],['Arándanos frescos','150','g']],
      ['Bate las yemas con ricotta, leche, ralladura de limón y harina; integra claras montadas.','Cocina en sartén suave 2 minutos por lado y sirve con compota de arándanos.']],
    ['rec-alm-5', 'Pollo Dorado al Limón y Hierbas con Papas', 'Piezas de pollo jugosas cocinadas en sartén con papas rústicas, ajo, limón y romero.', 'cat-almuerzos', 'Almuerzos', 'Fácil', 45, 4,
      'https://somethingnutritiousblog.com/wp-content/uploads/2023/12/8E5CB7C7-4ED5-4BEF-9EC2-8446006B9666-scaled.jpg', false, true,
      [['Muslos de pollo','6','unidades'],['Papas en cubos','450','g'],['Limón y ajo','1','unidad'],['Tomillo y romero','3','ramitas'],['Aceite de oliva','3','cdas']],
      ['Dora el pollo salpimentado en sartén amplia por ambos lados.','Agrega papas, ajo, jugo de limón y hierbas; hornea 25 minutos a 200 °C.']],
    ['rec-cen-5', 'Ñoquis Crujientes con Burrata y Tomates Confitados', 'Ñoquis dorados en sartén servidos con queso burrata cremoso, ajos dulces y tomates confitados.', 'cat-cenas', 'Cenas', 'Fácil', 25, 2,
      'https://images.food52.com/TUoaRpCzFyXP0Sj55Y4y1YdEG0w=/5d0e6fe0-09c8-463c-832a-504deb7f5f19--IMG_6197-2.jpg', true, false,
      [['Ñoquis de papa','350','g'],['Queso burrata','1','unidad'],['Tomates cherry','250','g'],['Dientes de ajo','4','unidades'],['Aceite de oliva','3','cdas']],
      ['Confita los tomates cherry y ajos en aceite de oliva durante 15 minutos.','Dora los ñoquis en sartén aparte y sirve juntos con la burrata fresca en el centro.']],
    ['rec-beb-5', 'Té Helado de Flor de Jamaica, Menta y Fresa', 'Infusión refrescante de color rubí con flores de jamaica, rodajas de limón, fresa y menta.', 'cat-bebidas', 'Bebidas', 'Fácil', 10, 4,
      'https://www.mymoderncookery.com/wp-content/uploads/2018/05/Hibiscus-Fruit-Tea-1-of-6.jpg', false, true,
      [['Flores secas de jamaica','30','g'],['Agua','1','L'],['Fresas y limón','150','g'],['Hojas de menta','10','unidades'],['Miel al gusto','2','cdas']],
      ['Hierve la jamaica en agua 6 minutos, cuela y endulza mientras está tibia.','Sirve sobre abundante hielo con fresas, limón y menta fresca.']],
    ['rec-pan-5', 'Babka Trenzado de Chocolate Negro', 'Pan dulce brioche enrollado con capas abundantes de crema de chocolate y brillo de almíbar.', 'cat-panaderia', 'Panadería', 'Difícil', 135, 10,
      'https://dish.co.nz/assets/media/images/chocolate-babka__FillWzg1MCwxMTc0XQ.jpg', false, true,
      [['Harina de fuerza','450','g'],['Mantequilla','140','g'],['Chocolate oscuro','200','g'],['Leche tibia','160','ml'],['Levadura seca','7','g']],
      ['Prepara una masa enriquecida de brioche y refrigera 4 horas.','Estira, unta crema de chocolate, enrolla, corta a lo largo y trenza.','Hornea a 175 °C por 35 minutos y pincela con almíbar al salir del horno.']],
    ['rec-sal-5', 'Ensalada Caprese de Quinoa, Tomate y Mozzarella', 'Plato fresco y proteico con quinoa cocida, rodajas de tomate maduro, mozzarella y albahaca.', 'cat-saludable', 'Comida saludable', 'Fácil', 15, 2,
      'https://images.immediate.co.uk/production/volatile/sites/30/2020/08/caprese-salad-with-dressing-dc2ac95.jpg?quality=90&resize=440,400', false, false,
      [['Quinoa cocida','200','g'],['Tomates maduros','3','unidades'],['Mozzarella fresca','150','g'],['Albahaca fresca','12','hojas'],['Aceite de oliva y balsámico','3','cdas']],
      ['Distribuye la quinoa fría en una fuente amplia.','Alterna rodajas de tomate y mozzarella encima, añade albahaca y aliña.']]
  ];

  return specs.map(([id, title, description, categoryId, categoryName, difficulty, prepTimeMinutes, servings, imageUrl, isFeatured, isPopular, ings, steps], idx) => ({
    id,
    title,
    description,
    categoryId,
    categoryName,
    difficulty,
    prepTimeMinutes,
    servings,
    imageUrl,
    ingredientsJson: JSON.stringify(ings.map(([name, amount, unit]) => ({ name, amount, unit }))),
    stepsJson: JSON.stringify(steps),
    authorId: 'seed-admin',
    authorName: 'Atelier Petite Délice',
    isFeatured: isFeatured ? 1 : 0,
    isPopular: isPopular ? 1 : 0,
    isSeed: 1,
    createdAt: new Date(Date.UTC(2026, 0, 1 + idx)).toISOString(),
    updatedAt: new Date(Date.UTC(2026, 0, 1 + idx)).toISOString()
  }));
}

function seedIfEmpty() {
  const existingUsers = queryOne('SELECT COUNT(*) as cnt FROM users');
  if (!existingUsers || existingUsers.cnt === 0) {
    const now = new Date().toISOString();
    runStmt(
      `INSERT INTO users (id, fullName, email, username, passwordHash, role, avatarUrl, bio, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['seed-chef', 'Camille Laurent', 'chef@petitedelice.com', 'camille', bcrypt.hashSync('Petite2026!', 10), 'user', 'assets/images/avatar-default.svg', 'Pastelera y amante de la cocina de temporada.', now]
    );
    runStmt(
      `INSERT INTO users (id, fullName, email, username, passwordHash, role, avatarUrl, bio, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['seed-admin', 'Sofía Mendoza', 'admin@petitedelice.com', 'admin', bcrypt.hashSync('Admin2026!', 10), 'admin', 'assets/images/avatar-default.svg', 'Directora culinaria de Petite Délice.', now]
    );
  }

  const existingCats = queryOne('SELECT COUNT(*) as cnt FROM categories');
  if (!existingCats || existingCats.cnt === 0) {
    for (const c of SEED_CATEGORIES) {
      runStmt(
        `INSERT INTO categories (id, name, description, icon, accentColor, isSystem) VALUES (?, ?, ?, ?, ?, ?)`,
        [c.id, c.name, c.description, c.icon, c.accentColor, c.isSystem]
      );
    }
  }

  // Si la base de datos tiene menos de 40 recetas semilla (ej. versión anterior), actualiza el catálogo semilla sin borrar recetas propias del usuario
  const seedCount = queryOne('SELECT COUNT(*) as cnt FROM recipes WHERE isSeed = 1');
  if (!seedCount || seedCount.cnt < 50) {
    runStmt('DELETE FROM recipes WHERE isSeed = 1');
    for (const r of buildSeedRecipes()) {
      runStmt(
        `INSERT INTO recipes (id, title, description, categoryId, categoryName, difficulty, prepTimeMinutes, servings, imageUrl, ingredientsJson, stepsJson, authorId, authorName, isFeatured, isPopular, isSeed, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [r.id, r.title, r.description, r.categoryId, r.categoryName, r.difficulty, r.prepTimeMinutes, r.servings, r.imageUrl, r.ingredientsJson, r.stepsJson, r.authorId, r.authorName, r.isFeatured, r.isPopular, r.isSeed, r.createdAt, r.updatedAt]
      );
    }
  }

  saveDb();
}

function restoreDemoCatalog() {
  runStmt('DELETE FROM recipes');
  runStmt('DELETE FROM categories');
  for (const c of SEED_CATEGORIES) {
    runStmt(
      `INSERT INTO categories (id, name, description, icon, accentColor, isSystem) VALUES (?, ?, ?, ?, ?, ?)`,
      [c.id, c.name, c.description, c.icon, c.accentColor, c.isSystem]
    );
  }
  for (const r of buildSeedRecipes()) {
    runStmt(
      `INSERT INTO recipes (id, title, description, categoryId, categoryName, difficulty, prepTimeMinutes, servings, imageUrl, ingredientsJson, stepsJson, authorId, authorName, isFeatured, isPopular, isSeed, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [r.id, r.title, r.description, r.categoryId, r.categoryName, r.difficulty, r.prepTimeMinutes, r.servings, r.imageUrl, r.ingredientsJson, r.stepsJson, r.authorId, r.authorName, r.isFeatured, r.isPopular, r.isSeed, r.createdAt, r.updatedAt]
    );
  }
}

module.exports = { seedIfEmpty, restoreDemoCatalog };
