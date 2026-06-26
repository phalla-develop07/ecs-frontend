export function formatPrice(value) {
  const n = Number(value ?? 0)
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

export function placeholderImage(seed = 'product') {
  // Soft generated placeholder so the catalog still looks complete
  // before real product photography is wired up.
  return `https://placehold.co/600x600/EDEBE2/15181A?font=montserrat&text=${encodeURIComponent(seed)}`
}

export function productImage(product) {
  return product?.image_url || product?.image || (product?.images && product.images[0]) || placeholderImage(product?.name?.slice(0, 2) || 'IMG')
}
