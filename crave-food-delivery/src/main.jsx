import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  Heart,
  HelpCircle,
  Leaf,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  TicketPercent,
  Trash2,
  Truck,
  UserRound,
  Utensils,
  X,
} from "lucide-react";
import "./styles.css";

const photo = (id, width = 700) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
const images = {
  pizza: photo("photo-1513104890138-7c749659a591"),
  burger: photo("photo-1568901346375-23c9450c58cd"),
  biryani: photo("photo-1642821373181-696a54913e93"),
  healthy: photo("photo-1512621776951-a57141f2eefd"),
  chinese: photo("photo-1585032226651-759b368d7246"),
  dessert: photo("photo-1578985545062-69928b1d9587"),
  indian: photo("photo-1603894584373-5ac82b2ae398"),
  sushi: photo("photo-1579871494447-9811cf80d66c"),
};
const cuisines = [
  { name: "All", image: images.indian },
  { name: "Pizza", image: images.pizza },
  { name: "Burgers", image: images.burger },
  { name: "Biryani", image: images.biryani },
  { name: "Healthy", image: images.healthy },
  { name: "Chinese", image: images.chinese },
  { name: "Desserts", image: images.dessert },
  { name: "North Indian", image: images.indian },
  { name: "Sushi", image: images.sushi },
];
const restaurants = [
  {
    id: 1,
    name: "Oven Story Pizza",
    cuisine: "Pizza",
    tags: "Pizzas, Italian, Fast Food",
    image: images.pizza,
    rating: 4.6,
    time: 25,
    price: 300,
    offer: "50% OFF up to ₹150",
    label: "Bestseller",
    veg: true,
    menu: [
      {
        name: "Classic Margherita",
        price: 249,
        description: "Fresh mozzarella, basil and our signature tomato sauce.",
        veg: true,
      },
      {
        name: "Farmhouse Supreme",
        price: 349,
        description:
          "Bell peppers, mushrooms, onions and a generous layer of cheese.",
        veg: true,
      },
      {
        name: "Smoky Pepperoni",
        price: 399,
        description:
          "Stone-baked crust, smoky pepperoni and melted mozzarella.",
        veg: false,
      },
    ],
  },
  {
    id: 2,
    name: "The Burger Club",
    cuisine: "Burgers",
    tags: "Burgers, American, Beverages",
    image: images.burger,
    rating: 4.5,
    time: 20,
    price: 250,
    offer: "₹125 OFF above ₹299",
    label: "Popular",
    veg: false,
    menu: [
      {
        name: "The Classic Cheeseburger",
        price: 229,
        description:
          "Juicy chicken patty, cheddar, crunchy lettuce and house sauce.",
        veg: false,
      },
      {
        name: "Crispy Veggie Burger",
        price: 189,
        description: "Golden veggie patty with pickles and creamy mustard.",
        veg: true,
      },
      {
        name: "Loaded French Fries",
        price: 149,
        description: "Crispy fries finished with cheese sauce and herbs.",
        veg: true,
      },
    ],
  },
  {
    id: 3,
    name: "Behrouz Biryani",
    cuisine: "Biryani",
    tags: "Biryani, Mughlai, North Indian",
    image: images.biryani,
    rating: 4.7,
    time: 30,
    price: 400,
    offer: "60% OFF up to ₹120",
    label: "",
    veg: false,
    menu: [
      {
        name: "Royal Chicken Biryani",
        price: 329,
        description:
          "Slow-cooked chicken, fragrant basmati and aromatic spices.",
        veg: false,
      },
      {
        name: "Paneer Dum Biryani",
        price: 299,
        description:
          "Tender paneer and saffron rice, served with cooling raita.",
        veg: true,
      },
      {
        name: "Gulab Jamun",
        price: 89,
        description: "Two soft dumplings soaked in rose-scented syrup.",
        veg: true,
      },
    ],
  },
  {
    id: 4,
    name: "Green Bowl",
    cuisine: "Healthy",
    tags: "Healthy, Salads, Bowls",
    image: images.healthy,
    rating: 4.8,
    time: 20,
    price: 300,
    offer: "30% OFF up to ₹100",
    label: "Pure veg",
    veg: true,
    menu: [
      {
        name: "The Rainbow Bowl",
        price: 279,
        description:
          "Seasonal greens, roasted vegetables, quinoa and lemon dressing.",
        veg: true,
      },
      {
        name: "Avocado Power Salad",
        price: 329,
        description:
          "Creamy avocado, chickpeas, baby spinach and toasted seeds.",
        veg: true,
      },
      {
        name: "Fresh Orange Juice",
        price: 129,
        description: "Freshly squeezed oranges. No added sugar.",
        veg: true,
      },
    ],
  },
  {
    id: 5,
    name: "Wok & Roll",
    cuisine: "Chinese",
    tags: "Chinese, Asian, Noodles",
    image: images.chinese,
    rating: 4.4,
    time: 25,
    price: 300,
    offer: "40% OFF up to ₹120",
    label: "",
    veg: false,
    menu: [
      {
        name: "Chilli Garlic Noodles",
        price: 239,
        description:
          "Wok-tossed noodles, crisp vegetables and fiery garlic sauce.",
        veg: true,
      },
      {
        name: "Chicken Fried Rice",
        price: 269,
        description: "Classic fried rice with chicken, egg and spring onions.",
        veg: false,
      },
      {
        name: "Veg Spring Rolls",
        price: 159,
        description: "Six crunchy rolls with sweet chilli dipping sauce.",
        veg: true,
      },
    ],
  },
  {
    id: 6,
    name: "Theobroma",
    cuisine: "Desserts",
    tags: "Desserts, Bakery, Beverages",
    image: images.dessert,
    rating: 4.7,
    time: 15,
    price: 250,
    offer: "₹100 OFF above ₹399",
    label: "Loved locally",
    veg: true,
    menu: [
      {
        name: "Chocolate Truffle Pastry",
        price: 189,
        description: "Rich chocolate sponge with silky dark chocolate ganache.",
        veg: true,
      },
      {
        name: "Fudgy Brownie",
        price: 139,
        description:
          "Our signature chocolate brownie with a soft, fudgy center.",
        veg: true,
      },
      {
        name: "Classic Cheesecake",
        price: 229,
        description: "Velvety baked cheesecake on a buttery biscuit base.",
        veg: true,
      },
    ],
  },
  {
    id: 7,
    name: "Punjab Grill",
    cuisine: "North Indian",
    tags: "North Indian, Curries, Tandoor",
    image: images.indian,
    rating: 4.5,
    time: 35,
    price: 450,
    offer: "50% OFF up to ₹150",
    label: "",
    veg: false,
    menu: [
      {
        name: "Butter Chicken",
        price: 389,
        description: "Tandoori chicken in a velvety tomato and butter gravy.",
        veg: false,
      },
      {
        name: "Paneer Butter Masala",
        price: 329,
        description: "Soft paneer cubes in a rich, gently spiced tomato gravy.",
        veg: true,
      },
      {
        name: "Garlic Naan",
        price: 79,
        description: "Tandoor-baked flatbread with garlic and melted butter.",
        veg: true,
      },
    ],
  },
  {
    id: 8,
    name: "Maki & Co.",
    cuisine: "Sushi",
    tags: "Japanese, Sushi, Asian",
    image: images.sushi,
    rating: 4.6,
    time: 30,
    price: 500,
    offer: "20% OFF up to ₹150",
    label: "New on crave",
    veg: false,
    menu: [
      {
        name: "Salmon Avocado Roll",
        price: 429,
        description: "Fresh salmon and avocado rolled in seasoned sushi rice.",
        veg: false,
      },
      {
        name: "Crispy Veg Maki",
        price: 349,
        description: "Crunchy vegetables, sesame and a touch of spicy mayo.",
        veg: true,
      },
      {
        name: "Edamame",
        price: 189,
        description: "Steamed soybeans with flaky sea salt.",
        veg: true,
      },
    ],
  },
];

