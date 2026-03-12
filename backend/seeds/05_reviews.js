exports.seed = async function (knex) {
  await knex('reviews').del();

  await knex('reviews').insert([
    { user_id: 2, product_id: 1, rating: 5, comment: 'Отличный порошок! Отстирывает всё, даже сложные пятна. Пользуюсь уже несколько лет.', created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() },
    { user_id: 3, product_id: 1, rating: 4, comment: 'Хороший порошок, но цена немного высоковата. В целом доволен результатом.', created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
    { user_id: 2, product_id: 2, rating: 5, comment: 'Fairy — лучшее средство для посуды! Расходуется экономно, жир смывает отлично.', created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
    { user_id: 3, product_id: 8, rating: 5, comment: 'Кофе просто великолепный! Насыщенный вкус и аромат. Беру постоянно.', created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
    { user_id: 2, product_id: 9, rating: 4, comment: 'Шампунь хорошо справляется с перхотью. Волосы после него мягкие и блестящие.', created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
    { user_id: 3, product_id: 18, rating: 5, comment: 'Кошка ест с удовольствием! Корм качественный, кошка здорова и активна.', created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    { user_id: 2, product_id: 13, rating: 5, comment: 'Набор кастрюль отличного качества. Готовить на них одно удовольствие. Рекомендую!', created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
    { user_id: 3, product_id: 16, rating: 4, comment: 'Подгузники хорошие, не протекают. Ребёнок чувствует себя комфортно.', created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  ]);
};
