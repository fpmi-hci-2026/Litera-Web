import React, { useState } from 'react';
import { ApiHttpError, formatPriceBr, getEffectivePrice, literaApi } from '../api/literaApi';
import {
  Branch,
  CartResponse,
  DeliveryType,
  Order,
  PaymentMethod,
  UserProfile,
} from '../types/litera';
import { BookCoverCard, CartPromoBanner } from './BookArtwork';

interface CartViewProps {
  cart: CartResponse;
  branches: Branch[];
  user: UserProfile;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onOrderCreated: (order: Order) => void;
  onGoToCatalog: () => void;
}

const COURIER_FEE = 5.0;

export const CartView: React.FC<CartViewProps> = ({
  cart,
  branches,
  user,
  onUpdateQuantity,
  onRemoveItem,
  onOrderCreated,
  onGoToCatalog,
}) => {
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('PICKUP_BRANCH');
  const [branchId, setBranchId] = useState<string>(branches[0]?.id || '');
  const [address, setAddress] = useState('г. Минск, пр-т Независимости, 4, кв. 12');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CARD_ONLINE');
  const [contactName, setContactName] = useState(user.full_name || '');
  const [contactPhone, setContactPhone] = useState(user.phone || '');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const deliveryCost = deliveryType === 'COURIER' && cart.items.length > 0 ? COURIER_FEE : 0;
  const finalTotal = Number((cart.total_price + deliveryCost).toFixed(2));

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.items.length === 0) return;

    const trimmedName = contactName.trim();
    const trimmedPhone = contactPhone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setErrorMsg('Укажите имя получателя (не менее 2 символов).');
      return;
    }
    if (!trimmedPhone || phoneDigits.length < 9 || !/^[+\d][\d\s()-]+$/.test(trimmedPhone)) {
      setErrorMsg('Укажите корректный номер телефона (например, +375449876543).');
      return;
    }
    if (deliveryType === 'COURIER' && !address.trim()) {
      setErrorMsg('Укажите адрес доставки для курьера.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const order = await literaApi.createOrder(
        {
          delivery_type: deliveryType,
          branch_id: deliveryType === 'PICKUP_BRANCH' ? branchId || branches[0]?.id : null,
          delivery_address: deliveryType === 'COURIER' ? address.trim() : null,
          payment_method: paymentMethod,
          contact_name: trimmedName,
          contact_phone: trimmedPhone,
          items: cart.items.map((item) => ({
            book_id: item.book.id,
            quantity: item.quantity,
          })),
        },
        cart.items,
      );
      setConfirmedOrder(order);
      onOrderCreated(order);
    } catch (err) {
      if (err instanceof ApiHttpError) {
        setErrorMsg(err.detail);
      } else {
        setErrorMsg('Не удалось оформить заказ. Попробуйте позже.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="cart-layout">
      <CartPromoBanner />

      <div className="cart-main">
        <h1 className="cart-heading">Ваша корзина</h1>

        {confirmedOrder ? (
          <div className="order-confirmation-card" data-testid="order-confirmation">
            <div className="order-check-badge">✓</div>
            <h2>Заказ успешно оформлен!</h2>
            <p className="order-number-line">
              Номер заказа: <strong>#{confirmedOrder.order_number}</strong>
            </p>
            <p className="order-meta-line">
              Способ получения:{' '}
              {confirmedOrder.delivery_type === 'COURIER'
                ? `Курьерская доставка (${confirmedOrder.delivery_address})`
                : 'Самовывоз из филиала'}
            </p>
            <p className="order-meta-line">
              Итого к оплате: <strong>{formatPriceBr(confirmedOrder.total_price)}</strong>
            </p>
            <button
              type="button"
              className="gold-filled-btn"
              onClick={() => {
                setConfirmedOrder(null);
                onGoToCatalog();
              }}
            >
              Вернуться в каталог
            </button>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="cart-empty-state">
            <p>Ваша корзина пока пуста.</p>
            <button type="button" className="gold-filled-btn" onClick={onGoToCatalog}>
              Перейти в каталог
            </button>
          </div>
        ) : (
          <div className="cart-content-wrap">
            <div className="cart-items-list">
              {cart.items.map((item) => {
                const unitPrice = getEffectivePrice(item.book);
                return (
                  <article key={item.id} className="cart-item-card">
                    <div className="cart-item-cover">
                      <BookCoverCard book={item.book} size="sm" />
                    </div>
                    <div className="cart-item-info">
                      <h2 className="cart-item-title">{item.book.title}</h2>
                      <p className="cart-item-author">{item.book.author}</p>
                      <p className="cart-item-unit-price">{formatPriceBr(unitPrice)}</p>

                      <div className="cart-qty-row">
                        <span className="cart-qty-label">Количество</span>
                        <div className="qty-stepper">
                          <button
                            type="button"
                            aria-label={`Уменьшить количество ${item.book.title}`}
                            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            −
                          </button>
                          <span data-testid={`qty-${item.book.id}`}>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Увеличить количество ${item.book.title}`}
                            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="remove-item-btn"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Удалить ${item.book.title} из корзины`}
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <form className="checkout-box" onSubmit={handleCheckout} noValidate>
              <div className="delivery-toggle-group" role="radiogroup" aria-label="Способ доставки">
                <label
                  className={`delivery-option${deliveryType === 'PICKUP_BRANCH' ? ' delivery-option-active' : ''}`}
                >
                  <input
                    type="radio"
                    name="deliveryType"
                    checked={deliveryType === 'PICKUP_BRANCH'}
                    onChange={() => setDeliveryType('PICKUP_BRANCH')}
                  />
                  <span>Самовывоз из филиала (Бесплатно)</span>
                </label>

                <label
                  className={`delivery-option${deliveryType === 'COURIER' ? ' delivery-option-active' : ''}`}
                >
                  <input
                    type="radio"
                    name="deliveryType"
                    checked={deliveryType === 'COURIER'}
                    onChange={() => setDeliveryType('COURIER')}
                  />
                  <span>Курьерская доставка (+5,00 Br)</span>
                </label>
              </div>

              {deliveryType === 'PICKUP_BRANCH' ? (
                <label className="checkout-field">
                  <span>Выберите филиал самовывоза</span>
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} — {b.address} ({b.work_hours})
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="checkout-field">
                  <span>Адрес доставки</span>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="г. Минск, ул. ..."
                    required
                  />
                </label>
              )}

              <div className="checkout-two-cols">
                <label className="checkout-field">
                  <span>Имя получателя</span>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                  />
                </label>
                <label className="checkout-field">
                  <span>Телефон</span>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    required
                  />
                </label>
              </div>

              <label className="checkout-field">
                <span>Способ оплаты</span>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                >
                  <option value="CARD_ONLINE">Картой онлайн (Mastercard / Visa)</option>
                  <option value="SBP">Оплата по QR / ЕРИП</option>
                  <option value="CASH_ON_DELIVERY">Наличными при получении</option>
                </select>
              </label>

              {errorMsg && (
                <p className="checkout-error" role="alert" data-testid="checkout-error">
                  {errorMsg}
                </p>
              )}

              <div className="cart-total-row" data-testid="cart-total">
                Итого: {formatPriceBr(finalTotal)}
              </div>

              <button
                type="submit"
                className="checkout-submit-btn"
                disabled={submitting}
              >
                {submitting ? 'Оформление...' : 'Оформить заказ'}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};
