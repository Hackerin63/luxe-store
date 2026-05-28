import { createContext, useContext, useReducer, useEffect } from 'react'
import toast from 'react-hot-toast'

const CartContext = createContext(null)

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback }
  catch { return fallback }
}

const init = {
  items:    load('luxe_cart', []),
  wishlist: load('luxe_wish', []),
  coupon:   null,
  discount: 0,
}

function reducer(state, action) {
  switch (action.type) {

    case 'ADD': {
      const key = action.item._id + (action.item.size || '')
      const exists = state.items.find(i => (i._id + (i.size || '')) === key)
      return {
        ...state,
        items: exists
          ? state.items.map(i => (i._id + (i.size || '')) === key
              ? { ...i, qty: Math.min(i.qty + 1, 10) } : i)
          : [...state.items, { ...action.item, qty: 1 }],
      }
    }

    case 'REMOVE':
      return { ...state, items: state.items.filter(i => (i._id + (i.size||'')) !== action.key) }

    case 'QTY':
      if (action.qty < 1) {
        return { ...state, items: state.items.filter(i => (i._id+(i.size||'')) !== action.key) }
      }
      return {
        ...state,
        items: state.items.map(i => (i._id+(i.size||'')) === action.key ? { ...i, qty: action.qty } : i),
      }

    case 'CLEAR':
      return { ...state, items: [], coupon: null, discount: 0 }

    case 'COUPON':
      return { ...state, coupon: action.code, discount: action.pct }

    case 'REMOVE_COUPON':
      return { ...state, coupon: null, discount: 0 }

    case 'TOGGLE_WISH': {
      const inList = state.wishlist.find(i => i._id === action.item._id)
      return {
        ...state,
        wishlist: inList
          ? state.wishlist.filter(i => i._id !== action.item._id)
          : [...state.wishlist, action.item],
      }
    }

    default: return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, init)

  useEffect(() => { localStorage.setItem('luxe_cart', JSON.stringify(state.items))    }, [state.items])
  useEffect(() => { localStorage.setItem('luxe_wish', JSON.stringify(state.wishlist)) }, [state.wishlist])

  const addToCart = (item) => {
    dispatch({ type: 'ADD', item })
    toast.success('Added to cart!', { icon: '🛍️' })
  }

  const removeFromCart = (key) => {
    dispatch({ type: 'REMOVE', key })
  }

  const setQty = (key, qty) => dispatch({ type: 'QTY', key, qty })

  const clearCart = () => dispatch({ type: 'CLEAR' })

  const applyCoupon = (code, pct) => {
    dispatch({ type: 'COUPON', code, pct })
    toast.success(`Coupon applied! ${pct}% off`, { icon: '🎫' })
  }

  const removeCoupon = () => dispatch({ type: 'REMOVE_COUPON' })

  const toggleWish = (item) => {
    const inList = state.wishlist.find(i => i._id === item._id)
    dispatch({ type: 'TOGGLE_WISH', item })
    toast(inList ? 'Removed from wishlist' : 'Added to wishlist', { icon: inList ? '💔' : '❤️' })
  }

  const inWish = (id) => state.wishlist.some(i => i._id === id)

  // Derived totals
  const subtotal = state.items.reduce((s, i) => s + i.price * i.qty, 0)
  const discAmt  = Math.round(subtotal * state.discount / 100)
  const shipping = subtotal > 4999 ? 0 : 199
  const tax      = Math.round((subtotal - discAmt) * 0.05)
  const total    = subtotal - discAmt + shipping + tax
  const count    = state.items.reduce((s, i) => s + i.qty, 0)

  return (
    <CartContext.Provider value={{
      ...state, addToCart, removeFromCart, setQty, clearCart,
      applyCoupon, removeCoupon, toggleWish, inWish,
      subtotal, discAmt, shipping, tax, total, count,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
