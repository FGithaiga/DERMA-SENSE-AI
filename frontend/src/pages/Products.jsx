
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  ShoppingBag,
  Sparkles,
  AlertCircle,
  LoaderCircle,
  X,
  Info,
  ThumbsUp,
  ChevronLeft,
} from "lucide-react";

import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/Products.css";

/* =========================================================
   PASTEL SKINCARE HERO ILLUSTRATION
   ========================================================= */

function SkincareIllustration() {
  return (
    <svg
      className="products-skincare-illustration"
      viewBox="0 0 380 190"
      role="img"
      aria-label="Pastel skincare bottles, cream jar and botanical leaves"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Botanical leaves - left */}
      <g fill="none" stroke="#789B79" strokeWidth="2.2" strokeLinecap="round">
        <path d="M18 183 Q34 143 69 116" />
        <path d="M31 163 Q10 145 13 127 Q34 131 31 163Z" fill="#A8C9A4" stroke="none" />
        <path d="M43 148 Q42 121 61 108 Q69 131 43 148Z" fill="#C0D9B9" stroke="none" />
        <path d="M25 174 Q49 159 65 165 Q49 185 25 174Z" fill="#91B995" stroke="none" />
        <path d="M52 135 Q50 111 74 98 Q78 123 52 135Z" fill="#B5D1AD" stroke="none" />
        <path d="M31 163 L13 127 M43 148 L61 108 M25 174 L65 165" />
      </g>

      {/* Botanical leaves - right */}
      <g fill="none" stroke="#789B79" strokeWidth="2.2" strokeLinecap="round">
        <path d="M357 184 Q341 144 310 119" />
        <path d="M346 162 Q369 143 366 126 Q344 130 346 162Z" fill="#A8C9A4" stroke="none" />
        <path d="M334 147 Q335 120 315 109 Q308 132 334 147Z" fill="#C0D9B9" stroke="none" />
        <path d="M351 175 Q327 158 311 166 Q328 185 351 175Z" fill="#91B995" stroke="none" />
        <path d="M324 135 Q326 110 302 99 Q298 124 324 135Z" fill="#B5D1AD" stroke="none" />
        <path d="M346 162 L366 126 M334 147 L315 109 M351 175 L311 166" />
      </g>

      {/* Soft decorative ground shadow */}
      <ellipse cx="190" cy="174" rx="151" ry="9" fill="#DCCCF0" opacity="0.65" />

      {/* Tall lotion bottle - rear left */}
      <g>
        <rect x="85" y="38" width="57" height="128" rx="12" fill="#BDB0E8" />
        <rect x="98" y="20" width="31" height="22" rx="5" fill="#9B8BCF" />
        <rect x="104" y="12" width="19" height="9" rx="3" fill="#8574BC" />
        <rect x="94" y="70" width="39" height="57" rx="5" fill="#EDE9FA" opacity="0.9" />
        <path d="M105 86 H122 M101 94 H126 M105 102 H122" stroke="#A89ACF" strokeWidth="2" strokeLinecap="round" />
        <path d="M105 110 H122" stroke="#A89ACF" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Pump bottle - rear center */}
      <g>
        <rect x="155" y="48" width="62" height="118" rx="13" fill="#F8F7FD" stroke="#D7CFF0" strokeWidth="1.5" />
        <rect x="170" y="30" width="32" height="21" rx="5" fill="#A99BD6" />
        <path d="M185 30 V19 H212 Q218 19 218 24 Q218 28 212 28 H185" fill="#8879BE" />
        <rect x="165" y="82" width="42" height="43" rx="6" fill="#E7E1F7" />
        <path d="M175 96 H197 M175 103 H197 M180 111 H192" stroke="#A99BD6" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Dropper serum bottle - rear right */}
      <g>
        <rect x="244" y="57" width="48" height="109" rx="10" fill="#C9C1EC" />
        <rect x="255" y="40" width="26" height="19" rx="4" fill="#8D80C1" />
        <rect x="261" y="25" width="14" height="17" rx="5" fill="#B8ACDF" />
        <rect x="265" y="17" width="6" height="12" rx="3" fill="#8D80C1" />
        <rect x="252" y="91" width="32" height="36" rx="5" fill="#F4F0FC" />
        <path d="M259 104 H277 M259 111 H277" stroke="#A99BCF" strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* Squeeze tube - front left */}
      <g>
        <path d="M48 74 Q48 67 56 65 L91 65 Q99 67 99 75 L93 151 Q92 160 83 160 H65 Q56 160 55 151Z" fill="#F8F7FC" stroke="#D6CDEB" strokeWidth="1.5" />
        <path d="M58 70 H89 L85 85 H61Z" fill="#DCD5F1" />
        <path d="M65 91 H84 M64 99 H84 M68 107 H81" stroke="#A99BCF" strokeWidth="2" strokeLinecap="round" />
        <rect x="65" y="159" width="19" height="8" rx="3" fill="#A99BCF" />
      </g>

      {/* Cream jar - front right */}
      <g>
        <rect x="286" y="117" width="58" height="48" rx="11" fill="#F9F7FD" stroke="#D9D0EF" strokeWidth="1.5" />
        <rect x="283" y="108" width="64" height="15" rx="6" fill="#B7A9E0" />
        <path d="M298 137 H332 M302 144 H328" stroke="#B4A6D9" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Small decorative leaves around products */}
      <g fill="#A9C9A3">
        <ellipse cx="146" cy="153" rx="6" ry="13" transform="rotate(-35 146 153)" />
        <ellipse cx="228" cy="151" rx="6" ry="13" transform="rotate(35 228 151)" />
        <ellipse cx="237" cy="164" rx="5" ry="10" transform="rotate(-28 237 164)" />
      </g>

      {/* Tiny decorative sparkles */}
      <g fill="#A18ACB">
        <path d="M35 48 L38 57 L47 60 L38 63 L35 72 L32 63 L23 60 L32 57Z" />
        <path d="M325 37 L327 43 L333 45 L327 47 L325 53 L323 47 L317 45 L323 43Z" />
        <circle cx="71" cy="34" r="2.5" />
        <circle cx="302" cy="76" r="2.5" />
      </g>
    </svg>
  );
}

