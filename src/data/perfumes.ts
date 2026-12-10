import { Perfume } from '../types/perfume';

export const HERO_IMAGE_PATH =
  'https://www.lattafa-usa.com/cdn/shop/files/lattafa-khamrah-collection-gift-set-4-x-25ml-2.jpg?v=1795000858&width=1200';

export const GYC_CONTACT = {
  brandName: 'GyC Perfumes Árabes',
  whatsappDisplay: '8398-0291',
  whatsappRaw: '50583980291',
  email: 'Gabrieljiron22@gmail.com',
  instagram: '@gyc.perfumes',
  hours: 'Lunes a Sábado · 9:00 a.m. a 7:00 p.m.',
  location: 'Catálogo online con envíos asegurados a todo el país',
};

export const PERFUMES: Perfume[] = [
  // =========================================================
  // CLUB DE NUIT — ARMAF (7 fragancias)
  // =========================================================
  {
    id: 'cdn-intense-man',
    code: 'CDN-01',
    brand: 'Club de Nuit',
    name: 'Club de Nuit Intense Man',
    subtitle: 'Limón ahumado, abedul negro y almizcle persistente.',
    family: 'Oud',
    concentration: 'Eau de Toilette · 105 ml',
    intensity: 'Intensa',
    longevity: '10 – 12 horas en piel',
    description:
      'El referente mundial de Armaf. Abre con una salida cítrica vibrante de limón, piña y grosella negra que evoluciona hacia un corazón ahumado de abedul y ámbar gris.',
    notes: {
      top: ['Limón siciliano', 'Piña', 'Grosella negra'],
      heart: ['Abedul ahumado', 'Jazmín', 'Rosa'],
      base: ['Ámbar gris', 'Almizcle', 'Pachulí'],
    },
    sizes: [
      { volume: '105 ml', price: 48 },
      { volume: '200 ml', price: 76 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/a/r/armaf-mens-club-de-nuit-intense-edt-spray-3-6-oz-fragrances-6085010044712.jpg',
    bottleStyle: 'obsidian-chain',
  },
  {
    id: 'cdn-limited-edition',
    code: 'CDN-02',
    brand: 'Club de Nuit',
    name: 'Club de Nuit Intense Limited Edition',
    subtitle: 'Extracto Parfum más cremoso, ahumado y refinado.',
    family: 'Oud',
    concentration: 'Parfum · 105 ml',
    intensity: 'Muy Intensa',
    longevity: '14+ horas en piel',
    description:
      'Versión de lujo en concentración Parfum. Suaviza la salida cítrica con piña jugosa y lima sobre un fondo profundo de maderas oscuras, ambroxan y abedul.',
    notes: {
      top: ['Piña jugosa', 'Lima', 'Pimienta negra'],
      heart: ['Abedul', 'Jazmín', 'Lirio de los valles'],
      base: ['Ambroxan', 'Cedro', 'Cuero blanco'],
    },
    sizes: [
      { volume: '105 ml', price: 78 },
      { volume: '50 ml Decant', price: 44 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/a/r/armaf-mens-club-de-nuit-intense-limited-edition-parfum-3-6-oz-fragrances-6294015180367_1.jpg',
    bottleStyle: 'obsidian-chain',
  },
  {
    id: 'cdn-iconic',
    code: 'CDN-03',
    brand: 'Club de Nuit',
    name: 'Club de Nuit Iconic',
    subtitle: 'Toronja azul, menta fresca e incienso amaderado.',
    family: 'Fresco y Acuático',
    concentration: 'Eau de Parfum · 105 ml',
    intensity: 'Alta',
    longevity: '10 – 12 horas en piel',
    description:
      'El frasco azul zafiro de Club de Nuit. Combina toronja brillante, menta y jengibre con un fondo elegante de incienso, sándalo y maderas limpias.',
    notes: {
      top: ['Toronja', 'Menta fresca', 'Pimienta rosa'],
      heart: ['Jengibre', 'Melón', 'Nuez moscada'],
      base: ['Incienso', 'Sándalo', 'Ámbar amaderado'],
    },
    sizes: [
      { volume: '105 ml', price: 54 },
      { volume: '200 ml', price: 82 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/a/r/armaf-mens-club-de-nuit-blue-iconic-edp-spray-3-6-oz-fragrances-6294015164152_1.jpg',
    bottleStyle: 'sapphire-faceted',
  },
  {
    id: 'cdn-sillage',
    code: 'CDN-04',
    brand: 'Club de Nuit',
    name: 'Club de Nuit Sillage',
    subtitle: 'Frescura metálica de montaña, té verde y almizcle.',
    family: 'Fresco y Acuático',
    concentration: 'Eau de Parfum · 105 ml',
    intensity: 'Intensa',
    longevity: '10+ horas en piel',
    description:
      'Inspirada en los arroyos alpinos. Limpieza cristalina de bergamota, grosella negra, hojas de violeta y un secado vigoroso de ambroxan y sándalo.',
    notes: {
      top: ['Bergamota', 'Grosella negra', 'Hoja de violeta'],
      heart: ['Iris', 'Rosa blanca', 'Jazmín'],
      base: ['Ambroxan', 'Almizcle', 'Cedro'],
    },
    sizes: [
      { volume: '105 ml', price: 52 },
      { volume: '200 ml', price: 79 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/a/r/armaf-mens-club-de-nuit-sillage-edp-spray-10-oz-fragrances-6294015157758.jpg',
    bottleStyle: 'silver-ice',
  },
  {
    id: 'cdn-milestone',
    code: 'CDN-05',
    brand: 'Club de Nuit',
    name: 'Club de Nuit Milestone',
    subtitle: 'Brisa marina salada, sandía fresca y maderas blancas.',
    family: 'Fresco y Acuático',
    concentration: 'Eau de Parfum · 105 ml',
    intensity: 'Media - Alta',
    longevity: '9 – 11 horas en piel',
    description:
      'Un aroma costero luminoso en frasco dorado. Equilibra notas marinas y frutas rojas con sándalo sedoso, vetiver y almizcle.',
    notes: {
      top: ['Notas marinas', 'Frutos rojos', 'Bergamota'],
      heart: ['Violeta', 'Maderas blancas', 'Sándalo'],
      base: ['Almizcle blanco', 'Vetiver', 'Ambroxan'],
    },
    sizes: [
      { volume: '105 ml', price: 52 },
      { volume: '200 ml', price: 79 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/a/r/armaf-unisex-club-de-nuit-milestone-edp-spray-36-oz-fragrances-6294015132120.jpg',
    bottleStyle: 'champagne-gold',
  },
  {
    id: 'cdn-untold',
    code: 'CDN-06',
    brand: 'Club de Nuit',
    name: 'Club de Nuit Untold',
    subtitle: 'Azafrán cristalino, azúcar tostado y madera de cedro.',
    family: 'Ámbar y Especias',
    concentration: 'Eau de Parfum · 105 ml',
    intensity: 'Muy Intensa',
    longevity: '12+ horas en piel',
    description:
      'Aroma hipnótico unisex de gran proyección. Envuelve la piel en azafrán dorado, jazmín aéreo, resina de abeto y ámbar gris.',
    notes: {
      top: ['Azafrán', 'Jazmín egipcio'],
      heart: ['Amberwood', 'Ámbar gris'],
      base: ['Resina de abeto', 'Cedro atlas'],
    },
    sizes: [
      { volume: '105 ml', price: 58 },
      { volume: '200 ml', price: 86 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/a/r/armaf-unisex-club-de-nuit-untold-edp-spray-10-oz-fragrances-6294015169928.jpg',
    bottleStyle: 'ruby-crystal',
  },
  {
    id: 'cdn-urban-elixir',
    code: 'CDN-07',
    brand: 'Club de Nuit',
    name: 'Club de Nuit Urban Man Elixir',
    subtitle: 'Pimienta rosa vibrante, lavanda azul y ambroxan.',
    family: 'Ámbar y Especias',
    concentration: 'Eau de Parfum · 105 ml',
    intensity: 'Muy Intensa',
    longevity: '12 horas en piel',
    description:
      'Fusión magnética entre frescura especiada y fondo oscuro nocturno. Ideal para salidas de noche con enorme estela masculina.',
    notes: {
      top: ['Pimienta rosa', 'Bergamota', 'Flor de azahar'],
      heart: ['Lavanda', 'Elemi', 'Geranio'],
      base: ['Ambroxan', 'Pachulí', 'Ládano'],
    },
    sizes: [
      { volume: '105 ml', price: 54 },
      { volume: '200 ml', price: 80 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/a/r/armaf-mens-club-de-nuit-urban-elixir-edp-spray-355-oz-fragrances-6294015163513.jpg',
    bottleStyle: 'midnight-slate',
  },

  // =========================================================
  // HAWAS — RASASI (5 fragancias)
  // =========================================================
  {
    id: 'rasasi-hawas-him',
    code: 'HWS-01',
    brand: 'Hawas',
    name: 'Rasasi Hawas for Him',
    subtitle: 'Manzana verde, canela dulce, acorde acuático y ámbar gris.',
    family: 'Fresco y Acuático',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '10 – 12 horas en piel',
    description:
      'El clásico azul más buscado de Rasasi. Mezcla frescura marina vibrante con ciruela, cardamomo y madera flotante de larga fijación.',
    notes: {
      top: ['Manzana', 'Bergamota', 'Canela'],
      heart: ['Notas acuáticas', 'Ciruela', 'Cardamomo'],
      base: ['Ámbar gris', 'Almizcle', 'Madera flotante'],
    },
    sizes: [
      { volume: '100 ml', price: 52 },
      { volume: '50 ml Decant', price: 32 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/r/a/rasasi-mens-hawas-edp-spray-3-4-oz-fragrances-614514331026.jpg',
    bottleStyle: 'hawas-cobalt',
  },
  {
    id: 'rasasi-hawas-ice',
    code: 'HWS-02',
    brand: 'Hawas',
    name: 'Rasasi Hawas Ice',
    subtitle: 'Limón helado, menta glacial, anís estrellado y almizcle azul.',
    family: 'Fresco y Acuático',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '12+ horas en piel',
    description:
      'Evolución más nítida y helada del ADN Hawas. Combina manzana congelada, limón italiano y flor de azahar sobre un secado frío y limpio.',
    notes: {
      top: ['Manzana helada', 'Limón italiano', 'Anís estrellado'],
      heart: ['Ciruela', 'Flor de azahar', 'Cardamomo'],
      base: ['Almizcle', 'Ámbar', 'Musgo de roble'],
    },
    sizes: [
      { volume: '100 ml', price: 56 },
      { volume: '50 ml Decant', price: 34 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/r/a/rasasi-mens-hawas-ice-eau-de-perfume-spray-3-38-oz-fragrances-614514331040_1.jpg',
    bottleStyle: 'hawas-glacier',
  },
  {
    id: 'rasasi-hawas-black',
    code: 'HWS-03',
    brand: 'Hawas',
    name: 'Rasasi Hawas Black',
    subtitle: 'Piña oscura, pachulí terroso, musgo y cedro elegante.',
    family: 'Oud',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '12+ horas en piel',
    description:
      'La interpretación más seria y nocturna de la línea Hawas. Cítricos intensos y piña madura sobre un lecho profundo de musgo y maderas nobles.',
    notes: {
      top: ['Bergamota', 'Piña', 'Toronja'],
      heart: ['Pachulí', 'Cedro', 'Jazmín'],
      base: ['Musgo de roble', 'Notas amaderadas', 'Ámbar'],
    },
    sizes: [
      { volume: '100 ml', price: 58 },
      { volume: '50 ml Decant', price: 35 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/r/a/rasasi-mens-hawas-black-edp-spray-3-3-oz-100ml-fragrances-614514331033_1.jpg',
    bottleStyle: 'hawas-obsidian',
  },
  {
    id: 'rasasi-hawas-fire',
    code: 'HWS-04',
    brand: 'Hawas',
    name: 'Rasasi Hawas Fire',
    subtitle: 'Salvia esclarea, ciruela especiada, ámbar mineral y oud suave.',
    family: 'Ámbar y Especias',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '12+ horas en piel',
    description:
      'Cálido, magnético y aromático. Contrasta hierbas frescas del Mediterráneo con resinas orientales ambaradas de estela envolvente.',
    notes: {
      top: ['Salvia esclarea', 'Bergamota'],
      heart: ['Jazmín egipcio', 'Notas marinas'],
      base: ['Ámbar mineral', 'Ámbar gris'],
    },
    sizes: [{ volume: '100 ml', price: 62 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/r/a/rasasi-unisex-hawas-fire-edp-spray-3-4-oz-fragrances-614514178065.jpg',
    bottleStyle: 'hawas-crimson',
  },
  {
    id: 'rasasi-la-yuqawam',
    code: 'HWS-05',
    brand: 'Hawas',
    name: 'Rasasi La Yuqawam Pour Homme',
    subtitle: 'Cuero toscano noble, frambuesa ahumada y tomillo.',
    family: 'Oud',
    concentration: 'Eau de Parfum · 75 ml',
    intensity: 'Muy Intensa',
    longevity: '14 horas en piel',
    description:
      'Obra maestra de Rasasi. Azafrán, frambuesa dulce e incienso de olíbano se funden sobre un acorde de gamuza oscura inolvidable.',
    notes: {
      top: ['Frambuesa', 'Azafrán', 'Tomillo'],
      heart: ['Incienso olíbano', 'Jazmín', 'Artemisia'],
      base: ['Cuero gamuza', 'Ámbar', 'Notas amaderadas'],
    },
    sizes: [{ volume: '75 ml', price: 68 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/r/a/rasasi-mens-la-yuqawam-edp-spray-24-oz-fragrances-0614514204023.jpg',
    bottleStyle: 'leather-bronze',
  },

  // =========================================================
  // LATTAFA (19 fragancias emblemáticas)
  // =========================================================
  {
    id: 'lattafa-khamrah',
    code: 'LTF-01',
    brand: 'Lattafa',
    name: 'Lattafa Khamrah',
    subtitle: 'Canela especiada, dátiles confitados, praliné y vainilla bourbon.',
    family: 'Dulce y Vainilla',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '14+ horas en piel',
    description:
      'Icono absoluto de Lattafa en decantador tallado. Une canela cálida, nuez moscada y praliné con dátiles árabes, haba tonka y mirra.',
    notes: {
      top: ['Canela', 'Nuez moscada', 'Bergamota'],
      heart: ['Dátiles', 'Praliné', 'Nardos'],
      base: ['Vainilla', 'Haba tonka', 'Benjuí y mirra'],
    },
    sizes: [
      { volume: '100 ml', price: 46 },
      { volume: '50 ml Decant', price: 28 },
    ],
    image:
      'https://www.lattafa-usa.com/cdn/shop/files/Khamrah-1_0ffa4f52-30e3-4dea-9399-9bae4b8cb4af.png?width=700',
    bottleStyle: 'decanter-amber',
  },
  {
    id: 'lattafa-khamrah-qahwa',
    code: 'LTF-02',
    brand: 'Lattafa',
    name: 'Lattafa Khamrah Qahwa',
    subtitle: 'Café arábico recién tostado, cardamomo y praliné especiado.',
    family: 'Dulce y Vainilla',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '14+ horas en piel',
    description:
      'Versión más oscura y equilibrada de Khamrah. Añade un acorde realista de café árabe y jengibre sobre la base adictiva de vainilla y benjuí.',
    notes: {
      top: ['Cardamomo', 'Jengibre', 'Canela'],
      heart: ['Praliné', 'Frutas confitadas', 'Flores blancas'],
      base: ['Café arábico', 'Vainilla', 'Haba tonka'],
    },
    sizes: [
      { volume: '100 ml', price: 49 },
      { volume: '50 ml Decant', price: 30 },
    ],
    image:
      'https://www.lattafa-usa.com/cdn/shop/files/Khamrah-Qahwa-1_a2c9fdc2-8264-4da1-83e2-e5e065cecd53.png?width=700',
    bottleStyle: 'decanter-espresso',
  },
  {
    id: 'lattafa-asad',
    code: 'LTF-03',
    brand: 'Lattafa',
    name: 'Lattafa Asad',
    subtitle: 'Pimienta negra, café, tabaco rubio y vainilla amaderada.',
    family: 'Ámbar y Especias',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '10 – 12 horas en piel',
    description:
      'Presencia imponente en frasco negro y oro. Especias secas, pachulí e iris se suavizan en una base masculina de vainilla y benjuí.',
    notes: {
      top: ['Pimienta negra', 'Tabaco', 'Piña'],
      heart: ['Pachulí', 'Café tostado', 'Iris'],
      base: ['Vainilla', 'Ámbar', 'Madera seca'],
    },
    sizes: [
      { volume: '100 ml', price: 42 },
      { volume: '50 ml Decant', price: 26 },
    ],
    image:
      'https://www.lattafa-usa.com/cdn/shop/files/Asad-1_ceed76c7-7a80-46b3-b372-68cc309137f4.png?width=700',
    bottleStyle: 'asad-indigo',
  },
  {
    id: 'lattafa-asad-zanzibar',
    code: 'LTF-04',
    brand: 'Lattafa',
    name: 'Lattafa Asad Zanzibar',
    subtitle: 'Agua de coco salada, pimienta negra, iris y vainilla marina.',
    family: 'Fresco y Acuático',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Alta',
    longevity: '9 – 11 horas en piel',
    description:
      'El rostro tropical y exótico de la familia Asad. Mezcla lavanda azul y pimienta con un corazón cremoso de agua de coco y sal marina.',
    notes: {
      top: ['Pimienta negra', 'Lavanda'],
      heart: ['Agua de coco', 'Iris', 'Sal marina'],
      base: ['Vainilla', 'Incienso suave'],
    },
    sizes: [{ volume: '100 ml', price: 44 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/l/a/lattafa-mens-asad-zanzibar-edp-spray-34-oz-fragrances-6290360542638.jpg',
    bottleStyle: 'asad-turquoise',
  },
  {
    id: 'lattafa-asad-bourbon',
    code: 'LTF-05',
    brand: 'Lattafa',
    name: 'Lattafa Asad Bourbon',
    subtitle: 'Cacao oscuro, ciruela mirabel, lavanda y vainilla bourbon.',
    family: 'Ámbar y Especias',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '12 horas en piel',
    description:
      'Edición nocturna rica en especias licorosas. Pimienta rosa y ciruela dulce abren camino a un corazón de cacao, nuez moscada y vetiver.',
    notes: {
      top: ['Pimienta rosa', 'Ciruela', 'Lavanda'],
      heart: ['Cacao oscuro', 'Davana', 'Nuez moscada'],
      base: ['Vainilla bourbon', 'Ámbar', 'Vetiver'],
    },
    sizes: [{ volume: '100 ml', price: 48 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/l/a/lattafa-mens-asad-bourbon-edp-spray-3-4-oz-fragrances-6290362340362.jpg',
    bottleStyle: 'asad-bronze',
  },
  {
    id: 'lattafa-oud-for-glory',
    code: 'LTF-06',
    brand: 'Lattafa',
    name: "Lattafa Bade'e Al Oud (Oud for Glory)",
    subtitle: 'Oud majestuoso, azafrán rojo, lavanda y pachulí oscuro.',
    family: 'Oud',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '14+ horas en piel',
    description:
      'El frasco negro con filigrana dorada más icónico de Dubái. Entrega una firma oriental opulenta con madera de agar, azafrán y nuez moscada.',
    notes: {
      top: ['Azafrán', 'Nuez moscada', 'Lavanda'],
      heart: ['Madera de oud', 'Pachulí'],
      base: ['Oud ahumado', 'Almizcle'],
    },
    sizes: [{ volume: '100 ml', price: 47 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/l/a/lattafa-unisex-badee-al-oud-oud-for-glory-edp-3-4-oz-fragrances-6291107458328.jpg',
    bottleStyle: 'oud-glory-black',
  },
  {
    id: 'lattafa-amethyst',
    code: 'LTF-07',
    brand: 'Lattafa',
    name: "Lattafa Bade'e Al Oud Amethyst",
    subtitle: 'Rosa turca oscura, pimienta rosa, oud aterciopelado y vainilla.',
    family: 'Oud',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '12+ horas en piel',
    description:
      'Un romance intenso entre rosas orientales aterciopeladas y madera de oud. Elegante, misterioso y unisex para noches especiales.',
    notes: {
      top: ['Pimienta rosa', 'Bergamota'],
      heart: ['Rosa turca', 'Rosa de Bulgaria', 'Jazmín'],
      base: ['Madera de oud', 'Ámbar', 'Vainilla'],
    },
    sizes: [{ volume: '100 ml', price: 47 }],
    image:
      'https://www.lattafa-usa.com/cdn/shop/files/Badee-Al-Oud-Amethyst-1.png?width=700',
    bottleStyle: 'oud-amethyst',
  },
  {
    id: 'lattafa-honor-glory',
    code: 'LTF-08',
    brand: 'Lattafa',
    name: "Lattafa Bade'e Al Oud Honor & Glory",
    subtitle: 'Piña brûlée dorada, cúrcuma especiada, canela y sándalo.',
    family: 'Dulce y Vainilla',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '12 horas en piel',
    description:
      'Presentado en frasco blanco imperial. Abre con piña caramelizada y crema brûlée sobre benjuí, pimienta negra y cachemira.',
    notes: {
      top: ['Piña', 'Crème brûlée'],
      heart: ['Cúrcuma', 'Canela', 'Pimienta negra'],
      base: ['Vainilla', 'Sándalo', 'Cachemira'],
    },
    sizes: [{ volume: '100 ml', price: 48 }],
    image:
      'https://www.lattafa-usa.com/cdn/shop/files/Badee-Al-Oud-Honor-_-Glory-3_3f6059c6-1cc0-4ca3-91d1-5ffe9e4c3afe.png?v=1747415524&width=700',
    bottleStyle: 'oud-ivory',
  },
  {
    id: 'lattafa-sublime',
    code: 'LTF-09',
    brand: 'Lattafa',
    name: "Lattafa Bade'e Al Oud Sublime",
    subtitle: 'Manzana roja jugosa, lichi fresco, rosa y musgo dulce.',
    family: 'Floral y Almizcle',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Alta',
    longevity: '10 horas en piel',
    description:
      'Frutal, vibrante y chispeante. Mezcla manzana roja y lichi con ciruela, jazmín y un secado suave de vainilla y musgo.',
    notes: {
      top: ['Manzana roja', 'Lichi', 'Rosa'],
      heart: ['Ciruela', 'Jazmín'],
      base: ['Vainilla', 'Musgo', 'Pachulí'],
    },
    sizes: [{ volume: '100 ml', price: 46 }],
    image:
      'https://www.lattafa-usa.com/cdn/shop/files/Badee-Al-Oud-Sublime-1.png?v=1747421363&width=700',
    bottleStyle: 'oud-garnet',
  },
  {
    id: 'lattafa-yara',
    code: 'LTF-10',
    brand: 'Lattafa',
    name: 'Lattafa Yara',
    subtitle: 'Orquídea cremosa, frutas tropicales, batido de vainilla y almizcle.',
    family: 'Floral y Almizcle',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Alta',
    longevity: '10 horas en piel',
    description:
      'El fenómeno femenino de Lattafa. Suave, envolvente y delicado, con heliotropo atalcado, mandarina dulce y sándalo cremoso.',
    notes: {
      top: ['Orquídea', 'Heliotropo', 'Mandarina'],
      heart: ['Acorde gourmand', 'Frutas tropicales'],
      base: ['Vainilla', 'Almizcle', 'Sándalo'],
    },
    sizes: [
      { volume: '100 ml', price: 42 },
      { volume: '50 ml Decant', price: 25 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/l/a/lattafa-ladies-yara-edp-spray-338-oz-fragrances-6291108730515_2.jpg',
    bottleStyle: 'yara-ivory',
  },
  {
    id: 'lattafa-yara-tous',
    code: 'LTF-11',
    brand: 'Lattafa',
    name: 'Lattafa Yara Tous',
    subtitle: 'Mango maduro, coco solar, jazmín blanco y almizcle.',
    family: 'Floral y Almizcle',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Alta',
    longevity: '9 – 10 horas en piel',
    description:
      'Fragancia solar luminosa. Mango jugoso y maracuyá descansan sobre flores blancas de azahar, cachemira y vainilla sedosa.',
    notes: {
      top: ['Mango', 'Coco', 'Maracuyá'],
      heart: ['Jazmín', 'Heliotropo', 'Flor de azahar'],
      base: ['Vainilla', 'Cachemira', 'Almizcle'],
    },
    sizes: [{ volume: '100 ml', price: 43 }],
    image:
      'https://www.lattafa-usa.com/cdn/shop/files/1_5fe75433-0467-4d06-87e9-d9e81ac2da00.png?width=700',
    bottleStyle: 'yara-mango',
  },
  {
    id: 'lattafa-yara-candy',
    code: 'LTF-12',
    brand: 'Lattafa',
    name: 'Lattafa Yara Candy',
    subtitle: 'Grosella negra, caramelo de fresa efervescente y sándalo.',
    family: 'Dulce y Vainilla',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Alta',
    longevity: '9 – 11 horas en piel',
    description:
      'Alegre, chispeante y golosa. Combina mandarina verde y gardenia sobre un corazón dulce de fresa efervescente y almizcle blanco.',
    notes: {
      top: ['Mandarina verde', 'Grosella negra'],
      heart: ['Caramelo de fresa', 'Gardenia'],
      base: ['Sándalo', 'Jarabe de vainilla', 'Almizcle'],
    },
    sizes: [{ volume: '100 ml', price: 45 }],
    image:
      'https://www.lattafa-usa.com/cdn/shop/files/Yara-Candy-1_86796aee-3226-4653-ba72-dd51d747c7f4.png?v=1747416617&width=700',
    bottleStyle: 'yara-blush',
  },
  {
    id: 'lattafa-yara-moi',
    code: 'LTF-13',
    brand: 'Lattafa',
    name: 'Lattafa Yara Moi',
    subtitle: 'Durazno blanco, jazmín, caramelo sedoso y pachulí limpio.',
    family: 'Floral y Almizcle',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Alta',
    longevity: '10 horas en piel',
    description:
      'Elegancia cremosa en frasco blanco. Abre con pera y jazmín para revelar un fondo cálido de caramelo, ámbar y sándalo.',
    notes: {
      top: ['Jazmín', 'Durazno blanco'],
      heart: ['Caramelo', 'Ámbar suave'],
      base: ['Sándalo', 'Pachulí'],
    },
    sizes: [{ volume: '100 ml', price: 42 }],
    image:
      'https://www.lattafa-usa.com/cdn/shop/files/Yara-Moi-1_81ec2a74-066f-45ef-b35a-465dfda22eac.png?v=1747422182&width=700',
    bottleStyle: 'yara-white',
  },
  {
    id: 'lattafa-fakhar-black',
    code: 'LTF-14',
    brand: 'Lattafa',
    name: 'Lattafa Fakhar Black',
    subtitle: 'Manzana fresca, jengibre aromático, lavanda y haba tonka.',
    family: 'Fresco y Acuático',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Alta',
    longevity: '9 – 10 horas en piel',
    description:
      'Aromático fougère moderno y versátil para uso diario. Limpieza masculina con salvia, bayas de enebro, cedro y vetiver.',
    notes: {
      top: ['Manzana verde', 'Bergamota', 'Jengibre'],
      heart: ['Lavanda', 'Salvia', 'Geranio'],
      base: ['Haba tonka', 'Amberwood', 'Cedro'],
    },
    sizes: [{ volume: '100 ml', price: 39 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/l/a/lattafa-mens-fakhar-black-3-4-oz-fragrances-843711425102.jpg',
    bottleStyle: 'fakhar-silver',
  },
  {
    id: 'lattafa-maahir-legacy',
    code: 'LTF-15',
    brand: 'Lattafa',
    name: 'Lattafa Maahir Legacy (Silver)',
    subtitle: 'Lima fría, menta triturada, bayas de enebro y vetiver.',
    family: 'Fresco y Acuático',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Alta',
    longevity: '9 – 11 horas en piel',
    description:
      'Distinguido frasco plateado con escultura ecuestre. Ofrece frescura metálica verde de romero, piña y lavanda sobre musgo de roble.',
    notes: {
      top: ['Lima', 'Menta', 'Pomelo'],
      heart: ['Bayas de enebro', 'Romero', 'Lavanda'],
      base: ['Vetiver', 'Cashmeran', 'Musgo de roble'],
    },
    sizes: [{ volume: '100 ml', price: 47 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/l/a/lattafa-mens-maahir-legacy-edp-3-4-oz-fragrances-6290360590189.jpg',
    bottleStyle: 'maahir-chrome',
  },
  {
    id: 'lattafa-nebras',
    code: 'LTF-16',
    brand: 'Lattafa',
    name: 'Lattafa Nebras Pride',
    subtitle: 'Bayas rojas, cacao cálido, vainilla cremosa y haba tonka.',
    family: 'Dulce y Vainilla',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '12+ horas en piel',
    description:
      'De la colección de lujo Lattafa Pride. Irresistible aroma invernal y nocturno de chocolate blanco, frutos rojos, rosa y ámbar.',
    notes: {
      top: ['Bayas rojas', 'Mandarina'],
      heart: ['Vainilla', 'Cacao', 'Rosa'],
      base: ['Haba tonka', 'Ámbar', 'Almizcle'],
    },
    sizes: [{ volume: '100 ml', price: 52 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/l/a/lattafa-unisex-pride-nebras-edp-34-oz-fragrances-6291108738276_3.jpg',
    bottleStyle: 'nebras-navy',
  },
  {
    id: 'lattafa-qaed-al-fursan',
    code: 'LTF-17',
    brand: 'Lattafa',
    name: 'Lattafa Qaed Al Fursan',
    subtitle: 'Piña asada dulce, azafrán dorado, oud limpio y abeto.',
    family: 'Oud',
    concentration: 'Eau de Parfum · 90 ml',
    intensity: 'Alta',
    longevity: '8 – 10 horas en piel',
    description:
      'Famoso por su nota explosiva de piña fresca caramelizada combinada con azafrán especiado y maderas ambaradas.',
    notes: {
      top: ['Piña', 'Azafrán'],
      heart: ['Jazmín', 'Bálsamo de abeto'],
      base: ['Ámbar', 'Cedro', 'Oud suave'],
    },
    sizes: [{ volume: '90 ml', price: 36 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/l/a/lattafa-mens-qaed-al-fursan-67-oz-fragrances-6290362341468.jpg',
    bottleStyle: 'fursan-knight',
  },
  {
    id: 'lattafa-eclaire',
    code: 'LTF-18',
    brand: 'Lattafa',
    name: 'Lattafa Eclaire',
    subtitle: 'Caramelo derretido, leche tibia, miel dorada y praliné.',
    family: 'Dulce y Vainilla',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '12+ horas en piel',
    description:
      'Una de las fragancias gourmand más virales de Lattafa. Envolvente, láctea y adictiva con flores blancas sobre vainilla y almizcle.',
    notes: {
      top: ['Caramelo', 'Leche tibia', 'Azúcar'],
      heart: ['Miel blanca', 'Flores blancas'],
      base: ['Vainilla', 'Praliné', 'Almizcle'],
    },
    sizes: [{ volume: '100 ml', price: 50 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/l/a/lattafa-unisex-eclaire-edp-spray-3-4-oz-fragrances-6290362340638_1.jpg',
    bottleStyle: 'eclaire-cream',
  },
  {
    id: 'lattafa-ramz-silver',
    code: 'LTF-19',
    brand: 'Lattafa',
    name: 'Lattafa Ramz Silver',
    subtitle: 'Pera jugosa, menta fresca, cardamomo y vainilla negra.',
    family: 'Dulce y Vainilla',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '10 – 12 horas en piel',
    description:
      'Aroma festivo y magnético para noches largas. Combina pera dulce y lavanda con una estela potente de haba tonka y ámbar.',
    notes: {
      top: ['Pera', 'Lavanda', 'Menta'],
      heart: ['Cardamomo', 'Salvia'],
      base: ['Vainilla', 'Ámbar', 'Pachulí'],
    },
    sizes: [{ volume: '100 ml', price: 37 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/l/a/lattafa-mens-ramz-silver-edp-spray-3-38-oz-fragrances-6291106066722.jpg',
    bottleStyle: 'ramz-steel',
  },

  // =========================================================
  // OTRAS CASAS ÁRABES (AFNAN / AL HARAMAIN) (3)
  // =========================================================
  {
    id: 'afnan-9pm',
    code: 'AFN-01',
    brand: 'Otras Casas Árabes',
    name: 'Afnan 9PM',
    subtitle: 'Manzana dulce, canela, lavanda y vainilla de gran estela.',
    family: 'Dulce y Vainilla',
    concentration: 'Eau de Parfum · 100 ml',
    intensity: 'Muy Intensa',
    longevity: '12+ horas en piel',
    description:
      'El rey nocturno de Afnan. Abre chispeante con manzana y bergamota sobre flor de azahar, haba tonka, ámbar y pachulí.',
    notes: {
      top: ['Manzana', 'Canela', 'Lavanda silvestre'],
      heart: ['Flor de azahar', 'Lirio'],
      base: ['Vainilla', 'Haba tonka', 'Ámbar'],
    },
    sizes: [{ volume: '100 ml', price: 46 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/a/f/afnan-perfumes-mens-9pm-edp-spray-3-4-oz100ml-fragrances-6290171002338.jpg',
    bottleStyle: 'afnan-midnight',
  },
  {
    id: 'afnan-turathi-blue',
    code: 'AFN-02',
    brand: 'Otras Casas Árabes',
    name: 'Afnan Turathi Blue',
    subtitle: 'Toronja cítrica vibrante, ámbar azul, maderas y almizcle.',
    family: 'Fresco y Acuático',
    concentration: 'Eau de Parfum · 90 ml',
    intensity: 'Alta',
    longevity: '10 – 12 horas en piel',
    description:
      'Joya azul de Afnan en frasco geométrico. Toronja chispeante de larga duración acompañada de pachulí limpio, especias suaves y ámbar.',
    notes: {
      top: ['Toronja', 'Bergamota', 'Mandarina'],
      heart: ['Ámbar', 'Maderas nobles'],
      base: ['Almizcle', 'Pachulí', 'Especias suaves'],
    },
    sizes: [{ volume: '90 ml', price: 49 }],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/a/f/afnan-mens-turathi-blue-edp-spray-30-oz-fragrances-6290171070580.jpg',
    bottleStyle: 'turathi-cobalt',
  },
  {
    id: 'alharamain-amber-oud-gold',
    code: 'HRM-01',
    brand: 'Otras Casas Árabes',
    name: 'Al Haramain Amber Oud Gold Edition',
    subtitle: 'Melón dulce, piña tropical, ámbar dorado y almizcle blanco.',
    family: 'Floral y Almizcle',
    concentration: 'Extrait de Parfum · 120 ml',
    intensity: 'Extrema',
    longevity: '14+ horas en piel',
    description:
      'Concentración Extrait de altísima potencia de Al Haramain. Una estela frutal opulenta y luminosa que permanece intacta hasta el día siguiente.',
    notes: {
      top: ['Bergamota', 'Notas verdes'],
      heart: ['Melón', 'Piña', 'Notas dulces'],
      base: ['Almizcle blanco', 'Vainilla', 'Notas amaderadas'],
    },
    sizes: [
      { volume: '120 ml', price: 69 },
      { volume: '60 ml', price: 49 },
    ],
    image:
      'https://cdn2.jomashop.com/media/catalog/product/cache/98ca67929213f9183edec1de84c1d1ac/a/l/al-haramain-amber-oud-gold-edp-spray-34-oz-fragrances-6291100130122.jpg',
    bottleStyle: 'haramain-gold',
  },
];
