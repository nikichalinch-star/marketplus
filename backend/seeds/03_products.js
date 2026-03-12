exports.seed = async function (knex) {
  await knex('products').del();

  await knex('products').insert([
    // Бытовая химия (category_id: 1)
    { id: 1, name: 'Порошок стиральный Tide 3кг', slug: 'poroshok-stiralnyj-tide-3kg', description: 'Стиральный порошок Tide для белого и цветного белья. Эффективно удаляет пятна при стирке при температуре от 30°C. Подходит для ручной и машинной стирки.', price: 549.00, old_price: 699.00, stock: 50, category_id: 1, is_active: true },
    { id: 2, name: 'Средство для мытья посуды Fairy 500мл', slug: 'sredstvo-dlya-mytya-posudy-fairy-500ml', description: 'Fairy Original эффективно справляется с жиром даже в холодной воде. Мягкая формула бережно относится к коже рук.', price: 189.00, old_price: null, stock: 120, category_id: 1, is_active: true },
    { id: 3, name: 'Чистящее средство Domestos 1л', slug: 'chistyashchee-sredstvo-domestos-1l', description: 'Domestos уничтожает 99.9% бактерий и вирусов. Подходит для чистки унитаза, раковины и других поверхностей в ванной комнате.', price: 249.00, old_price: 299.00, stock: 80, category_id: 1, is_active: true },
    { id: 4, name: 'Кондиционер для белья Lenor 1л', slug: 'konditsioner-dlya-belya-lenor-1l', description: 'Lenor придаёт белью мягкость и приятный аромат. Защищает волокна ткани от повреждений при стирке.', price: 329.00, old_price: null, stock: 60, category_id: 1, is_active: true },

    // Продукты питания (category_id: 2)
    { id: 5, name: 'Гречка Увелка 800г', slug: 'grechka-uvelka-800g', description: 'Гречневая крупа ядрица высшего сорта. Богата белком, железом и витаминами группы B. Время приготовления 15-20 минут.', price: 89.00, old_price: null, stock: 200, category_id: 2, is_active: true },
    { id: 6, name: 'Масло подсолнечное Олейна 1л', slug: 'maslo-podsolnechnoe-olejjna-1l', description: 'Рафинированное дезодорированное подсолнечное масло. Без холестерина, богато витамином E. Подходит для жарки и заправки салатов.', price: 149.00, old_price: 179.00, stock: 150, category_id: 2, is_active: true },
    { id: 7, name: 'Сахар белый 1кг', slug: 'sahar-belyj-1kg', description: 'Сахар-песок белый рафинированный высшего сорта ГОСТ. Производство Россия.', price: 79.00, old_price: null, stock: 300, category_id: 2, is_active: true },
    { id: 8, name: 'Кофе Nescafe Gold 190г', slug: 'kofe-nescafe-gold-190g', description: 'Растворимый кофе Nescafe Gold с насыщенным вкусом и ароматом. Изготовлен из отборных зёрен арабики и робусты.', price: 599.00, old_price: 749.00, stock: 45, category_id: 2, is_active: true },

    // Личная гигиена (category_id: 3)
    { id: 9, name: 'Шампунь Head & Shoulders 400мл', slug: 'shampun-head-and-shoulders-400ml', description: 'Шампунь против перхоти Head & Shoulders Classic Clean. Эффективно борется с перхотью уже после первого применения. Для нормальных волос.', price: 399.00, old_price: 449.00, stock: 70, category_id: 3, is_active: true },
    { id: 10, name: 'Зубная паста Colgate 100мл', slug: 'zubnaya-pasta-colgate-100ml', description: 'Зубная паста Colgate Total 12 Pro-Здоровье. Комплексная защита зубов и дёсен. Содержит фторид для укрепления эмали.', price: 199.00, old_price: null, stock: 100, category_id: 3, is_active: true },
    { id: 11, name: 'Мыло Dove 90г', slug: 'mylo-dove-90g', description: 'Туалетное мыло Dove Красота и уход. Содержит 1/4 увлажняющего крема. Мягко очищает и увлажняет кожу.', price: 129.00, old_price: null, stock: 150, category_id: 3, is_active: true },
    { id: 12, name: 'Дезодорант Rexona 150мл', slug: 'dezodorant-rexona-150ml', description: 'Дезодорант-антиперспирант Rexona Men Экстремальная защита. Защита 48 часов от пота и запаха. Для мужчин.', price: 279.00, old_price: 329.00, stock: 85, category_id: 3, is_active: true },

    // Товары для дома (category_id: 4)
    { id: 13, name: 'Набор кастрюль Tefal 5 предметов', slug: 'nabor-kastryul-tefal-5-predmetov', description: 'Набор кастрюль Tefal Ingenio из нержавеющей стали. Объём: 1.5л, 2л, 3л, 4л + крышка. Подходит для всех типов плит включая индукцию.', price: 3499.00, old_price: 4999.00, stock: 15, category_id: 4, is_active: true },
    { id: 14, name: 'Полотенце махровое 70x140', slug: 'polotentse-mahrovoe-70x140', description: 'Махровое полотенце из 100% хлопка. Размер 70x140 см. Плотность 450 г/м². Мягкое и хорошо впитывает влагу. Цвет: белый.', price: 599.00, old_price: null, stock: 40, category_id: 4, is_active: true },
    { id: 15, name: 'Контейнер для хранения 5л', slug: 'kontejner-dlya-hraneniya-5l', description: 'Пластиковый контейнер для хранения продуктов с герметичной крышкой. Объём 5 литров. Можно мыть в посудомоечной машине.', price: 349.00, old_price: 399.00, stock: 60, category_id: 4, is_active: true },

    // Детские товары (category_id: 5)
    { id: 16, name: 'Подгузники Pampers 4 (9-14кг) 52шт', slug: 'podguzniki-pampers-4-52sht', description: 'Подгузники Pampers Active Baby размер 4 (9-14 кг). 52 штуки в упаковке. Мягкий слой быстро впитывает влагу и удерживает её внутри.', price: 1299.00, old_price: 1499.00, stock: 30, category_id: 5, is_active: true },
    { id: 17, name: 'Каша Heinz молочная 200г', slug: 'kasha-heinz-molochnaya-200g', description: 'Молочная каша Heinz Овсяная с 5 месяцев. Быстрого приготовления. Без консервантов и красителей. Обогащена витаминами и минералами.', price: 189.00, old_price: null, stock: 80, category_id: 5, is_active: true },

    // Зоотовары (category_id: 6)
    { id: 18, name: 'Корм для кошек Whiskas 1кг', slug: 'korm-dlya-koshek-whiskas-1kg', description: 'Сухой корм для взрослых кошек Whiskas с курицей. Содержит все необходимые питательные вещества для здоровья вашей кошки.', price: 299.00, old_price: 349.00, stock: 90, category_id: 6, is_active: true },
    { id: 19, name: 'Корм для собак Pedigree 2кг', slug: 'korm-dlya-sobak-pedigree-2kg', description: 'Сухой корм для взрослых собак Pedigree с говядиной и овощами. Поддерживает здоровье зубов и дёсен. Для собак средних пород.', price: 449.00, old_price: null, stock: 55, category_id: 6, is_active: true },
    { id: 20, name: 'Наполнитель для кошачьего туалета 5л', slug: 'napolnitel-dlya-koshachego-tualeta-5l', description: 'Комкующийся наполнитель для кошачьего туалета. Объём 5 литров. Эффективно поглощает запахи. Легко убирается.', price: 399.00, old_price: 449.00, stock: 70, category_id: 6, is_active: true },
  ]);
};
