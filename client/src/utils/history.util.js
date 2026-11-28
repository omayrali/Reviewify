export const filterReviewsByCycleName = (reviews, search) => {
  const searchText = search.trim().toLowerCase();

  return reviews.filter((review) => review.cycle.name.toLowerCase().includes(searchText));
};
