
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LoaderCircle,
  Moon,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";

import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/Routine.css";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const CATEGORIES = [
  { value: "cleanser", label: "Cleanser" },
  { value: "toner", label: "Toner" },
  { value: "serum", label: "Serum" },
  { value: "treatment", label: "Treatment" },
  { value: "moisturizer", label: "Moisturizer" },
  { value: "sunscreen", label: "Sunscreen" },
  { value: "eye_cream", label: "Eye cream" },
  { value: "other", label: "Other" },
];

const FREQUENCIES = [
  { value: "unspecified", label: "Not specified" },
  { value: "daily", label: "Daily" },
  { value: "two_to_three_times_weekly", label: "2–3 times weekly" },
  { value: "weekly", label: "Weekly" },
  { value: "as_directed", label: "As directed by manufacturer" },
];

const EMPTY_FORM = {
  product_name: "",
  brand: "",
  category: "other",
  ingredients: "",
  usage_frequency: "unspecified",
  usage_time: "unspecified",
  scheduled_days: [],
  instructions: "",
  catalogue_product_id: "",
};

function getToday() {
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
  }).format(new Date());

  return DAYS.includes(today) ? today : "Monday";
}

function formatCategory(category) {
  return (
    CATEGORIES.find((item) => item.value === category)?.label ||
    category?.replaceAll("_", " ") ||
    "Other"
  );
}

function parseIngredients(value) {
  return value
    .split(",")
    .map((ingredient) => ingredient.trim())
    .filter(Boolean);
}

