import { useEffect, useState } from "react";
import { Routes, Route, Link, useParams, useNavigate } from "react-router-dom";

const API = "https://api.escuelajs.co/api/v1";

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("cart")) || []);
  const [orders, setOrders] = useState(() => JSON.parse(localStorage.getItem("orders")) || []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");

  useEffect(() => {
    fetch(`${API}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch(() => alert("Failed to load products"));

    fetch(`${API}/categories`)
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch(() => alert("Failed to load categories"));
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [orders]);

  const addToCart = (product) => {
    const exists = cart.find((item) => item.id === product.id);

    if (exists) {
      setCart(
        cart.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        )
      );
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }

    alert("Product added to cart");
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) return;
    setCart(cart.map((item) => (item.id === id ? { ...item, qty } : item)));
  };

  const removeItem = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <>
      <Navbar cartCount={cart.reduce((sum, item) => sum + item.qty, 0)} />

      <Routes>
        <Route
          path="/"
          element={
            <Home
              products={products}
              categories={categories}
              search={search}
              setSearch={setSearch}
              category={category}
              setCategory={setCategory}
              sort={sort}
              setSort={setSort}
              addToCart={addToCart}
            />
          }
        />

        <Route
          path="/product/:id"
          element={<ProductDetails addToCart={addToCart} />}
        />

        <Route
          path="/cart"
          element={
            <Cart
              cart={cart}
              updateQty={updateQty}
              removeItem={removeItem}
              total={total}
            />
          }
        />

        <Route
          path="/checkout"
          element={
            <Checkout
              cart={cart}
              total={total}
              setCart={setCart}
              orders={orders}
              setOrders={setOrders}
            />
          }
        />

        <Route path="/orders" element={<Orders orders={orders} />} />

        <Route path="/orders/:id" element={<OrderDetails orders={orders} />} />
      </Routes>
    </>
  );
}

function Navbar({ cartCount }) {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">ShopEase</Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/cart">Cart ({cartCount})</Link>
        <Link to="/orders">My Orders</Link>
      </div>
    </nav>
  );
}

function Home({
  products,
  categories,
  search,
  setSearch,
  category,
  setCategory,
  sort,
  setSort,
  addToCart,
}) {
  let filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase())
  );

  if (category !== "all") {
    filteredProducts = filteredProducts.filter(
      (product) => product.category?.id === Number(category)
    );
  }

  if (sort === "low") {
    filteredProducts.sort((a, b) => a.price - b.price);
  }

  if (sort === "high") {
    filteredProducts.sort((a, b) => b.price - a.price);
  }

  return (
    <main>
      <section className="hero">
        <h1>Discover Your Favorite Products</h1>
        <p>Modern e-commerce app with products, cart, checkout and orders.</p>
      </section>

      <section className="filters">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="default">Default Sorting</option>
          <option value="low">Price Low to High</option>
          <option value="high">Price High to Low</option>
        </select>
      </section>

      <section className="grid">
        {filteredProducts.map((product) => (
          <div className="card" key={product.id}>
            <img
              src={product.images?.[0]}
              alt={product.title}
              onError={(e) => {
                e.target.src = "https://placehold.co/400x300";
              }}
            />

            <div className="card-body">
              <p className="category">{product.category?.name}</p>
              <h3>{product.title}</h3>
              <p className="rating">★★★★☆ 4.5</p>
              <h2>${product.price}</h2>

              <div className="buttons">
                <Link to={`/product/${product.id}`} className="btn outline">
                  View Details
                </Link>
                <button onClick={() => addToCart(product)} className="btn">
                  Add Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}

function ProductDetails({ addToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    fetch(`${API}/products/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data));
  }, [id]);

  if (!product) return <h2 className="center">Loading...</h2>;

  return (
    <main className="details">
      <img
        src={product.images?.[0]}
        alt={product.title}
        onError={(e) => {
          e.target.src = "https://placehold.co/500x400";
        }}
      />

      <div>
        <p className="category">{product.category?.name}</p>
        <h1>{product.title}</h1>
        <p className="rating">★★★★☆ 4.5 Reviews</p>
        <h2>${product.price}</h2>
        <p>{product.description}</p>

        <button className="btn big" onClick={() => addToCart(product)}>
          Add to Cart
        </button>

        <Link to="/" className="back">← Back to Products</Link>
      </div>
    </main>
  );
}

