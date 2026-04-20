import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { api, customerApi, PRODUCTS_LIST, CART_ADD } from "../api";
import type { Product, ProductListData } from "../types/api";
import { ROUTES } from "../constants/routes";
import { PRODUCT_CATEGORIES, PRODUCT_TAGS } from "../constants/categories";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatPrice } from "../utils/format";
import { LoadingFallback } from "../components/LoadingSpinner";
import { ErrorState } from "../components/ErrorState";
import { getApiErrorMessage } from "../utils/apiError";
import { StoreFooter } from "../components/StoreFooter";
import StoreHeader from "../components/StoreHeader";
import { useCustomerAuth } from "../contexts/CustomerAuthContext";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;

export default function ProductList() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isCustomerLoggedIn } = useCustomerAuth();
  const isShopPage = location.pathname === ROUTES.SHOP;

  const [data, setData] = useState<ProductListData | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [searchParams, setSearchParams] = useSearchParams();
  useDocumentTitle(isShopPage ? "Shop" : undefined);
  const categoryFromUrl = searchParams.get("category") ?? "";
  const tagFromUrl = searchParams.get("tag") ?? "";
  const searchFromUrl = searchParams.get("search") ?? "";
  const [category, setCategory] = useState(categoryFromUrl);
  const [tag, setTag] = useState(tagFromUrl);
  const [search, setSearch] = useState(searchFromUrl);
  const [filterCategory, setFilterCategory] = useState(categoryFromUrl);
  const [filterTag, setFilterTag] = useState(tagFromUrl);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCategory(categoryFromUrl);
    setFilterCategory(categoryFromUrl);
  }, [categoryFromUrl]);
  useEffect(() => {
    setTag(tagFromUrl);
    setFilterTag(tagFromUrl);
  }, [tagFromUrl]);
  useEffect(() => {
    setSearch(searchFromUrl);
  }, [searchFromUrl]);
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const sortValue = `${sortBy}-${order}`;
  const setSortValue = (value: string) => {
    const [s, o] = value.split("-") as [string, "asc" | "desc"];
    if (s) setSortBy(s);
    if (o) setOrder(o);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number> = {
        page,
        limit: DEFAULT_LIMIT,
        sortBy,
        order,
      };
      if (search.trim()) params.search = search.trim();
      if (category.trim()) params.category = category.trim();
      if (tag.trim()) params.tag = tag.trim();
      const { data: res } = await api.get<ProductListData>(PRODUCTS_LIST, { params });
      let products = res?.products ?? [];
      if (tag.trim() && products.length > 0) {
        products = products.filter((p) => (p.tags ?? []).includes(tag));
      }
      setData({ ...res, products, pagination: res?.pagination ?? { page: 1, limit: DEFAULT_LIMIT, total: 0, totalPages: 1 } });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to load products"));
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, order, category, tag]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const products = data?.products ?? [];
  const pagination = data?.pagination;

  const handleAddToCartSafe = useCallback(
    async (p: Product) => {
      if (!isCustomerLoggedIn) {
        navigate(`${ROUTES.CUSTOMER_LOGIN}?redirect=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      setAddingId(p._id);
      try {
        await customerApi.post(CART_ADD, { productId: p._id, quantity: 1 });
        toast.success("Added to cart");
      } catch (err: unknown) {
        toast.error(getApiErrorMessage(err, "Could not add to cart"));
      } finally {
        setAddingId(null);
      }
    },
    [isCustomerLoggedIn, navigate]
  );

  const applyFilters = useCallback(() => {
    setCategory(filterCategory);
    setTag(filterTag);
    setPage(1);
    const next = new URLSearchParams();
    if (filterCategory) next.set("category", filterCategory);
    if (filterTag) next.set("tag", filterTag);
    setSearchParams(next);
  }, [filterCategory, filterTag, setSearchParams]);

  const clearFilters = useCallback(() => {
    setFilterCategory("");
    setFilterTag("");
    setCategory("");
    setTag("");
    setPage(1);
    setSearchParams({});
  }, [setSearchParams]);

  const setCategoryAndUrl = useCallback((value: string) => {
    setCategory(value);
    setFilterCategory(value);
    setSearch("");
    setPage(1);
    if (value) {
      setSearchParams((p) => {
        const n = new URLSearchParams(p);
        n.set("category", value);
        n.delete("tag");
        return n;
      });
    } else {
      setSearchParams({});
    }
  }, [setSearchParams]);

  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) setFilterOpen(false);
    };
    document.addEventListener("click", fn);
    return () => document.removeEventListener("click", fn);
  }, []);

  const shopFilterDropdown = isShopPage && (
    <div className="shop-filter-dropdown-wrap" ref={filterRef}>
      <button
        type="button"
        className="shop-filter-btn"
        aria-label="Filter products"
        aria-expanded={filterOpen}
        onClick={() => setFilterOpen((o) => !o)}
      >
        <Filter size={18} strokeWidth={2} />
        <span>Filter</span>
        {(filterCategory || filterTag) && <span className="shop-filter-btn__badge" />}
      </button>
      {filterOpen && (
        <div className="shop-filter-dropdown">
          <div className="shop-filter-dropdown__section">
            <h4 className="shop-filter-dropdown__label">Category</h4>
            <div className="shop-filter-dropdown__options">
              <button
                type="button"
                className={`shop-filter-dropdown__option ${!filterCategory ? "shop-filter-dropdown__option--active" : ""}`}
                onClick={() => setFilterCategory("")}
              >
                All
              </button>
              {PRODUCT_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`shop-filter-dropdown__option ${filterCategory === c ? "shop-filter-dropdown__option--active" : ""}`}
                  onClick={() => setFilterCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="shop-filter-dropdown__section">
            <h4 className="shop-filter-dropdown__label">Tag</h4>
            <div className="shop-filter-dropdown__options">
              <button
                type="button"
                className={`shop-filter-dropdown__option ${!filterTag ? "shop-filter-dropdown__option--active" : ""}`}
                onClick={() => setFilterTag("")}
              >
                All
              </button>
              {PRODUCT_TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`shop-filter-dropdown__option ${filterTag === t ? "shop-filter-dropdown__option--active" : ""}`}
                  onClick={() => setFilterTag(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="shop-filter-dropdown__actions">
            <button type="button" className="shop-filter-dropdown__clear" onClick={clearFilters}>Clear</button>
            <button type="button" className="shop-filter-dropdown__apply" onClick={() => { applyFilters(); setFilterOpen(false); }}>Apply</button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="store-page">
      {isShopPage ? (
        <>
          <div className="shop-page-header">
            <div className="trust-strip">
              <span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span>
            </div>
            <StoreHeader menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />
          </div>

          <section className="shop-page-main" aria-label="All products">
            <div className="shop-page-container">
                <div className="shop-page-title-row">
                <h1 className="shop-page-title">Shop TvachaHerbal</h1>
                <div className="shop-page-actions">
                  {searchOpen && (
                    <div className="shop-search-inline">
                      <input
                        ref={searchInputRef}
                        type="search"
                        className="shop-search-input-mini"
                        placeholder="Search…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            const val = (e.target as HTMLInputElement).value.trim();
                            setSearch(val);
                            setPage(1);
                            setSearchParams((prev) => {
                              const next = new URLSearchParams(prev);
                              if (val) next.set("search", val);
                              else next.delete("search");
                              return next;
                            });
                          }
                        }}
                      />
                      <button type="button" className="shop-search-close-mini" aria-label="Close search" onClick={() => setSearchOpen(false)}>×</button>
                    </div>
                  )}
                  <button
                    type="button"
                    className="shop-search-btn"
                    aria-label="Search products"
                    aria-expanded={searchOpen}
                    onClick={() => setSearchOpen((o) => !o)}
                  >
                    <Search size={18} strokeWidth={2} />
                  </button>
                  {shopFilterDropdown}
                </div>
              </div>

              {loading && products.length === 0 && (
                <div className="product-list-loading">
                  <LoadingFallback message="Loading products…" />
                </div>
              )}

              {error && products.length === 0 && (
                <ErrorState message={error} retryLabel="Retry" onRetry={fetchProducts} retrying={loading} />
              )}

              {!loading && products.length > 0 && (
                <>
                  <ul className="product-grid">
                    {products.map((p) => (
                      <li key={p._id} className="product-card">
                        <article className="product-card__inner">
                          <Link to={ROUTES.PRODUCT_DETAIL(p._id)} className="product-card__link">
                            <div className="product-card__img-wrap">
                              <span className="product-card__leaf" aria-hidden="true">🌿</span>
                              {p.category && <span className="product-card__badge">{p.category}</span>}
                              {p.images?.[0] ? (
                                <img src={p.images[0]} alt={p.title} className="product-card__img" />
                              ) : (
                                <div className="product-card__img-placeholder">No image</div>
                              )}
                            </div>
                            <div className="product-card__body">
                              <h3 className="product-card__title">{p.title}</h3>
                              {(p.ratings > 0 || (p.reviews?.length ?? 0) > 0) && (
                                <div className="product-card__rating">
                                  <span className="product-card__rating-value">
                                    {p.reviews?.length
                                      ? (p.reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / p.reviews.length).toFixed(1)
                                      : (p.ratings ?? 0).toFixed(1)}
                                  </span>
                                  {p.reviews?.length ? (
                                    <span className="product-card__reviews-count">{p.reviews.length} Reviews</span>
                                  ) : null}
                                </div>
                              )}
                              {(p.stock != null && p.stock <= 15 && p.stock > 0) && (
                                <span className="product-card__stock-urgency">Only {p.stock} Left!</span>
                              )}
                              <p className="product-card__tagline">
                                {p.description ? (p.description.slice(0, 56) + (p.description.length > 56 ? "…" : "")) : (p.category ? `For ${p.category}` : "Natural herbal care")}
                              </p>
                              <div className="product-card__price">
                                {p.discountPrice != null && p.discountPrice < p.price ? (
                                  <>
                                    <span className="product-card__price-current">{formatPrice(p.discountPrice)}</span>
                                    <span className="product-card__price-old">{formatPrice(p.price)}</span>
                                  </>
                                ) : (
                                  <span className="product-card__price-current">{formatPrice(p.price)}</span>
                                )}
                              </div>
                            </div>
                          </Link>
                          <button
                            type="button"
                            className="product-card__cta product-card__cta--primary"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleAddToCartSafe(p);
                            }}
                            disabled={addingId === p._id}
                          >
                            {addingId === p._id ? "Adding…" : "Add to Cart"}
                          </button>
                        </article>
                      </li>
                    ))}
                  </ul>
                  {pagination && pagination.totalPages > 1 && (
                    <div className="pagination">
                      <button type="button" disabled={page <= 1} onClick={() => setPage((prev) => prev - 1)}>Previous</button>
                      <span className="pagination-info">Page {pagination.page} of {pagination.totalPages}</span>
                      <button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((prev) => prev + 1)}>Next</button>
                    </div>
                  )}
                </>
              )}

              {!loading && !error && products.length === 0 && (
                <div className="empty-state">
                  <p className="empty-state-msg">No products found.</p>
                </div>
              )}
            </div>
          </section>
        </>
      ) : (
        <>
          <div className="hero-screen">
            <div className="trust-strip">
              <span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span>
            </div>
            <StoreHeader menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />

            <section className="hero" aria-label="Introduction">
              <div className="hero__center">
                <div className="hero__content">
                  <p className="hero__badge">Herbal Skincare</p>
                  <div className="hero__line" aria-hidden="true" />
                  <h2 className="hero__title">Nature-powered care for your skin</h2>
                  <p className="hero__subtitle">
                    Discover gentle, plant-based formulations that nurture and protect. Pure ingredients, visible
                    results.
                  </p>
                </div>
                <div className="hero__scroll-hint" aria-hidden="true">
                  <span className="hero__scroll-text">Scroll to explore</span>
                  <span className="hero__scroll-icon" />
                </div>
              </div>
            </section>
          </div>

          <section className="store-shop-section" aria-label="Shop products">
            <div className="store-shop-layout-wrapper">
              <div className="app-container page-layout store-shop-layout">
                <h2 className="section-title">Shop all products</h2>

                {loading && products.length === 0 && (
                  <div className="product-list-loading">
                    <LoadingFallback message="Loading products…" />
                  </div>
                )}

                {error && products.length === 0 && (
                  <ErrorState message={error} retryLabel="Retry" onRetry={fetchProducts} retrying={loading} />
                )}

                {!loading && products.length > 0 && (
                  <>
                    <ul className="product-grid">
                      {products.map((p) => (
                        <li key={p._id} className="product-card">
                          <article className="product-card__inner">
                            <Link to={ROUTES.PRODUCT_DETAIL(p._id)} className="product-card__link">
                              <div className="product-card__img-wrap">
                                <span className="product-card__leaf" aria-hidden="true">🌿</span>
                                {p.category && <span className="product-card__badge">{p.category}</span>}
                                {p.images?.[0] ? (
                                  <img src={p.images[0]} alt={p.title} className="product-card__img" />
                                ) : (
                                  <div className="product-card__img-placeholder">No image</div>
                                )}
                              </div>
                              <div className="product-card__body">
                                <h3 className="product-card__title">{p.title}</h3>
                                {(p.ratings > 0 || (p.reviews?.length ?? 0) > 0) && (
                                  <div className="product-card__rating">
                                    <span className="product-card__rating-value">
                                      {p.reviews?.length
                                        ? (p.reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / p.reviews.length).toFixed(1)
                                        : (p.ratings ?? 0).toFixed(1)}
                                    </span>
                                    {p.reviews?.length ? (
                                      <span className="product-card__reviews-count">{p.reviews.length} Reviews</span>
                                    ) : null}
                                  </div>
                                )}
                                {(p.stock != null && p.stock <= 15 && p.stock > 0) && (
                                  <span className="product-card__stock-urgency">Only {p.stock} Left!</span>
                                )}
                                <p className="product-card__tagline">
                                  {p.description ? (p.description.slice(0, 56) + (p.description.length > 56 ? "…" : "")) : (p.category ? `For ${p.category}` : "Natural herbal care")}
                                </p>
                                <div className="product-card__price">
                                  {p.discountPrice != null && p.discountPrice < p.price ? (
                                    <>
                                      <span className="product-card__price-current">{formatPrice(p.discountPrice)}</span>
                                      <span className="product-card__price-old">{formatPrice(p.price)}</span>
                                    </>
                                  ) : (
                                    <span className="product-card__price-current">{formatPrice(p.price)}</span>
                                  )}
                                </div>
                              </div>
                            </Link>
                            <button
                              type="button"
                              className="product-card__cta product-card__cta--primary"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleAddToCartSafe(p);
                              }}
                              disabled={addingId === p._id}
                            >
                              {addingId === p._id ? "Adding…" : "Add to Cart"}
                            </button>
                          </article>
                        </li>
                      ))}
                    </ul>
                    {pagination && pagination.totalPages > 1 && (
                      <div className="pagination">
                        <button type="button" disabled={page <= 1} onClick={() => setPage((prev) => prev - 1)}>Previous</button>
                        <span className="pagination-info">Page {pagination.page} of {pagination.totalPages}</span>
                        <button type="button" disabled={page >= pagination.totalPages} onClick={() => setPage((prev) => prev + 1)}>Next</button>
                      </div>
                    )}
                  </>
                )}

                {!loading && !error && products.length === 0 && (
                  <div className="empty-state">
                    <p className="empty-state-msg">No products found.</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </>
      )}

      <StoreFooter />
    </div>
  );
}