/* =========================================================
   HELPERS
   ========================================================= */

function parseList(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/* =========================================================
   PRODUCT RECOMMENDATIONS PAGE
   ========================================================= */

function Products() {
  const navigate = useNavigate();

  const {
    token,
    authLoading,
    isAuthenticated,
  } = useAuth();

  const [excludedIngredients, setExcludedIngredients] = useState("");
  const [products, setProducts] = useState([]);
  const [skinType, setSkinType] = useState("");
  const [disclaimer, setDisclaimer] = useState("");

  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchRecommendations = useCallback(
    async (ingredients = []) => {
      if (!token) return;

      setLoading(true);
      setError("");
      setProducts([]);
      setSkinType("");
      setDisclaimer("");
      setSearched(false);

      try {
        const result = await apiRequest(
          "/api/v1/products/recommend",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              excluded_ingredients: ingredients,
            }),
          },
          token
        );

        setProducts(result.recommendations || []);
        setSkinType(result.skin_type || "");
        setDisclaimer(result.disclaimer || "");
        setSearched(true);
      } catch (requestError) {
        setError(
          requestError.message ||
            "We could not generate product recommendations. Please try again."
        );
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !token) {
      setError("Please log in to view your product recommendations.");
      return;
    }

    fetchRecommendations([]);
  }, [
    authLoading,
    isAuthenticated,
    token,
    fetchRecommendations,
  ]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    await fetchRecommendations(
      parseList(excludedIngredients)
    );
  };

  const clearFilters = () => {
    setExcludedIngredients("");
    fetchRecommendations([]);
  };

  const formattedSkinType = skinType
    ? skinType.replaceAll("_", " ")
    : "";

  return (
    <main className="products-page">

      {/* BACK TO DASHBOARD */}
      <div className="products-back-navigation">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
        >
          <ChevronLeft size={19} />
          Back to Dashboard
        </button>
      </div>

      {/* HERO BANNER */}
      <header className="products-hero">

        <div className="products-hero-icon">
          <ShoppingBag size={43} strokeWidth={1.8} />
        </div>

        <div className="products-hero-content">
          <span className="products-eyebrow">
            PERSONALIZED SKINCARE
          </span>

          <h1>Product Recommendations</h1>

          <p>
            Discover branded skincare products selected using
            your latest saved skin assessment and skincare concerns.
          </p>
        </div>

        {/* PASTEL SKINCARE ILLUSTRATION */}
        <div
          className="products-hero-decoration"
          aria-hidden="true"
        >
          <SkincareIllustration />
        </div>

      </header>

      {/* FILTER PANEL */}
      <section className="products-filter-card">

        <div className="products-filter-intro">
          <h2>Customize your recommendations</h2>

          <p>
            Your saved skin assessment is used automatically.
            You can optionally exclude ingredients from your
            recommendations.
          </p>
        </div>

        <form
          className="products-filter-form"
          onSubmit={handleSubmit}
        >
          <div className="products-form-group">
            <label htmlFor="excludedIngredients">
              Ingredients to avoid
              <Info size={14} />
            </label>

            <input
              id="excludedIngredients"
              type="text"
              value={excludedIngredients}
              onChange={(event) =>
                setExcludedIngredients(event.target.value)
              }
              placeholder="e.g. fragrance, alcohol..."
            />

            <small>
              Separate multiple ingredients with commas.
            </small>
          </div>

          <div className="products-form-actions">
            <button
              type="submit"
              className="products-submit-button"
              disabled={
                loading ||
                authLoading ||
                !isAuthenticated
              }
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={17}
                    className="products-spinner"
                  />
                  Finding products...
                </>
              ) : (
                <>
                  <Search size={17} />
                  Update Recommendations
                </>
              )}
            </button>

            <button
              type="button"
              className="products-clear-button"
              onClick={clearFilters}
              disabled={loading}
            >
              <X size={17} />
              Clear
            </button>
          </div>
        </form>
      </section>

      {/* ERROR */}
      {error && (
        <div className="products-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* RESULTS */}
      <section className="products-results">

        <div className="products-results-banner">
          <div className="products-results-label">
            <Sparkles size={22} />
            <span>YOUR MATCHES</span>
          </div>

          <div className="products-results-meta">
            {skinType && (
              <>
                <span className="products-personalized-text">
                  Personalized using your latest saved skin assessment:
                </span>

                <span className="products-skin-badge">
                  {formattedSkinType}
                </span>
              </>
            )}

            {searched && (
              <span className="products-count">
                {products.length}{" "}
                {products.length === 1 ? "product" : "products"}
              </span>
            )}
          </div>
        </div>

        <div className="products-results-heading">
          <ThumbsUp size={25} />
          <h2>Recommended for your skin</h2>
        </div>

        {!searched && !loading && !error && (
          <div className="products-empty-state">
            <ShoppingBag size={34} />

            <h3>Your recommendations will appear here</h3>

            <p>
              Your personalized skincare products will load automatically.
            </p>
          </div>
        )}

        {loading && (
          <div className="products-loading">
            <LoaderCircle
              size={32}
              className="products-spinner"
            />

            <p>Finding products for your skin...</p>
          </div>
        )}

        {searched && !loading && products.length === 0 && (
          <div className="products-empty-state">
            <Search size={34} />

            <h3>No matching products found</h3>

            <p>
              Try changing your excluded ingredients and update
              your recommendations.
            </p>
          </div>
        )}

        {/* PRODUCT CARDS */}
        {products.length > 0 && (
          <div className="products-grid">
            {products.map((product) => {
              const hasPrice =
                product.price_kes !== null &&
                product.price_kes !== undefined &&
                product.price_kes !== "";

              const hasRetailer =
                typeof product.retailer === "string" &&
                product.retailer.trim() !== "" &&
                product.retailer.toLowerCase() !== "not specified";

              return (
                <article
                  className="recommended-product-card"
                  key={product.product_id}
                >

                  {/* CATEGORY AND MATCH SCORE */}
                  <div className="recommended-product-top">
                    <span className="recommended-product-category">
                      {product.category}
                    </span>

                    <span className="recommended-product-score">
                      <Sparkles size={13} />
                      Match score: {product.score}
                    </span>
                  </div>

                  {/* IMAGE AND PRODUCT DETAILS */}
                  <div className="recommended-product-main">
                    <div className="recommended-product-image">
                      <div className="recommended-product-image-fallback">
                        <ShoppingBag size={32} />
                      </div>

                      {product.image_url && (
                        <img
                          src={product.image_url}
                          alt={`${product.brand} ${product.product}`}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>

                    <div className="recommended-product-information">
                      <p className="recommended-product-brand">
                        {product.brand}
                      </p>

                      <h3>{product.product}</h3>

                      <p className="recommended-product-description">
                        {product.description}
                      </p>

                      {product.demo_item && (
                        <span className="recommended-demo-label">
                          Demo item
                        </span>
                      )}
                    </div>
                  </div>

                  {/* REASONS AND INGREDIENTS */}
                  <div className="recommended-product-highlights">

                    <div className="recommended-reasons">
                      <h4>
                        <span>✓</span>
                        Why we recommend it:
                      </h4>

                      <ul>
                        {(product.reasons || []).map(
                          (reason, index) => (
                            <li
                              key={`${product.product_id}-reason-${index}`}
                            >
                              {reason}
                            </li>
                          )
                        )}
                      </ul>
                    </div>

                    <div className="recommended-ingredients-section">
                      <h4>Key ingredients:</h4>

                      <div className="recommended-ingredients">
                        {(product.ingredients || []).map(
                          (ingredient, index) => (
                            <span
                              key={`${product.product_id}-ingredient-${index}`}
                            >
                              {ingredient}
                            </span>
                          )
                        )}
                      </div>
                    </div>

                  </div>

                  {/* PRICE AND RETAILER - ONLY WHEN AVAILABLE */}
                  {(hasPrice || hasRetailer) && (
                    <div className="recommended-product-footer">

                      {hasPrice && (
                        <div>
                          <small>Price</small>

                          <strong>
                            KES{" "}
                            {Number(
                              product.price_kes
                            ).toLocaleString("en-KE")}
                          </strong>
                        </div>
                      )}

                      {hasRetailer && (
                        <div>
                          <small>Retailer</small>
                          <strong>{product.retailer}</strong>
                        </div>
                      )}

                    </div>
                  )}

                </article>
              );
            })}
          </div>
        )}

        {/* DISCLAIMER */}
        {searched && disclaimer && (
          <div className="products-disclaimer">
            <AlertCircle size={19} />
            <p>{disclaimer}</p>
          </div>
        )}

      </section>
    </main>
  );
}

export default Products;
