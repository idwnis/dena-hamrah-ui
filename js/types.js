/**
 * Shared data shapes. This file has no code: it documents the data and can be
 * turned into `types.ts` as it is.
 *
 * @typedef {Object} Color
 * @property {string} name
 * @property {string} hex
 *
 * @typedef {Object} Variant   One thing a customer can put in the cart.
 * @property {string} id             "<product id>-<number>"
 * @property {number} colorIndex     index in `product.colors`
 * @property {number|null} storage   GB
 * @property {number|null} ram       GB
 * @property {number|null} price     toman; null = "ask for today's price"
 * @property {number|null} oldPrice  price before the discount
 *
 * @typedef {Object} Product
 * @property {string} id             used in the URL: #p-<id>
 * @property {number} shopId         id in the current shop; higher = newer
 * @property {string} category       "phone" or a key of `categories`
 * @property {string} brand          key of `brandNames`
 * @property {string} [subBrand]     e.g. "poco" under "xiaomi"
 * @property {string} name           full Persian name, shown on the product page
 * @property {string} shortName      shown on cards
 * @property {string} latinName
 * @property {string|null} warranty
 * @property {string|null} [network]    phones: "5G", "4G", "2G"
 * @property {string|null} [registry]   phones: registry status
 * @property {string|null} [region]     phones: market version
 * @property {string|null} [sim]
 * @property {string|null} [boxContents]
 * @property {boolean} [isFeaturePhone] a simple phone with keys
 * @property {number} [photoColorIndex] the colour shown in the photo
 * @property {Color[]} colors
 * @property {{label: string, value: string}[]} [specs]  other categories
 * @property {string} [description]                     other categories
 * @property {boolean} [hasPhoto]    other categories: img/p/<id>.webp exists
 * @property {boolean} [isSample]    sample price or sample product
 * @property {Variant[]} variants
 *
 * @typedef {Object} CartLine
 * @property {string} variantId
 * @property {number} quantity
 *
 * @typedef {Object} OrderLine
 * @property {string} variantId
 * @property {number} quantity
 * @property {number} unitPrice      price at the time of the order
 *
 * @typedef {Object} Order
 * @property {string} id             six digits, shown as DH-<id>
 * @property {"retail"|"wholesale"} type
 * @property {number} createdAt      timestamp in ms, like every other date here
 * @property {string} mobile         owner of the order
 * @property {string} recipient
 * @property {string} city
 * @property {string} address
 * @property {string} postalCode
 * @property {"courier"|"pickup"|"post"|"freight"} shipping
 * @property {string} shippingLabel
 * @property {number} shippingCost
 * @property {OrderLine[]} lines
 * @property {number} total
 * @property {"gateway"|"wallet"|"instalments"|"invoice"} paymentMethod
 * @property {number} walletAmount       part paid from the wallet
 * @property {number} instalmentMonths   0 when not paid by instalments
 * @property {0|1|2|3} step              position in `orderSteps`
 * @property {number[]} stepDates        when each step was reached
 * @property {number} [cancelledAt]
 * @property {{createdAt: number, reason: string}} [returnRequest]
 *
 * @typedef {Object} User
 * @property {string} name
 * @property {string} city
 * @property {string} otherCity      used when city is "سایر شهرها"
 * @property {string} address
 * @property {string} postalCode
 * @property {number} wallet
 * @property {{createdAt: number, amount: number, title: string}[]} transactions
 *
 * @typedef {Object} Payment         The payment that is open at the gateway.
 * @property {"order"|"topUp"} kind
 * @property {string} mobile
 * @property {Order} [order]         saved as an order only after the payment succeeds
 * @property {number[]} parts        amounts; more than one above the bank's limit
 * @property {number} paidParts
 * @property {boolean} [failed]
 *
 * @typedef {Object} Post            A review, question or alert.
 * @property {number} createdAt      also its id
 * @property {string} productId      product id, or a category key for alerts
 * @property {string|null} mobile
 * @property {string} [authorName]
 * @property {string} [text]
 * @property {number} [rating]       reviews: 1 to 5
 * @property {boolean} [isBuyer]     reviews: the author received this product
 *
 * @typedef {Object} Page            What every file in js/pages exports.
 * @property {(param?: string) => string} render     returns the page's HTML
 * @property {(param?: string) => (void|(() => void))} [mount]
 *           runs after render; may return a clean-up function (like useEffect)
 */
export {};