function useStoredState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

function Modal({ title, onClose, children, wide = false }) {
  const container = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    container.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") closeRef.current();
      if (event.key === "Tab") {
        const controls = [
          ...container.current.querySelectorAll(
            "button, input, select, textarea, a[href]",
          ),
        ].filter((element) => !element.disabled);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (
          event.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === container.current)
        ) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      previousFocus?.focus();
    };
  }, []);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        ref={container}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`modal ${wide ? "modal-wide" : ""}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <h2>{title}</h2>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={21} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function App() {
  const [cuisine, setCuisine] = useState("All");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("recommended");
  const [favorites, setFavorites] = useStoredState("crave-favorites", []);
  const [cart, setCart] = useStoredState("crave-cart", []);
  const [orders, setOrders] = useStoredState("crave-orders", []);
  const [location, setLocation] = useStoredState(
    "crave-location",
    "Indiranagar",
  );
  const [profile, setProfile] = useStoredState("crave-profile", {
    name: "",
    email: "",
  });
  const [view, setView] = useState("discover");
  const [modal, setModal] = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [toast, setToast] = useState("");
  const [promo, setPromo] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(null);
  const [address, setAddress] = useStoredState("crave-address", "");
  const [payment, setPayment] = useState("cash");
  const [checkout, setCheckout] = useState(false);
  const resultsRef = useRef(null);
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const discount = promoApplied ? Math.min(Math.round(subtotal * 0.5), 150) : 0;
  const delivery = subtotal >= 499 ? 0 : 35;
  const total = subtotal - discount + delivery + 5;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  let visibleRestaurants = restaurants.filter(
    (restaurant) =>
      (cuisine === "All" || restaurant.cuisine === cuisine) &&
      `${restaurant.name} ${restaurant.tags} ${restaurant.menu.map((item) => item.name).join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (filter !== "rating" || restaurant.rating >= 4.5) &&
      (filter !== "fast" || restaurant.time <= 20) &&
      (filter !== "veg" || restaurant.veg) &&
      (view !== "favorites" || favorites.includes(restaurant.id)),
  );
  if (sort === "rating")
    visibleRestaurants.sort((first, second) => second.rating - first.rating);
  if (sort === "time")
    visibleRestaurants.sort((first, second) => first.time - second.time);
  if (sort === "price")
    visibleRestaurants.sort((first, second) => first.price - second.price);

  function toggleFavorite(id) {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((favorite) => favorite !== id)
        : [...previous, id],
    );
  }
  function addItem(restaurant, item, index) {
    const id = `${restaurant.id}-${index}`;
    setCart((previous) => {
      const existing = previous.find((entry) => entry.id === id);
      return existing
        ? previous.map((entry) =>
            entry.id === id
              ? { ...entry, quantity: entry.quantity + 1 }
              : entry,
          )
        : [
            ...previous,
            {
              ...item,
              id,
              quantity: 1,
              restaurant: restaurant.name,
              image: restaurant.image,
            },
          ];
    });
    setToast(`${item.name} added to your bag`);
  }
  function changeQuantity(id, amount) {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + amount } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }
  function openCart() {
    setCheckout(false);
    setOrderPlaced(null);
    setModal("cart");
  }
  function browse(nextView = "discover") {
    setView(nextView);
    setSearch("");
    setCuisine("All");
    setFilter("all");
  }
  function claimOffer() {
    setPromo("CRAVE50");
    setPromoApplied(true);
    setToast("CRAVE50 applied. Save up to ₹150 on your order!");
  }
  function placeOrder(event) {
    event.preventDefault();
    if (!cart.length) return;
    const order = {
      id: `CR${Date.now().toString().slice(-6)}`,
      items: cart,
      total,
      address,
      location,
      payment,
      date: new Date().toISOString(),
    };
    setOrders((previous) => [order, ...previous]);
    setOrderPlaced(order);
    setCart([]);
    setPromoApplied(false);
    setPromo("");
    setCheckout(false);
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <button
            className="brand"
            onClick={() => browse()}
            aria-label="crave home"
          >
            <span className="brand-icon">
              <Utensils size={21} strokeWidth={2.4} />
            </span>
            crave<span className="brand-dot">.</span>
          </button>
          <div className="header-divider" />
          <button
            className="location-button"
            onClick={() => setModal("location")}
          >
            <MapPin size={19} />
            <span>
              <span className="location-overline">DELIVER TO</span>
              <strong>{location}, Bengaluru</strong>
            </span>
            <ChevronDown size={15} />
          </button>
          <nav className="desktop-nav" aria-label="Main navigation">
            <button
              className={view === "discover" ? "active" : ""}
              onClick={() => browse()}
            >
              Discover
            </button>
            <button
              className={view === "orders" ? "active" : ""}
              onClick={() => setView("orders")}
            >
              My orders
            </button>
            <button onClick={() => setModal("help")}>Help</button>
          </nav>
          <div className="header-actions">
            <button
              className="icon-button favorite-header"
              onClick={() => browse("favorites")}
              aria-label="Saved restaurants"
              title="Saved restaurants"
            >
              <Heart
                size={21}
                fill={view === "favorites" ? "currentColor" : "none"}
              />
            </button>
            <button
              className="bag-button"
              onClick={openCart}
              aria-label={`Shopping bag, ${totalItems} items`}
            >
              <ShoppingBag size={19} />
              <span>Cart</span>
              <span className="cart-count">{totalItems}</span>
            </button>
            <button
              className="avatar"
              onClick={() => setModal("profile")}
              aria-label="Your profile"
              title="Your profile"
            >
              {profile.name ? (
                profile.name.charAt(0).toUpperCase()
              ) : (
                <UserRound size={20} />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {view !== "orders" ? (
          <>
            <section className="welcome-row">
              <div>
                <div className="eyebrow">
                  <span className="live-dot" /> GOOD FOOD, JUST AROUND THE
                  CORNER
                </div>
                <h1>
                  {view === "favorites"
                    ? "Your favorites, all here."
                    : "What are you craving today?"}
                  <span className="heading-dot">.</span>
                </h1>
                <p>
                  {view === "favorites"
                    ? "A little collection of places you love."
                    : "From your first coffee to your late-night cravings. We’ve got you."}
                </p>
              </div>
              <form
                className="search-box"
                onSubmit={(event) => {
                  event.preventDefault();
                  resultsRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
              >
                <Search size={20} />
                <input
                  aria-label="Search restaurants or dishes"
                  placeholder="Search for a dish or restaurant"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </form>
            </section>

            {view === "discover" && !search && (
              <section className="promotions" aria-label="Featured offers">
                <div className="pizza-promotion">
                  <img
                    className="promo-photo"
                    src={images.pizza}
                    alt="Freshly baked pizza topped with basil and tomatoes"
                  />
                  <div className="promo-shade" />
                  <div className="pizza-promo-content">
                    <span className="promo-eyebrow">
                      <Sparkles size={14} /> A LITTLE SLICE OF HAPPINESS
                    </span>
                    <h2>
                      Big cravings.
                      <br />
                      Bigger savings.
                    </h2>
                    <p>
                      Your favorite pizzas, up to <strong>50% off.</strong>
                    </p>
                    <button
                      className="promo-button"
                      onClick={() => {
                        setCuisine("Pizza");
                        resultsRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                      }}
                    >
                      Find your slice <ArrowRight size={17} />
                    </button>
                  </div>
                  <div className="promo-pagination">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="promo-terms">T&amp;C apply</span>
                </div>
                <div className="welcome-promotion">
                  <div className="welcome-promo-top">
                    <span className="promo-eyebrow">
                      YOUR FIRST BITE IS ON US
                    </span>
                    <span className="offer-icon">
                      <TicketPercent size={27} />
                    </span>
                  </div>
                  <h2>
                    Hello, new friend.
                    <br />
                    <span>Meet your first offer.</span>
                  </h2>
                  <p>
                    Get 50% off your first order
                    <br />
                    and a whole lot of happy.
                  </p>
                  <div className="offer-bottom">
                    <button className="coupon-button" onClick={claimOffer}>
                      <span>CRAVE50</span>
                      <Plus size={16} />
                    </button>
                    <button className="text-link" onClick={claimOffer}>
                      Claim offer <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </section>
            )}

            <section className="cuisine-section" aria-label="Browse cuisines">
              <div className="section-heading">
                <h2>A mood for every food</h2>
                <div className="category-hint">
                  Find your kind of comfort <ArrowRight size={16} />
                </div>
              </div>
              <div className="cuisine-list">
                {cuisines.map((category) => (
                  <button
                    key={category.name}
                    className={`cuisine-item ${cuisine === category.name ? "selected" : ""}`}
                    onClick={() => setCuisine(category.name)}
                    aria-pressed={cuisine === category.name}
                  >
                    <span className="cuisine-image-wrap">
                      <img src={category.image} alt="" />
                      {category.name === "All" && (
                        <span className="all-cuisine-icon">
                          <Utensils size={23} />
                        </span>
                      )}
                    </span>
                    <span>
                      {category.name === "All" ? "All cravings" : category.name}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="restaurants-section" ref={resultsRef}>
              <div className="section-heading restaurant-heading">
                <div>
                  <h2>
                    {view === "favorites"
                      ? "Saved restaurants"
                      : search
                        ? `Results for “${search}”`
                        : cuisine !== "All"
                          ? `${cuisine}, made for your mood`
                          : "Restaurants you’ll love"}{" "}
                    <span className="result-count">
                      {visibleRestaurants.length}
                    </span>
                  </h2>
                  <p>Good spots. Great food. Delivered to your door.</p>
                </div>
                <span className="near-you">
                  <MapPin size={14} /> Near you
                </span>
              </div>
              <div className="filter-row">
                <div className="filter-options">
                  <button
                    className={`filter-chip ${filter !== "all" ? "filter-applied" : ""}`}
                    onClick={() => setModal("filters")}
                  >
                    <SlidersHorizontal size={15} /> Filters{" "}
                    {filter !== "all" && (
                      <span className="filter-number">1</span>
                    )}
                  </button>
                  <button
                    className={`filter-chip ${filter === "rating" ? "selected" : ""}`}
                    onClick={() =>
                      setFilter(filter === "rating" ? "all" : "rating")
                    }
                    aria-pressed={filter === "rating"}
                  >
                    <Star size={14} /> Rated 4.5+
                  </button>
                  <button
                    className={`filter-chip ${filter === "fast" ? "selected" : ""}`}
                    onClick={() =>
                      setFilter(filter === "fast" ? "all" : "fast")
                    }
                    aria-pressed={filter === "fast"}
                  >
                    <Clock3 size={15} /> Under 30 mins
                  </button>
                  <button
                    className={`filter-chip ${filter === "veg" ? "selected" : ""}`}
                    onClick={() => setFilter(filter === "veg" ? "all" : "veg")}
                    aria-pressed={filter === "veg"}
                  >
                    <Leaf size={15} /> Pure veg
                  </button>
                </div>
                <label className="sort-control">
                  <ArrowDownWideNarrow size={16} />
                  <span>Sort by:</span>
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    aria-label="Sort restaurants"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="rating">Top rated</option>
                    <option value="time">Fastest delivery</option>
                    <option value="price">Price: low to high</option>
                  </select>
                  <ChevronDown size={14} />
                </label>
              </div>
              {visibleRestaurants.length > 0 ? (
                <div className="restaurant-grid">
                  {visibleRestaurants.map((restaurant) => (
                    <article className="restaurant-card" key={restaurant.id}>
                      <div className="restaurant-image-container">
                        <button
                          className="restaurant-image-button"
                          onClick={() => {
                            setSelectedRestaurant(restaurant);
                            setModal("menu");
                          }}
                          aria-label={`View menu for ${restaurant.name}`}
                        >
                          <img
                            src={restaurant.image}
                            alt={`${restaurant.cuisine} from ${restaurant.name}`}
                            loading="lazy"
                          />
                        </button>
                        {restaurant.label && (
                          <span
                            className={`restaurant-label ${restaurant.veg ? "veg-label" : ""}`}
                          >
                            {restaurant.veg && <Leaf size={11} />}
                            {restaurant.label}
                          </span>
                        )}
                        <button
                          className={`save-button ${favorites.includes(restaurant.id) ? "saved" : ""}`}
                          onClick={() => toggleFavorite(restaurant.id)}
                          aria-label={`${favorites.includes(restaurant.id) ? "Unsave" : "Save"} ${restaurant.name}`}
                          title="Save restaurant"
                        >
                          <Heart
                            size={17}
                            fill={
                              favorites.includes(restaurant.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                        <div className="restaurant-offer">
                          <BadgePercent size={17} />
                          <span>{restaurant.offer}</span>
                        </div>
                      </div>
                      <button
                        className="restaurant-info"
                        onClick={() => {
                          setSelectedRestaurant(restaurant);
                          setModal("menu");
                        }}
                      >
                        <div className="restaurant-title-row">
                          <h3>{restaurant.name}</h3>
                          <span className="rating">
                            <Star size={12} fill="currentColor" />
                            {restaurant.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="restaurant-tags">{restaurant.tags}</p>
                        <div className="restaurant-meta">
                          <span>
                            <Clock3 size={13} />
                            {restaurant.time}–{restaurant.time + 10} mins
                          </span>
                          <span className="meta-dot">·</span>
                          <span>₹{restaurant.price} for two</span>
                        </div>
                        <div className="delivery-note">
                          <Truck size={13} />
                          <span>
                            {restaurant.time <= 20
                              ? "Free delivery on your first order"
                              : `Delivered fresh from ${location}`}
                          </span>
                        </div>
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <Search size={36} />
                  <h3>
                    {view === "favorites"
                      ? "Your favorites start here"
                      : "No bites found just yet"}
                  </h3>
                  <p>
                    {view === "favorites"
                      ? "Save a restaurant with the heart to find it here."
                      : "Try another dish, cuisine, or a different filter."}
                  </p>
                  <button className="primary-button" onClick={() => browse()}>
                    Explore restaurants <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </section>
            <section className="bottom-strip">
              <span className="bottom-strip-icon">
                <Utensils size={22} />
              </span>
              <div>
                <strong>A good meal makes a good day.</strong>
                <p>Made with love. Delivered with care.</p>
              </div>
              <div className="strip-benefits">
                <span>
                  <CheckCircle2 size={16} /> Handpicked restaurants
                </span>
                <span>
                  <Truck size={18} /> Happiness, delivered
                </span>
              </div>
            </section>
          </>
        ) : (
          <section className="orders-section">
            <div className="eyebrow">YOUR DELICIOUS HISTORY</div>
            <h1>
              My orders<span className="heading-dot">.</span>
            </h1>
            <p className="page-subtitle">Every good bite, right here.</p>
            {orders.length ? (
              <div className="order-list">
                {orders.map((order) => (
                  <article className="order-card" key={order.id}>
                    <div className="order-card-top">
                      <span className="order-id">#{order.id}</span>
                      <span className="order-status">
                        <CheckCircle2 size={15} /> Order confirmed
                      </span>
                    </div>
                    <div className="past-order-body">
                      <img src={order.items[0].image} alt="Ordered food" />
                      <div>
                        <h3>
                          {[
                            ...new Set(
                              order.items.map((item) => item.restaurant),
                            ),
                          ].join(", ")}
                        </h3>
                        <p>
                          {order.items
                            .map((item) => `${item.quantity} × ${item.name}`)
                            .join(", ")}
                        </p>
                        <span>
                          {new Date(order.date).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          · ₹{order.total}
                        </span>
                      </div>
                      <button
                        className="primary-button"
                        onClick={() => {
                          setCart((previous) => {
                            const combined = [...previous];
                            order.items.forEach((item) => {
                              const existing = combined.find(
                                (entry) => entry.id === item.id,
                              );
                              if (existing) {
                                const index = combined.indexOf(existing);
                                combined[index] = {
                                  ...existing,
                                  quantity: existing.quantity + item.quantity,
                                };
                              } else combined.push({ ...item });
                            });
                            return combined;
                          });
                          openCart();
                        }}
                      >
                        Order again <ArrowRight size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <ShoppingBag size={42} />
                <h3>Your first good bite is waiting</h3>
                <p>
                  Find something delicious and your orders will appear here.
                </p>
                <button className="primary-button" onClick={() => browse()}>
                  Find your next meal <ArrowRight size={16} />
                </button>
              </div>
            )}
          </section>
        )}
      </main>
      <footer className="site-footer">
        <div className="footer-inner">
          <button className="brand footer-brand" onClick={() => browse()}>
            crave<span className="brand-dot">.</span>
          </button>
          <span>Good food. Good company.</span>
          <p>© {new Date().getFullYear()} crave. All rights reserved.</p>
          <button onClick={() => setModal("help")}>
            Need a hand? <ArrowUpRightIcon />
          </button>
        </div>
      </footer>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button
          className={view === "discover" ? "active" : ""}
          onClick={() => browse()}
        >
          <Utensils size={21} />
          <span>Discover</span>
        </button>
        <button
          className={view === "favorites" ? "active" : ""}
          onClick={() => browse("favorites")}
        >
          <Heart size={21} />
          <span>Favorites</span>
        </button>
        <button
          className={view === "orders" ? "active" : ""}
          onClick={() => setView("orders")}
        >
          <Clock3 size={21} />
          <span>Orders</span>
        </button>
        <button onClick={openCart}>
          <span className="mobile-bag-icon">
            <ShoppingBag size={21} />
            {totalItems > 0 && <span>{totalItems}</span>}
          </span>
          <span>My bag</span>
        </button>
      </nav>

      {modal === "menu" && selectedRestaurant && (
        <Modal
          title={selectedRestaurant.name}
          onClose={() => setModal(null)}
          wide
        >
          <div className="menu-banner">
            <img src={selectedRestaurant.image} alt={selectedRestaurant.name} />
            <div>
              <span className="menu-cuisine">{selectedRestaurant.tags}</span>
              <div className="menu-meta">
                <span className="rating">
                  <Star size={13} fill="currentColor" />{" "}
                  {selectedRestaurant.rating}
                </span>
                <span>
                  <Clock3 size={14} /> {selectedRestaurant.time}–
                  {selectedRestaurant.time + 10} mins
                </span>
              </div>
              <span className="menu-offer">
                <BadgePercent size={16} />
                {selectedRestaurant.offer}
              </span>
            </div>
          </div>
          <div className="menu-section-title">
            <h3>House favorites</h3>
            <span>{selectedRestaurant.menu.length} dishes</span>
          </div>
          <div className="menu-list">
            {selectedRestaurant.menu.map((item, index) => {
              const count =
                cart.find(
                  (entry) => entry.id === `${selectedRestaurant.id}-${index}`,
                )?.quantity || 0;
              return (
                <article className="menu-item" key={item.name}>
                  <div className="menu-item-details">
                    <span className={`diet-mark ${!item.veg ? "non-veg" : ""}`}>
                      <span />
                    </span>
                    <h3>{item.name}</h3>
                    <strong>₹{item.price}</strong>
                    <p>{item.description}</p>
                  </div>
                  <div className="menu-item-action">
                    <img src={selectedRestaurant.image} alt={item.name} />
                    {count ? (
                      <QuantityControl
                        quantity={count}
                        onMinus={() =>
                          changeQuantity(
                            `${selectedRestaurant.id}-${index}`,
                            -1,
                          )
                        }
                        onPlus={() => addItem(selectedRestaurant, item, index)}
                      />
                    ) : (
                      <button
                        className="add-button"
                        onClick={() => addItem(selectedRestaurant, item, index)}
                      >
                        ADD <Plus size={15} />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          {totalItems > 0 && (
            <button
              className="primary-button full-width menu-cart-button"
              onClick={openCart}
            >
              <ShoppingBag size={18} />
              View bag ({totalItems} {totalItems === 1 ? "item" : "items"})
              <span>
                ₹{subtotal} <ArrowRight size={16} />
              </span>
            </button>
          )}
        </Modal>
      )}

      {modal === "cart" && (
        <Modal
          title={
            orderPlaced
              ? "A good bite is on its way"
              : checkout
                ? "One last little detail"
                : "Your bag"
          }
          onClose={() => setModal(null)}
        >
          {orderPlaced ? (
            <div className="order-success">
              <span className="success-icon">
                <Check size={38} />
              </span>
              <h3>Order confirmed!</h3>
              <p>
                Your demo order <strong>#{orderPlaced.id}</strong> is placed.
                <br />
                Your food is being prepared with love.
              </p>
              <div className="arrival-time">
                <Clock3 size={22} />
                <div>
                  <strong>25–35 minutes</strong>
                  <span>Estimated delivery time</span>
                </div>
              </div>
              <div className="confirmation-address">
                <MapPin size={18} />
                <span>
                  {orderPlaced.address}, {orderPlaced.location}, Bengaluru
                </span>
              </div>
              <p className="demo-notice">
                Demo order only. No payment was taken or delivery scheduled.
              </p>
              <button
                className="primary-button full-width"
                onClick={() => {
                  setModal(null);
                  setView("orders");
                }}
              >
                View my orders <ArrowRight size={16} />
              </button>
            </div>
          ) : !cart.length ? (
            <div className="empty-state">
              <ShoppingBag size={42} />
              <h3>A little empty. A lot of possibility.</h3>
              <p>Let’s find something you’ll love.</p>
              <button
                className="primary-button"
                onClick={() => {
                  setModal(null);
                  browse();
                }}
              >
                Explore restaurants <ArrowRight size={16} />
              </button>
            </div>
          ) : checkout ? (
            <form className="checkout-form" onSubmit={placeOrder}>
              <button
                type="button"
                className="back-link"
                onClick={() => setCheckout(false)}
              >
                <ArrowLeft size={15} /> Back to your bag
              </button>
              <label>
                Delivery address
                <textarea
                  required
                  minLength={8}
                  placeholder="Flat / house number, building and street"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                />
              </label>
              <div className="checkout-location">
                <MapPin size={16} />
                {location}, Bengaluru
              </div>
              <fieldset>
                <legend>Payment method</legend>
                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === "cash"}
                    onChange={() => setPayment("cash")}
                  />{" "}
                  Cash on delivery <span>₹{total}</span>
                </label>
                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === "upi"}
                    onChange={() => setPayment("upi")}
                  />{" "}
                  UPI on delivery
                </label>
              </fieldset>
              <div className="checkout-total">
                <span>Total to pay</span>
                <strong>₹{total}</strong>
              </div>
              <p className="demo-notice">
                This is a demo checkout. No real payment or delivery.
              </p>
              <button className="primary-button full-width" type="submit">
                Place demo order <ArrowRight size={17} />
              </button>
            </form>
          ) : (
            <>
              <div className="cart-delivery">
                <Truck size={19} />
                <div>
                  <strong>Good food, delivered in 25–35 mins</strong>
                  <span>Delivering to {location}, Bengaluru</span>
                </div>
              </div>
              <div className="cart-items">
                {cart.map((item) => (
                  <article className="cart-item" key={item.id}>
                    <img src={item.image} alt={item.name} />
                    <div>
                      <span className="cart-restaurant">{item.restaurant}</span>
                      <h3>{item.name}</h3>
                      <strong>₹{item.price * item.quantity}</strong>
                    </div>
                    <QuantityControl
                      quantity={item.quantity}
                      onMinus={() => changeQuantity(item.id, -1)}
                      onPlus={() => changeQuantity(item.id, 1)}
                    />
                  </article>
                ))}
              </div>
              <button className="clear-cart" onClick={() => setCart([])}>
                <Trash2 size={13} /> Clear bag
              </button>
              <form
                className="promo-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (promo.trim().toUpperCase() === "CRAVE50") {
                    setPromoApplied(true);
                    setPromoError("");
                  } else {
                    setPromoApplied(false);
                    setPromoError("Try CRAVE50 for 50% off, up to ₹150.");
                  }
                }}
              >
                <TicketPercent size={18} />
                <input
                  aria-label="Promo code"
                  placeholder="Got a promo code?"
                  value={promo}
                  onChange={(event) => {
                    setPromo(event.target.value);
                    setPromoApplied(false);
                  }}
                />
                <button type="submit">Apply</button>
              </form>
              {promoError && (
                <p className="form-error" role="alert">
                  {promoError}
                </p>
              )}
              {promoApplied && (
                <p className="promo-success">
                  <CheckCircle2 size={14} /> CRAVE50 applied. You saved ₹
                  {discount}!
                </p>
              )}
              <div className="bill-details">
                <h3>Bill details</h3>
                <div>
                  <span>Item total</span>
                  <span>₹{subtotal}</span>
                </div>
                {discount > 0 && (
                  <div className="discount-line">
                    <span>Welcome offer</span>
                    <span>−₹{discount}</span>
                  </div>
                )}
                <div>
                  <span>Delivery fee</span>
                  <span>
                    {delivery ? (
                      `₹${delivery}`
                    ) : (
                      <span className="free-delivery">FREE</span>
                    )}
                  </span>
                </div>
                <div>
                  <span>Platform fee</span>
                  <span>₹5</span>
                </div>
                <div className="bill-total">
                  <strong>Total to pay</strong>
                  <strong>₹{total}</strong>
                </div>
              </div>
              {delivery > 0 && (
                <p className="free-delivery-tip">
                  Add ₹{499 - subtotal} more for free delivery.
                </p>
              )}
              <button
                className="primary-button full-width"
                onClick={() => setCheckout(true)}
              >
                Proceed to checkout{" "}
                <span>
                  ₹{total} <ArrowRight size={16} />
                </span>
              </button>
              <p className="cart-footnote">
                A little happiness is just one order away.
              </p>
            </>
          )}
        </Modal>
      )}

      {modal === "location" && (
        <Modal
          title="Where should we bring your food?"
          onClose={() => setModal(null)}
        >
          <p className="modal-description">
            Choose your neighborhood in Bengaluru.
          </p>
          <div className="location-options">
            {[
              "Indiranagar",
              "Koramangala",
              "HSR Layout",
              "Whitefield",
              "Jayanagar",
              "MG Road",
            ].map((area) => (
              <button
                key={area}
                onClick={() => {
                  setLocation(area);
                  setModal(null);
                  setToast(`Now delivering to ${area}`);
                }}
              >
                <MapPin size={18} />
                <span>
                  <strong>{area}</strong>
                  <small>Bengaluru, Karnataka</small>
                </span>
                {location === area ? (
                  <CheckCircle2 size={20} className="green" />
                ) : (
                  <ChevronRight size={18} />
                )}
              </button>
            ))}
          </div>
        </Modal>
      )}

      {modal === "filters" && (
        <Modal title="Find your perfect bite" onClose={() => setModal(null)}>
          <p className="modal-description">A little more your taste.</p>
          <div className="filter-modal-options">
            {[
              {
                id: "all",
                text: "All restaurants",
                description: "Something for every craving",
                icon: Utensils,
              },
              {
                id: "rating",
                text: "Rated 4.5 and above",
                description: "The neighborhood favorites",
                icon: Star,
              },
              {
                id: "fast",
                text: "Under 30 minutes",
                description: "For when you can’t wait",
                icon: Clock3,
              },
              {
                id: "veg",
                text: "Pure vegetarian",
                description: "Plant-forward, flavor-full",
                icon: Leaf,
              },
            ].map((option) => (
              <label key={option.id}>
                <option.icon size={20} />
                <span>
                  <strong>{option.text}</strong>
                  <small>{option.description}</small>
                </span>
                <input
                  type="radio"
                  name="restaurant-filter"
                  checked={filter === option.id}
                  onChange={() => setFilter(option.id)}
                />
              </label>
            ))}
          </div>
          <button
            className="primary-button full-width"
            onClick={() => setModal(null)}
          >
            Show {visibleRestaurants.length} restaurants{" "}
            <ArrowRight size={16} />
          </button>
        </Modal>
      )}

      {modal === "profile" && (
        <Modal
          title={
            profile.name
              ? `Hello, ${profile.name.split(" ")[0]}.`
              : "Make yourself at home."
          }
          onClose={() => setModal(null)}
        >
          <p className="modal-description">
            Your details, for a more personal bite.
          </p>
          <form
            className="profile-form"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              setProfile({
                name: form.get("name").trim(),
                email: form.get("email").trim(),
              });
              setModal(null);
              setToast("Your profile is saved. Nice to know you!");
            }}
          >
            <label>
              Your name
              <input
                name="name"
                required
                maxLength={50}
                defaultValue={profile.name}
                placeholder="e.g. Alex"
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                required
                defaultValue={profile.email}
                placeholder="you@example.com"
              />
            </label>
            <p className="demo-notice">
              Saved only on this device. No account or sign-in required.
            </p>
            <button className="primary-button full-width" type="submit">
              Save details <Check size={17} />
            </button>
          </form>
        </Modal>
      )}

      {modal === "help" && (
        <Modal
          title="A little help, a lot of care."
          onClose={() => setModal(null)}
        >
          <div className="help-intro">
            <HelpCircle size={28} />
            <p>We’re here for your good-food moments.</p>
          </div>
          <div className="faq-list">
            <details open>
              <summary>How do I place an order?</summary>
              <p>
                Pick a restaurant, add your favorite dishes to your bag, and
                continue to checkout. Enter your address and choose a payment
                method.
              </p>
            </details>
            <details>
              <summary>How do offers work?</summary>
              <p>
                Use CRAVE50 in your bag for 50% off, up to ₹150. Delivery is
                free on orders of ₹499 or more.
              </p>
            </details>
            <details>
              <summary>Can I order from different restaurants?</summary>
              <p>
                Yes! This demo supports a combined bag from multiple
                restaurants.
              </p>
            </details>
            <details>
              <summary>Is this a real delivery service?</summary>
              <p>
                This is a React demonstration. Orders are stored on your device;
                no real payments, restaurant requests, or deliveries take place.
              </p>
            </details>
          </div>
          <button
            className="primary-button full-width"
            onClick={() => setModal(null)}
          >
            Got it <Check size={17} />
          </button>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {toast}
          <button
            onClick={() => setToast("")}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </>
  );
}

function QuantityControl({ quantity, onMinus, onPlus }) {
  return (
    <div className="quantity-control">
      <button onClick={onMinus} aria-label="Decrease quantity">
        <Minus size={14} />
      </button>
      <span aria-live="polite">{quantity}</span>
      <button onClick={onPlus} aria-label="Increase quantity">
        <Plus size={14} />
      </button>
    </div>
  );
}
function ArrowUpRightIcon() {
  return <ArrowRight size={14} className="angled-arrow" />;
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
