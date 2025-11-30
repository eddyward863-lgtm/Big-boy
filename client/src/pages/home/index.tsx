import { useAuth } from "@/hooks/useAuth";
import { useHomeFilters, useHomeData } from "./hooks";
import { filterProductsByPrice } from "./utils";
import {
  QuickServices,
  FilterSidebar,
  PageHeader,
  SearchBar,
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
    isBrokeStudentMode,
    activeFilterCount,
    setSearchQuery,
    setSelectedCategory,
    setPriceRange,
    setCondition,
    setLocationFilter,
    toggleBrokeStudentMode,
    clearFilters,
    handleSearch,
  } = useHomeFilters();

  const { categories, products, sponsoredAds, isLoading } = useHomeData({
    debouncedSearch,
    selectedCategory,
    condition,
    locationFilter,
  });

  const filteredProducts = filterProductsByPrice(products, priceRange);

  const filterProps = {
    categories,
    selectedCategory,
    condition,
    locationFilter,
    priceRange,
    isBrokeStudentMode,
    setSelectedCategory,
    setCondition,
    setLocationFilter,
    setPriceRange,
    toggleBrokeStudentMode,
    handleSearch,
    clearFilters,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <QuickServices />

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
