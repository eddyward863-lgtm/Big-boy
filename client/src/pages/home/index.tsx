import { useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useHomeFilters, useHomeData } from "./hooks";
import { filterProductsByPrice, sortProducts, filterByRating, filterByVerifiedSeller, filterByDistance } from "./utils";
import {
  QuickServices,
  FlashSalesSection,
  FilterSidebar,
  PageHeader,
  SearchBar,
  CategoryPills,
  ActiveFilters,
  ProductGrid,
  ProductSkeleton,
  EmptyState,
} from "./components";

export default function Home() {
  const { isSeller } = useAuth();
  
  const {
    searchQuery,
    debouncedSearch,
    selectedCategory,
    priceRange,
    condition,
    locationFilter,
    distanceFilter,
    isBrokeStudentMode,
    sortBy,
    minRating,
    verifiedSellerOnly,
    userLatitude,
    userLongitude,
    activeFilterCount,
    searchHistory,
    setSearchQuery,
    setSelectedCategory,
    setPriceRange,
    setCondition,
    setLocationFilter,
    setDistanceFilter,
    toggleBrokeStudentMode,
    setSortBy,
    setMinRating,
    setVerifiedSellerOnly,
    addToSearchHistory,
    clearSearchHistory,
    clearFilters,
    handleSearch,
  } = useHomeFilters();

  const { categories, products, sponsoredAds, isLoading, trendingSearches } = useHomeData({
    debouncedSearch,
    selectedCategory,
    condition,
    locationFilter,
  });

  const filteredProducts = useMemo(() => {
    let result = filterProductsByPrice(products, priceRange);
    result = filterByRating(result, minRating);
    result = filterByVerifiedSeller(result, verifiedSellerOnly);
    result = filterByDistance(result, distanceFilter, userLatitude, userLongitude);
    result = sortProducts(result, sortBy, userLatitude, userLongitude);
    return result;
  }, [products, priceRange, minRating, verifiedSellerOnly, distanceFilter, sortBy, userLatitude, userLongitude]);

  const filterProps = {
    categories,
    selectedCategory,
    condition,
    locationFilter,
    distanceFilter,
    priceRange,
    isBrokeStudentMode,
    sortBy,
    minRating,
    verifiedSellerOnly,
    userLatitude,
    userLongitude,
    setSelectedCategory,
    setCondition,
    setLocationFilter,
    setDistanceFilter,
    setPriceRange,
    toggleBrokeStudentMode,
    setSortBy,
    setMinRating,
    setVerifiedSellerOnly,
    handleSearch,
    clearFilters,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <QuickServices />
        <FlashSalesSection />

        <div className="flex flex-col gap-6 lg:flex-row">
          <FilterSidebar activeFilterCount={activeFilterCount} {...filterProps} />

          <main className="flex-1">
            <PageHeader
              isSeller={isSeller}
              activeFilterCount={activeFilterCount}
              {...filterProps}
            />

            <SearchBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              handleSearch={handleSearch}
              searchHistory={searchHistory}
              addToSearchHistory={addToSearchHistory}
              clearSearchHistory={clearSearchHistory}
              trendingSearches={trendingSearches}
            />

            <CategoryPills
              categories={categories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
            />

            <ActiveFilters
              debouncedSearch={debouncedSearch}
              selectedCategory={selectedCategory}
              condition={condition}
              locationFilter={locationFilter}
              priceRange={priceRange}
              isBrokeStudentMode={isBrokeStudentMode}
              categories={categories}
              setSearchQuery={setSearchQuery}
              setSelectedCategory={setSelectedCategory}
              setCondition={setCondition}
              setLocationFilter={setLocationFilter}
              setPriceRange={setPriceRange}
            />

            {isLoading ? (
              <ProductSkeleton />
            ) : filteredProducts && filteredProducts.length > 0 ? (
              <ProductGrid products={filteredProducts} sponsoredAds={sponsoredAds} />
            ) : (
              <EmptyState
                activeFilterCount={activeFilterCount}
                clearFilters={clearFilters}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
