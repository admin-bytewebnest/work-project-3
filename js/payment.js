;(() => {
  const list = document.querySelector(".form-product__list")
  const totalPrice = document.querySelector(".form-product__total-price")

  // Скрипт нужен только на странице оплаты
  if (!list || !totalPrice) return

  function getCart() {
    try {
      const cart = JSON.parse(localStorage.getItem("basket") || "[]")
      return Array.isArray(cart) ? cart : []
    } catch {
      return []
    }
  }

  function formatPrice(value) {
    return `${value.toLocaleString("uk-UA")} ₴`
  }

  // Создаём один item товара
  function createItem(product) {
    const item = document.createElement("div")
    item.className = "form-product__item"

    const image = document.createElement("img")
    image.className = "form-product__img"
    image.src = product.image
    image.alt = product.title

    const info = document.createElement("div")
    info.className = "form-product__info"

    const title = document.createElement("h3")
    title.className = "form-product__title"
    title.textContent = product.title

    const quantity = document.createElement("p")
    quantity.className = "form-product__quantity"
    quantity.textContent = `${product.quantity} × ${formatPrice(product.price)}`

    info.append(title, quantity)

    const price = document.createElement("p")
    price.className = "form-product__price"
    price.textContent = formatPrice(product.price * product.quantity)

    item.append(image, info, price)

    return item
  }

  const cart = getCart()

  list.replaceChildren()

  if (cart.length === 0) {
    const empty = document.createElement("p")
    empty.className = "form-product__empty"
    empty.textContent = "Your basket is empty."
    list.append(empty)
  } else {
    // Один товар в корзине → один item, пять → пять
    cart.forEach(product => list.append(createItem(product)))
  }

  const total = cart.reduce((sum, product) => {
    return sum + product.price * product.quantity
  }, 0)

  totalPrice.textContent = formatPrice(total)
})()