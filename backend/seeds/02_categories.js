exports.seed = async function (knex) {
  await knex('categories').del();

  await knex('categories').insert([
    { id: 1, name: 'Бытовая химия', slug: 'bytovaya-himiya', description: 'Средства для уборки, стирки и чистоты в доме', sort_order: 1 },
    { id: 2, name: 'Продукты питания', slug: 'produkty-pitaniya', description: 'Крупы, консервы, снеки и другие продукты', sort_order: 2 },
    { id: 3, name: 'Личная гигиена', slug: 'lichnaya-gigiena', description: 'Шампуни, мыло, зубные пасты и уход за телом', sort_order: 3 },
    { id: 4, name: 'Товары для дома', slug: 'tovary-dlya-doma', description: 'Посуда, текстиль, декор и хозяйственные товары', sort_order: 4 },
    { id: 5, name: 'Детские товары', slug: 'detskie-tovary', description: 'Игрушки, питание и товары для детей', sort_order: 5 },
    { id: 6, name: 'Зоотовары', slug: 'zootovary', description: 'Корм и аксессуары для домашних животных', sort_order: 6 },
  ]);
};
