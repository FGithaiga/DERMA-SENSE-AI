
import { useState } from "react";
import {
  Search,
  ShoppingBag,
  Sparkles,
  AlertCircle,
  LoaderCircle,
  X,
  ExternalLink,
} from "lucide-react";

import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/Products.css";

const SKIN_TYPES = [
  { value: "normal", label: "Normal" },
  { value: "dry", label: "Dry" },
  { value: "oily", label: "Oily" },
  { value: "combination", label: "Combination" },
  {
    value: "combination_normal_oily",
    label: "Combination – Normal/Oily",
  },
  {
    value: "combination_dry_normal",
    label: "Combination – Dry/Normal",
  },
];

function parseList(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function Products() {
  const { token } = useAuth();

  const [skinType, setSkinType] = useState("");
  const [concerns, setConcerns] = useState("");
  const [excludedIngredients, setExcludedIngredients] = useState("");
  const [topN, setTopN] = useState("5");

  const [products, setProducts] = useState([]);
  const [disclaimer, setDisclaimer] = useState("");
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!skinType) {
      setError("Please select your skin type.");
      return;
    }

    setLoading(true);
    setError("");
    setProducts([]);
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
            skin_type: skinType,
            concerns: parseList(concerns),
            excluded_ingredients: parseList(excludedIngredients),
            top_n: Number(topN),
          }),
        },
        token
      );

      setProducts(result.recommendations || []);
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
  };

  const clearFilters = () => {
    setSkinType("");
    setConcerns("");
    setExcludedIngredients("");
    setTopN("5");
    setProducts([]);
    setDisclaimer("");
    setError("");
    setSearched(false);
  };

  return (
    <main className="products-page">
      <header className="products-header">
        <div className="products-heading">
          <span className="products-eyebrow">
            <Sparkles size={16} />
            PERSONALIZED SKINCARE
          </span>

          <h1>Product Recommendations</h1>

          <p>
            Discover skincare products selected according to your
            skin type and personal skincare concerns.
          </p>
        </div>
      </header>

      <section className="products-content">
        <div className="products-filter-card">
          <div className="products-card-heading">
            <div className="products-heading-icon">
              <Search size={21} />
            </div>

            <div>
              <h2>Find products for your skin</h2>
              <p>Tell us about your skin to get recommendations.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="products-form-group">
              <label htmlFor="skinType">Your skin type</label>

              <select
                id="skinType"
                value={skinType}
                onChange={(event) => setSkinType(event.target.value)}
                required
              >
                <option value="">Select your skin type</option>

                {SKIN_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="products-form-group">
              <label htmlFor="concerns">Skin concerns</label>

              <input
                id="concerns"
                type="text"
                value={concerns}
                onChange={(event) => setConcerns(event.target.value)}
                placeholder="e.g. acne, hyperpigmentation"
              />

              <small>
                Separate multiple concerns with commas.
              </small>
            </div>

            <div className="products-form-group">
              <label htmlFor="excludedIngredients">
                Ingredients to avoid
              </label>

              <input
                id="excludedIngredients"
                type="text"
                value={excludedIngredients}
                onChange={(event) =>
                  setExcludedIngredients(event.target.value)
                }
                placeholder="e.g. fragrance, alcohol"
              />

              <small>
                Products containing matching ingredients will be excluded.
              </small>
            </div>

            <div className="products-form-group">
              <label htmlFor="topN">
                Number of recommendations
              </label>

              <select
                id="topN"
                value={topN}
                onChange={(event) => setTopN(event.target.value)}
              >
                <option value="5">5 products</option>
                <option value="10">10 products</option>
                <option value="15">15 products</option>
                <option value="20">20 products</option>
              </select>
            </div>

            {error && (
              <div className="products-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="products-form-actions">
              <button
                type="submit"
                className="products-submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="products-spinner" size={18} />
                    Finding products...
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    Find Recommendations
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
        </div>

        <section className="products-results">
          <div className="products-results-heading">
            <div>
              <span className="products-section-label">
                YOUR MATCHES
              </span>

              <h2>Recommended for your skin</h2>
            </div>

            {searched && (
              <span className="products-count">
                {products.length}{" "}
                {products.length === 1 ? "product" : "products"}
              </span>
            )}
          </div>

          {!searched && !loading && (
            <div className="products-empty-state">
              <div className="products-empty-icon">
                <ShoppingBag size={30} />
              </div>

              <h3>Your recommendations will appear here</h3>

              <p>
                Select your skin type and provide your concerns
                to discover suitable skincare products.
              </p>
            </div>
          )}

          {loading && (
            <div className="products-loading">
              <LoaderCircle className="products-spinner" size={30} />
              <p>Finding products for your skin...</p>
            </div>
          )}

          {searched && !loading && products.length === 0 && (
            <div className="products-empty-state">
              <div className="products-empty-icon">
                <Search size={30} />
              </div>

              <h3>No matching products found</h3>

              <p>
                Try changing your selected concerns or excluded
                ingredients and search again.
              </p>
            </div>
          )}

          {products.length > 0 && (
            <div className="products-grid">
              {products.map((product) => (
                <article
                  className="recommended-product-card"
                  key={product.product_id}
                >
                  <div className="recommended-product-top">
                    <span className="recommended-product-category">
                      {product.category}
                    </span>

                    {product.demo_item && (
                      <span className="recommended-demo-label">
                        Demo item
                      </span>
                    )}
                  </div>

                  <div className="recommended-product-icon">
                    <ShoppingBag size={27} />
                  </div>

                  <p className="recommended-product-brand">
                    {product.brand}
                  </p>

                  <h3>{product.product}</h3>

                  <p className="recommended-product-description">
                    {product.description}
                  </p>

                  <div className="recommended-product-score">
                    <Sparkles size={16} />
                    Match score: {product.score}
                  </div>

                  <div className="recommended-product-details">
                    <h4>Why we recommend it</h4>

                    <ul>
                      {product.reasons.map((reason, index) => (
                        <li key={`${product.product_id}-reason-${index}`}>
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="recommended-product-details">
                    <h4>Ingredients</h4>

                    <div className="recommended-ingredients">
                      {product.ingredients.map((ingredient, index) => (
                        <span key={`${product.product_id}-ingredient-${index}`}>
                          {ingredient}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="recommended-product-footer">
                    <div>
                      <small>Price</small>
                      <strong>
                        {product.price_kes != null
                          ? `KES ${Number(product.price_kes).toLocaleString("en-KE")}`
                          : "Not provided"}
                      </strong>
                    </div>

                    <div>
                      <small>Retailer</small>
                      <strong>{product.retailer || "Not specified"}</strong>
                    </div>
                  </div>

                  {product.product_url && (
                    <a
                      href={product.product_url}
                      className="recommended-product-link"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>View Product</span>
                      <ExternalLink size={17} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}

          {searched && disclaimer && (
            <div className="products-disclaimer">
              <AlertCircle size={18} />
              <p>{disclaimer}</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default Products;
