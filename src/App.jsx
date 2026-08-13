import { useMemo, useState } from 'react'
import { categories, products } from './data/products'
import './App.css'

const emptyForm = { name: '', phone: '', address: '' }

function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [step, setStep] = useState('cart')
  const [form, setForm] = useState(emptyForm)

  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category
      const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase())
      return matchesCategory && matchesQuery
    })
  }, [category, query])

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  function addToCart(product) {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id)
      if (existing) {
        return items.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        )
      }
      return [...items, { ...product, qty: 1 }]
    })
    setCartOpen(true)
    setStep('cart')
  }

  function changeQty(id, amount) {
    setCart((items) =>
      items
        .map((item) => (item.id === id ? { ...item, qty: item.qty + amount } : item))
        .filter((item) => item.qty > 0),
    )
  }

  function placeOrder(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) return
    setStep('done')
    setCart([])
  }

  function closeCart() {
    setCartOpen(false)
    setStep('cart')
    setForm(emptyForm)
  }

  return (
    <div className="shop">
      <header className="header">
        <h1 className="logo">
          Shop<span>ly</span>
        </h1>
        <input
          className="search"
          type="search"
          placeholder="Search products..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button className="cart-btn" onClick={() => setCartOpen(true)}>
          Cart ({cartCount})
        </button>
      </header>

      <section className="hero">
        <h2>Simple shopping, made easy</h2>
        <p>Browse everyday products, add them to your cart, and check out in a few clicks.</p>
      </section>

      <div className="filters">
        {categories.map((item) => (
          <button
            key={item}
            className={item === category ? 'active' : ''}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {visibleProducts.length === 0 ? (
        <p className="empty">No products found. Try another search.</p>
      ) : (
        <section className="grid">
          {visibleProducts.map((product) => (
            <article className="card" key={product.id}>
              <img src={product.image} alt={product.name} />
              <div className="card-body">
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <span className="price">${product.price}</span>
                <button className="add-btn" onClick={() => addToCart(product)}>
                  Add to cart
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <footer className="footer">Shoply demo store · No real payments</footer>

      {cartOpen && <div className="overlay" onClick={closeCart} />}

      {cartOpen && (
        <aside className="drawer">
          <header>
            <button className="close" onClick={closeCart} aria-label="Close cart">
              ×
            </button>
            <h2>{step === 'done' ? 'Order placed' : step === 'checkout' ? 'Checkout' : 'Your cart'}</h2>
          </header>

          {step === 'cart' && (
            <>
              <div className="cart-list">
                {cart.length === 0 && <p className="empty">Your cart is empty.</p>}
                {cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <img src={item.image} alt="" />
                    <div>
                      <strong>{item.name}</strong>
                      <div className="qty">
                        <button onClick={() => changeQty(item.id, -1)}>-</button>
                        <span>{item.qty}</span>
                        <button onClick={() => changeQty(item.id, 1)}>+</button>
                      </div>
                    </div>
                    <span>${item.price * item.qty}</span>
                  </div>
                ))}
              </div>
              <footer>
                <div className="total">
                  <span>Total</span>
                  <span>${total}</span>
                </div>
                <button
                  className="checkout-btn"
                  disabled={cart.length === 0}
                  onClick={() => setStep('checkout')}
                >
                  Checkout
                </button>
              </footer>
            </>
          )}

          {step === 'checkout' && (
            <form className="checkout" onSubmit={placeOrder}>
              <input
                placeholder="Full name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
              <input
                placeholder="Phone number"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                required
              />
              <textarea
                rows="3"
                placeholder="Delivery address"
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                required
              />
              <div className="total">
                <span>Pay on delivery</span>
                <span>${total}</span>
              </div>
              <button className="pay-btn">Place order</button>
            </form>
          )}

          {step === 'done' && (
            <div className="success">
              <h2>Thank you, {form.name.split(' ')[0] || 'friend'}!</h2>
              <p>Your order is confirmed. We will contact you soon.</p>
              <button className="pay-btn" onClick={closeCart} style={{ marginTop: 16 }}>
                Keep shopping
              </button>
            </div>
          )}
        </aside>
      )}
    </div>
  )
}

export default App
