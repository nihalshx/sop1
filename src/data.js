const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const c = (name, hex) => ({ name, hex });

export const products = [
  { id: 1, name: 'V-Neck Summer Dress', cat: 'Dresses', price: 29.99, was: 39.99, rating: 4.6, reviews: 128, art: ['dress', '#c4a8f5'], colors: [c('Lilac', '#b68be0'), c('Blush', '#f6b6c8'), c('Ivory', '#f4eee2')], desc: 'A breezy sleeveless midi with a deep V-neck and a softly gathered waist. Cut from lightweight cotton that moves with you.' },
  { id: 2, name: 'Off Shoulder Top', cat: 'Tops', price: 21.99, rating: 4.4, reviews: 96, art: ['top', '#ffd23f'], colors: [c('Sunshine', '#ffe04a'), c('White', '#ffffff'), c('Coral', '#ff7f6b')], desc: 'Tiered ruffles and a smocked bodice make this off-shoulder top an instant warm-weather favourite.' },
  { id: 3, name: 'Striped Casual Shirt', cat: 'Tops', price: 27.99, was: 39.99, rating: 4.7, reviews: 150, art: ['shirt', '#ff8a5c'], colors: [c('Sand Stripe', '#b9a48f'), c('Navy Stripe', '#34496b')], desc: 'A relaxed camp-collar shirt in a woven stripe. Wear it open over a tee or buttoned up on its own.' },
  { id: 4, name: 'Denim Jacket', cat: 'Outerwear', price: 49.99, rating: 4.5, reviews: 76, art: ['jacket', '#5b8ec9'], colors: [c('Indigo', '#2f5d94'), c('Light Wash', '#9dbfe3'), c('Black', '#22222a')], desc: 'The classic trucker jacket in sturdy mid-weight denim, with chest pockets and adjustable hem tabs.' },
  { id: 5, name: 'Floral Wrap Dress', cat: 'Dresses', price: 31.99, was: 39.99, rating: 4.5, reviews: 89, art: ['dress', '#ff9fb8'], colors: [c('Rose Floral', '#ee7f9d'), c('Sky Floral', '#8fc1ea')], desc: 'A true wrap dress with a tie waist and three-quarter sleeves, printed with a painterly rose floral.' },
  { id: 6, name: 'Linen Wide Pants', cat: 'Bottoms', price: 34.99, rating: 4.3, reviews: 64, art: ['pants', '#e3cfae'], isNew: true, colors: [c('Oat', '#cdc4b2'), c('White', '#ffffff'), c('Olive', '#7d8457')], desc: 'High-rise wide-leg trousers in a cool linen blend with pressed pleats and side tabs.' },
  { id: 7, name: 'Pleated Midi Skirt', cat: 'Bottoms', price: 25.99, was: 36.99, rating: 4.8, reviews: 112, art: ['skirt', '#8fd3c1'], isNew: true, colors: [c('Mint', '#7fdcae'), c('Lilac', '#b68be0'), c('Black', '#22222a')], desc: 'Knife pleats and an elastic waistband give this midi skirt easy movement from desk to dinner.' },
  { id: 8, name: 'Knit Cardigan', cat: 'Outerwear', price: 38.99, rating: 4.2, reviews: 58, art: ['jacket', '#f2c9a0'], isNew: true, colors: [c('Cream', '#f5efd6'), c('Blush', '#f6b6c8'), c('Grey', '#b8b8c0')], desc: 'A soft ribbed cardigan with pearl buttons, made to layer over dresses and tees alike.' },
  { id: 9, name: 'Ruffle Blouse', cat: 'Tops', price: 23.99, was: 29.99, rating: 4.4, reviews: 73, art: ['top', '#ff8fb1'], isNew: true, colors: [c('Pink', '#f277a8'), c('White', '#ffffff')], desc: 'Flutter sleeves and a cascading ruffle front in a light, slightly sheer weave.' },
  { id: 10, name: 'Satin Slip Dress', cat: 'Dresses', price: 44.99, rating: 4.9, reviews: 91, art: ['dress', '#7fc8a9'], isNew: true, colors: [c('Sage', '#8d9b85'), c('Champagne', '#e8d6b8'), c('Black', '#22222a')], desc: 'A bias-cut satin slip with adjustable straps that skims the body and catches the light.' },
].map((p) => ({ ...p, sizes: SIZES, key: `product-${String(p.id).padStart(2, '0')}` }));

export const categories = ['Dresses', 'Tops', 'Outerwear', 'Bottoms'];
export const getProduct = (id) => products.find((p) => p.id === Number(id));
export const discountOf = (p) => (p.was ? Math.round((1 - p.price / p.was) * 100) : 0);

export const OFFER_CODE = 'CHRONICS40';
export const OFFER_RATE = 0.4;
export const FREE_SHIPPING_OVER = 50;
export const SHIPPING_FEE = 5.99;