function Cart({ cart, updateQty, removeItem, total }) {
  if (cart.length === 0) {
    return (
      <main className="center">
        <h1>Your cart is empty</h1>
        <Link to="/" className="btn">Shop Now</Link>
      </main>
    );
  }

  return (
    <main>
      <h1 className="page-title">Shopping Cart</h1>

      <section className="cart-layout">
        <div>
          {cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <img src={item.images?.[0]} alt={item.title} />

              <div>
                <h3>{item.title}</h3>
                <p>${item.price}</p>

                <div className="qty">
                  <button onClick={() => updateQty(item.id, item.qty - 1)}>-</button>
                  <span>{item.qty}</span>
                  <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                </div>

                <button className="remove" onClick={() => removeItem(item.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="summary">
          <h2>Order Summary</h2>
          <p>Total Items: {cart.reduce((sum, item) => sum + item.qty, 0)}</p>
          <h2>Total: ${total}</h2>
          <Link to="/checkout" className="btn full">Checkout</Link>
        </div>
      </section>
    </main>
  );
}

function Checkout({ cart, total, setCart, orders, setOrders }) {
  const navigate = useNavigate();

  const placeOrder = () => {
    const newOrder = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      items: cart,
      total,
      status: "Confirmed",
    };

    setOrders([...orders, newOrder]);
    setCart([]);
    alert("Order placed successfully");
    navigate("/orders");
  };

  if (cart.length === 0) {
    return (
      <main className="center">
        <h1>No items for checkout</h1>
        <Link to="/" className="btn">Go Shopping</Link>
      </main>
    );
  }

  return (
    <main>
      <h1 className="page-title">Mock Checkout</h1>

      <section className="checkout">
        <div className="form">
          <h2>Shipping Details</h2>
          <input placeholder="Full Name" />
          <input placeholder="Email" />
          <input placeholder="Address" />
          <input placeholder="City" />
        </div>

        <div className="summary">
          <h2>Order Preview</h2>

          {cart.map((item) => (
            <p key={item.id}>
              {item.title} × {item.qty} = ${item.price * item.qty}
            </p>
          ))}

          <h2>Total: ${total}</h2>
          <button className="btn full" onClick={placeOrder}>
            Place Order
          </button>
        </div>
      </section>
    </main>
  );
}

function Orders({ orders }) {
  if (orders.length === 0) {
    return (
      <main className="center">
        <h1>No orders found</h1>
      </main>
    );
  }

  return (
    <main>
      <h1 className="page-title">My Orders</h1>

      <section className="orders">
        {orders.map((order) => (
          <div className="order-card" key={order.id}>
            <h3>Order #{order.id}</h3>
            <p>Date: {order.date}</p>
            <p>Status: {order.status}</p>
            <h2>Total: ${order.total}</h2>
            <Link to={`/orders/${order.id}`} className="btn">
              View Order Details
            </Link>
          </div>
        ))}
      </section>
    </main>
  );
}

function OrderDetails({ orders }) {
  const { id } = useParams();
  const order = orders.find((item) => item.id === Number(id));

  if (!order) return <h1 className="center">Order not found</h1>;

  return (
    <main>
      <h1 className="page-title">Order Details</h1>

      <section className="summary">
        <h2>Order #{order.id}</h2>
        <p>Date: {order.date}</p>
        <p>Status: {order.status}</p>

        {order.items.map((item) => (
          <div className="order-item" key={item.id}>
            <img src={item.images?.[0]} alt={item.title} />
            <div>
              <h3>{item.title}</h3>
              <p>Qty: {item.qty}</p>
              <p>Price: ${item.price}</p>
            </div>
          </div>
        ))}

        <h2>Total Paid: ${order.total}</h2>
      </section>
    </main>
  );
}

export default App;