function Routine() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [weeklyRoutine, setWeeklyRoutine] = useState(null);
  const [products, setProducts] = useState([]);
  const [catalogue, setCatalogue] = useState([]);

  const [selectedDay, setSelectedDay] = useState(getToday);
  const [activePeriod, setActivePeriod] = useState("morning");

  const [loading, setLoading] = useState(true);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [productSource, setProductSource] = useState("manual");
  const [catalogueSearch, setCatalogueSearch] = useState("");

  const loadRoutine = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const [weeklyResult, productsResult] = await Promise.all([
        apiRequest("/api/v1/routine/weekly", {}, token),
        apiRequest("/api/v1/routine/products", {}, token),
      ]);

      setWeeklyRoutine(weeklyResult);
      setProducts(productsResult.products || []);
    } catch (requestError) {
      setError(
        requestError.message ||
          "Your skincare routine could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  const loadCatalogue = useCallback(async () => {
    if (!token) return;

    setCatalogueLoading(true);

    try {
      const result = await apiRequest(
        "/api/v1/routine/catalogue",
        {},
        token
      );

      setCatalogue(result.products || []);
    } catch (requestError) {
      setError(
        requestError.message ||
          "The product catalogue could not be loaded."
      );
    } finally {
      setCatalogueLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadRoutine();
    loadCatalogue();
  }, [loadRoutine, loadCatalogue]);

  const selectedDayData = useMemo(
    () =>
      weeklyRoutine?.days?.find(
        (day) => day.day_of_week === selectedDay
      ),
    [weeklyRoutine, selectedDay]
  );

  const currentItems =
    selectedDayData?.[activePeriod]?.items || [];

  const completedCount = currentItems.filter(
    (item) => item.completed
  ).length;

  const completionPercentage =
    currentItems.length > 0
      ? Math.round((completedCount / currentItems.length) * 100)
      : 0;

  const filteredCatalogue = catalogue.filter((product) => {
    const search = catalogueSearch.trim().toLowerCase();

    if (!search) return true;

    return (
      product.name?.toLowerCase().includes(search) ||
      product.brand?.toLowerCase().includes(search) ||
      product.category?.toLowerCase().includes(search)
    );
  });

  const openAddForm = () => {
    setEditingProduct(null);
    setForm({ ...EMPTY_FORM });
    setProductSource("manual");
    setCatalogueSearch("");
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);

    setForm({
      product_name: product.product_name || "",
      brand: product.brand || "",
      category: product.category || "other",
      ingredients: (product.ingredients || []).join(", "),
      usage_frequency: product.usage_frequency || "unspecified",
      usage_time: product.usage_time || "unspecified",
      scheduled_days: product.scheduled_days || [],
      instructions: product.instructions || "",
      catalogue_product_id: product.catalogue_product_id || "",
    });

    setProductSource(
      product.catalogue_product_id ? "catalogue" : "manual"
    );

    setCatalogueSearch("");
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingProduct(null);
    setForm({ ...EMPTY_FORM });
    setError("");
  };

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const selectCatalogueProduct = (product) => {
    setForm((previous) => ({
      ...previous,
      product_name: product.name || "",
      brand: product.brand || "",
      category: product.category || "other",
      ingredients: (product.ingredients || []).join(", "),
      catalogue_product_id: product.product_id || "",
    }));
  };

  const toggleDay = (day) => {
    setForm((previous) => {
      const selected = previous.scheduled_days.includes(day);

      return {
        ...previous,
        scheduled_days: selected
          ? previous.scheduled_days.filter((item) => item !== day)
          : [...previous.scheduled_days, day],
      };
    });
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();

    if (form.product_name.trim().length < 2) {
      setError("Enter a product name with at least 2 characters.");
      return;
    }

    const payload = {
      product_name: form.product_name.trim(),
      brand: form.brand.trim() || null,
      category: form.category,
      ingredients: parseIngredients(form.ingredients),
      usage_frequency: form.usage_frequency,
      usage_time: form.usage_time,
      scheduled_days: form.scheduled_days,
      instructions: form.instructions.trim(),
      catalogue_product_id: form.catalogue_product_id || null,
    };

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingProduct) {
        await apiRequest(
          `/api/v1/routine/products/${editingProduct.id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          },
          token
        );

        setSuccess("Your product has been updated.");
      } else {
        await apiRequest(
          "/api/v1/routine/products",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          },
          token
        );

        setSuccess("Your product has been added to your collection.");
      }

      setShowForm(false);
      setEditingProduct(null);
      setForm({ ...EMPTY_FORM });

      await loadRoutine();
    } catch (requestError) {
      setError(
        requestError.message ||
          "The product could not be saved. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCompletion = async (item) => {
    setError("");
    setSuccess("");

    const newCompletedState = !item.completed;

    try {
      await apiRequest(
        "/api/v1/routine/completion",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            product_id: item.product_id,
            day_of_week: selectedDay,
            period: activePeriod,
            completed: newCompletedState,
          }),
        },
        token
      );

      setWeeklyRoutine((previous) => ({
        ...previous,
        days: previous.days.map((day) => {
          if (day.day_of_week !== selectedDay) return day;

          return {
            ...day,
            [activePeriod]: {
              ...day[activePeriod],
              items: day[activePeriod].items.map((product) =>
                product.product_id === item.product_id
                  ? {
                      ...product,
                      completed: newCompletedState,
                    }
                  : product
              ),
            },
          };
        }),
      }));
    } catch (requestError) {
      setError(
        requestError.message ||
          "Completion could not be saved. Please try again."
      );
    }
  };

  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Remove "${product.product_name}" from your product collection and routine?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(
        `/api/v1/routine/products/${product.id}`,
        {
          method: "DELETE",
        },
        token
      );

      setSuccess("The product has been removed.");
      await loadRoutine();
    } catch (requestError) {
      setError(
        requestError.message ||
          "The product could not be removed."
      );
    }
  };

  const moveDay = (direction) => {
    const index = DAYS.indexOf(selectedDay);
    const nextIndex =
      (index + direction + DAYS.length) % DAYS.length;

    setSelectedDay(DAYS[nextIndex]);
  };

  return (
    <main className="routine-page">
      <header className="routine-header">
        <div className="routine-heading">
          <button
            type="button"
            className="routine-refresh-button"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <span className="routine-eyebrow">
            <Sparkles size={16} />
            YOUR PERSONAL SKINCARE PLAN
          </span>

          <h1>My Skincare Routine</h1>

          <p>
            Organise the products you use throughout the week and
            keep track of your morning and evening routine.
          </p>
        </div>

        <button
          type="button"
          className="routine-add-button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Product
        </button>
      </header>

      {error && (
        <div
          className="routine-alert routine-alert-error"
          role="alert"
        >
          <AlertCircle size={19} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div
          className="routine-alert routine-alert-success"
          role="status"
        >
          <CheckCircle2 size={19} />
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="routine-loading">
          <LoaderCircle
            className="routine-spinner"
            size={32}
          />
          <p>Loading your weekly routine...</p>
        </div>
      ) : (
        <>
          <section className="routine-overview">
            <div className="routine-overview-card">
              <div className="routine-overview-icon">
                <ShoppingBag size={21} />
              </div>

              <div>
                <strong>{products.length}</strong>
                <span>Products in your collection</span>
              </div>
            </div>

            <div className="routine-overview-card">
              <div className="routine-overview-icon">
                <CalendarDays size={21} />
              </div>

              <div>
                <strong>{weeklyRoutine?.days?.length || 0}</strong>
                <span>Days in your weekly planner</span>
              </div>
            </div>

            <div className="routine-overview-card">
              <div className="routine-overview-icon">
                <CheckCircle2 size={21} />
              </div>

              <div>
                <strong>
                  {
                    products.filter(
                      (product) =>
                        product.scheduled_days?.length > 0 &&
                        product.usage_time !== "unspecified"
                    ).length
                  }
                </strong>

                <span>Scheduled products</span>
              </div>
            </div>
          </section>

          <section className="routine-planner">
            <div className="routine-planner-heading">
              <div>
                <span className="routine-section-label">
                  WEEKLY PLANNER
                </span>

                <h2>Your skincare schedule</h2>

                <p>
                  Select a day to see its assigned products.
                </p>
              </div>

              <button
                type="button"
                className="routine-refresh-button"
                onClick={loadRoutine}
                title="Refresh routine"
              >
                <RefreshCw size={17} />
                Refresh
              </button>
            </div>

            <div className="routine-day-selector">
              <button
                type="button"
                className="routine-day-arrow"
                onClick={() => moveDay(-1)}
                aria-label="Previous day"
              >
                <ChevronLeft size={19} />
              </button>

              {DAYS.map((day) => (
                <button
                  type="button"
                  key={day}
                  className={`routine-day-button ${
                    selectedDay === day ? "active" : ""
                  }`}
                  onClick={() => setSelectedDay(day)}
                >
                  <span>{day.slice(0, 3)}</span>

                  {selectedDay === day && (
                    <span className="routine-day-indicator" />
                  )}
                </button>
              ))}

              <button
                type="button"
                className="routine-day-arrow"
                onClick={() => moveDay(1)}
                aria-label="Next day"
              >
                <ChevronRight size={19} />
              </button>
            </div>

            <div className="routine-selected-date">
              <div>
                <CalendarDays size={19} />
                <strong>{selectedDay}</strong>

                {selectedDay === getToday() && (
                  <span className="routine-today-label">
                    Today
                  </span>
                )}
              </div>
            </div>

            <div className="routine-period-tabs">
              <button
                type="button"
                className={`routine-period-tab morning ${
                  activePeriod === "morning" ? "active" : ""
                }`}
                onClick={() => setActivePeriod("morning")}
              >
                <Sun size={19} />
                Morning

                <span>
                  {selectedDayData?.morning?.items?.length || 0}
                </span>
              </button>

              <button
                type="button"
                className={`routine-period-tab evening ${
                  activePeriod === "evening" ? "active" : ""
                }`}
                onClick={() => setActivePeriod("evening")}
              >
                <Moon size={19} />
                Evening

                <span>
                  {selectedDayData?.evening?.items?.length || 0}
                </span>
              </button>
            </div>

            <div className="routine-progress">
              <div className="routine-progress-heading">
                <span>
                  {activePeriod === "morning"
                    ? "Morning progress"
                    : "Evening progress"}
                </span>

                <strong>
                  {completedCount} of {currentItems.length} completed
                </strong>
              </div>

              <div
                className="routine-progress-track"
                role="progressbar"
                aria-valuenow={completionPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Routine completion"
              >
                <div
                  className="routine-progress-fill"
                  style={{
                    width: `${completionPercentage}%`,
                  }}
                />
              </div>
            </div>

            {currentItems.length === 0 ? (
              <div className="routine-empty-state">
                <div className="routine-empty-icon">
                  {activePeriod === "morning" ? (
                    <Sun size={27} />
                  ) : (
                    <Moon size={27} />
                  )}
                </div>

                <h3>No products scheduled</h3>

                <p>
                  You haven't assigned any products to your{" "}
                  {activePeriod} routine for {selectedDay}.
                </p>

                <button
                  type="button"
                  className="routine-empty-button"
                  onClick={openAddForm}
                >
                  <Plus size={17} />
                  Add a product
                </button>
              </div>
            ) : (
              <div className="routine-items">
                {currentItems.map((item, index) => (
                  <article
                    className={`routine-item ${
                      item.completed ? "completed" : ""
                    }`}
                    key={`${item.product_id}-${selectedDay}-${activePeriod}`}
                  >
                    <button
                      type="button"
                      className={`routine-check-button ${
                        item.completed ? "checked" : ""
                      }`}
                      onClick={() => handleCompletion(item)}
                      aria-label={
                        item.completed
                          ? `Mark ${item.product_name} as incomplete`
                          : `Mark ${item.product_name} as complete`
                      }
                    >
                      {item.completed && <Check size={17} />}
                    </button>

                    <div className="routine-item-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="routine-item-details">
                      <span className="routine-item-category">
                        {formatCategory(item.category)}
                      </span>

                      <h3>{item.product_name}</h3>

                      {item.brand && (
                        <p className="routine-item-brand">
                          {item.brand}
                        </p>
                      )}

                      {item.instructions && (
                        <p className="routine-item-instructions">
                          {item.instructions}
                        </p>
                      )}
                    </div>

                    <span
                      className={`routine-item-status ${
                        item.completed ? "done" : ""
                      }`}
                    >
                      {item.completed ? "Completed" : "Pending"}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="routine-products-section">
            <div className="routine-products-heading">
              <div>
                <span className="routine-section-label">
                  YOUR COLLECTION
                </span>

                <h2>My skincare products</h2>

                <p>
                  Manage the products and brands included in your
                  personal routine.
                </p>
              </div>

              <button
                type="button"
                className="routine-secondary-add"
                onClick={openAddForm}
              >
                <Plus size={17} />
                Add product
              </button>
            </div>

            {products.length === 0 ? (
              <div className="routine-empty-collection">
                <ShoppingBag size={30} />

                <h3>Your collection is empty</h3>

                <p>
                  Add products from the catalogue or enter the exact
                  products you already use.
                </p>

                <button
                  type="button"
                  className="routine-add-button"
                  onClick={openAddForm}
                >
                  <Plus size={17} />
                  Add your first product
                </button>
              </div>
            ) : (
              <div className="routine-products-grid">
                {products.map((product) => (
                  <article
                    className="routine-product-card"
                    key={product.id}
                  >
                    <div className="routine-product-card-top">
                      <span className="routine-product-category">
                        {formatCategory(product.category)}
                      </span>

                      <div className="routine-product-actions">
                        <button
                          type="button"
                          onClick={() => openEditForm(product)}
                          title="Edit product"
                          aria-label={`Edit ${product.product_name}`}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product)}
                          title="Remove product"
                          aria-label={`Remove ${product.product_name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="routine-product-icon">
                      <ShoppingBag size={23} />
                    </div>

                    {product.brand && (
                      <p className="routine-product-brand">
                        {product.brand}
                      </p>
                    )}

                    <h3>{product.product_name}</h3>

                    <div className="routine-product-meta">
                      <span>
                        <Clock3 size={14} />

                        {product.usage_time === "both"
                          ? "Morning & evening"
                          : product.usage_time === "unspecified"
                          ? "Period not set"
                          : product.usage_time}
                      </span>
                    </div>

                    <div className="routine-product-days">
                      {product.scheduled_days?.length ? (
                        product.scheduled_days.map((day) => (
                          <span key={day}>
                            {day.slice(0, 3)}
                          </span>
                        ))
                      ) : (
                        <span className="routine-unscheduled">
                          Not scheduled
                        </span>
                      )}
                    </div>

                    {product.instructions && (
                      <p className="routine-product-instructions">
                        {product.instructions}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          {weeklyRoutine?.unscheduled_products?.length > 0 && (
            <section className="routine-unscheduled-section">
              <div className="routine-unscheduled-heading">
                <AlertCircle size={19} />

                <div>
                  <h2>Products awaiting a schedule</h2>

                  <p>
                    These products are saved in your collection but
                    have not been assigned a complete weekly schedule.
                  </p>
                </div>
              </div>

              <div className="routine-unscheduled-list">
                {weeklyRoutine.unscheduled_products.map((product) => (
                  <div
                    className="routine-unscheduled-product"
                    key={product.id}
                  >
                    <div>
                      <strong>{product.product_name}</strong>

                      <span>
                        {product.brand || "Brand not specified"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEditForm(product)}
                    >
                      Set schedule
                      <ChevronRight size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="routine-disclaimer">
            <AlertCircle size={19} />

            <p>
              {weeklyRoutine?.disclaimer ||
                "Your routine is a personal product planner, not a medical recommendation. Follow the manufacturer's instructions. Ingredient compatibility and skincare safety are not guaranteed."}
            </p>
          </div>
        </>
      )}

      {showForm && (
        <div
          className="routine-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <section
            className="routine-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="routine-modal-title"
          >
            <div className="routine-modal-header">
              <div>
                <span className="routine-section-label">
                  PRODUCT COLLECTION
                </span>

                <h2 id="routine-modal-title">
                  {editingProduct ? "Edit product" : "Add a product"}
                </h2>

                <p>
                  Enter your product details. You can set your
                  schedule now or do it later.
                </p>
              </div>

              <button
                type="button"
                className="routine-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form
              className="routine-form"
              onSubmit={handleSaveProduct}
            >
              {!editingProduct && (
                <div className="routine-source-selector">
                  <button
                    type="button"
                    className={
                      productSource === "manual" ? "active" : ""
                    }
                    onClick={() => setProductSource("manual")}
                  >
                    <Pencil size={16} />
                    Enter manually
                  </button>

                  <button
                    type="button"
                    className={
                      productSource === "catalogue" ? "active" : ""
                    }
                    onClick={() => setProductSource("catalogue")}
                  >
                    <ShoppingBag size={16} />
                    Choose catalogue product
                  </button>
                </div>
              )}

              {productSource === "catalogue" && !editingProduct && (
                <div className="routine-catalogue-picker">
                  <label htmlFor="catalogueSearch">
                    Search catalogue
                  </label>

                  <div className="routine-catalogue-search">
                    <Search size={17} />

                    <input
                      id="catalogueSearch"
                      value={catalogueSearch}
                      onChange={(event) =>
                        setCatalogueSearch(event.target.value)
                      }
                      placeholder="Search by product, brand or category"
                    />
                  </div>

                  {catalogueLoading ? (
                    <p className="routine-catalogue-loading">
                      <LoaderCircle
                        className="routine-spinner"
                        size={17}
                      />
                      Loading catalogue...
                    </p>
                  ) : (
                    <div className="routine-catalogue-list">
                      {filteredCatalogue.length === 0 ? (
                        <p className="routine-catalogue-empty">
                          No catalogue products match your search.
                        </p>
                      ) : (
                        filteredCatalogue.map((product) => (
                          <button
                            type="button"
                            key={product.product_id}
                            className={`routine-catalogue-option ${
                              form.catalogue_product_id ===
                              product.product_id
                                ? "selected"
                                : ""
                            }`}
                            onClick={() =>
                              selectCatalogueProduct(product)
                            }
                          >
                            <div>
                              <strong>{product.name}</strong>

                              <span>
                                {product.brand} ·{" "}
                                {formatCategory(product.category)}
                              </span>
                            </div>

                            {form.catalogue_product_id ===
                              product.product_id && (
                              <CheckCircle2 size={19} />
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  )}

                  <p className="routine-form-hint">
                    You can still edit the populated details below.
                  </p>
                </div>
              )}

              <div className="routine-form-grid">
                <div className="routine-form-group routine-form-full">
                  <label htmlFor="routineProductName">
                    Product name *
                  </label>

                  <input
                    id="routineProductName"
                    value={form.product_name}
                    onChange={(event) =>
                      updateField("product_name", event.target.value)
                    }
                    placeholder="Enter the exact product name"
                    minLength={2}
                    maxLength={200}
                    required
                  />
                </div>

                <div className="routine-form-group">
                  <label htmlFor="routineBrand">
                    Brand
                  </label>

                  <input
                    id="routineBrand"
                    value={form.brand}
                    onChange={(event) =>
                      updateField("brand", event.target.value)
                    }
                    placeholder="e.g. CeraVe, Nivea, The Ordinary"
                    maxLength={120}
                  />
                </div>

                <div className="routine-form-group">
                  <label htmlFor="routineCategory">
                    Category *
                  </label>

                  <select
                    id="routineCategory"
                    value={form.category}
                    onChange={(event) =>
                      updateField("category", event.target.value)
                    }
                    required
                  >
                    {CATEGORIES.map((category) => (
                      <option
                        key={category.value}
                        value={category.value}
                      >
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="routine-form-group routine-form-full">
                  <label htmlFor="routineIngredients">
                    Ingredients
                  </label>

                  <input
                    id="routineIngredients"
                    value={form.ingredients}
                    onChange={(event) =>
                      updateField("ingredients", event.target.value)
                    }
                    placeholder="Separate ingredients with commas"
                  />

                  <small>
                    Optional. Enter ingredients from your product
                    packaging if you have them available.
                  </small>
                </div>

                <div className="routine-form-group">
                  <label htmlFor="routineFrequency">
                    Usage frequency
                  </label>

                  <select
                    id="routineFrequency"
                    value={form.usage_frequency}
                    onChange={(event) =>
                      updateField(
                        "usage_frequency",
                        event.target.value
                      )
                    }
                  >
                    {FREQUENCIES.map((frequency) => (
                      <option
                        key={frequency.value}
                        value={frequency.value}
                      >
                        {frequency.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="routine-form-group">
                  <label htmlFor="routinePeriod">
                    When do you use it?
                  </label>

                  <select
                    id="routinePeriod"
                    value={form.usage_time}
                    onChange={(event) =>
                      updateField("usage_time", event.target.value)
                    }
                  >
                    <option value="unspecified">
                      Not specified
                    </option>
                    <option value="morning">Morning</option>
                    <option value="evening">Evening</option>
                    <option value="both">
                      Morning and evening
                    </option>
                  </select>
                </div>

                <div className="routine-form-group routine-form-full">
                  <label>
                    Which days do you use this product?
                  </label>

                  <div className="routine-weekday-options">
                    {DAYS.map((day) => (
                      <label
                        key={day}
                        className={
                          form.scheduled_days.includes(day)
                            ? "selected"
                            : ""
                        }
                      >
                        <input
                          type="checkbox"
                          checked={form.scheduled_days.includes(day)}
                          onChange={() => toggleDay(day)}
                        />

                        <span>{day.slice(0, 3)}</span>
                      </label>
                    ))}
                  </div>

                  <small>
                    Optional. Select the days you actually use this
                    product. Leave this blank and set your schedule
                    later if you prefer.
                  </small>
                </div>

                <div className="routine-form-group routine-form-full">
                  <label htmlFor="routineInstructions">
                    Your product instructions
                  </label>

                  <textarea
                    id="routineInstructions"
                    value={form.instructions}
                    onChange={(event) =>
                      updateField("instructions", event.target.value)
                    }
                    placeholder="Record the manufacturer's instructions or your own notes..."
                    rows={3}
                    maxLength={1000}
                  />
                </div>
              </div>

              {error && (
                <div className="routine-alert routine-alert-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="routine-form-actions">
                <button
                  type="button"
                  className="routine-cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="routine-save-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle
                        className="routine-spinner"
                        size={17}
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check size={17} />
                      {editingProduct
                        ? "Save changes"
                        : "Add to my collection"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default Routine;
