/**
 * SANITIZED SHOWCASE EXAMPLE — Adapted from frontend/src/pages/customer/HomeMenu.jsx
 *
 * Demonstrates:
 * - Bilingual description fallback (Amharic / English)
 * - Image gallery resolution with safe local fallback
 * - Cart quick-add/decrement handling without triggering parent Link navigation
 */

import { Link } from 'react-router-dom';

export function itemDescription(item, lang) {
  if (!item) return '';
  if (lang === 'am' && item.descriptionAm) return item.descriptionAm;
  return item.description || '';
}

function resolveItemGallery(item) {
  if (!item) return ['/food/doro-wat.jpg'];
  const list = Array.isArray(item.images) && item.images.length > 0
    ? item.images.filter(Boolean)
    : item.image
      ? [item.image]
      : [];
  return list.length > 0 ? list : ['/food/doro-wat.jpg'];
}

export function DishCardExample({ item, lang, cartQty, addToCart, setQty, formatEtb }) {
  const description = itemDescription(item, lang);
  const [activeSrc] = resolveItemGallery(item);

  const handleAdd = (event) => {
    event.stopPropagation();
    event.preventDefault();
    if (!item.available) return;
    addToCart(item.id);
  };

  const handleDecrement = (event) => {
    event.stopPropagation();
    event.preventDefault();
    if (!item.available || cartQty <= 0) return;
    setQty(item.id, cartQty - 1);
  };

  return (
    <Link to={`/menu/${item.id}`} className="dish-card">
      <img src={activeSrc} alt={item.name} loading="lazy" />
      <div className="dish-body">
        <h3>{item.name}</h3>
        <p className={lang === 'am' && item.descriptionAm ? 'font-am' : ''}>{description}</p>
        <div className="dish-footer">
          <span>{formatEtb(item.price)}</span>
          <div className="qty-controls">
            {cartQty > 0 ? (
              <button type="button" onClick={handleDecrement} aria-label="Decrease quantity">
                -
              </button>
            ) : null}
            <span>{cartQty}</span>
            <button type="button" onClick={handleAdd} disabled={!item.available} aria-label="Add to cart">
              +
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
