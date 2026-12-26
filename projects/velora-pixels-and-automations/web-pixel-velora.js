// Paste into Shopify Admin -> Settings -> Customer events -> Add custom pixel
const eventsToTrack = [
  'page_viewed',
  'collection_viewed',
  'product_viewed',
  'product_added_to_cart',
  'product_removed_from_cart',
  'search_submitted',
  'checkout_started',
  'checkout_completed',
];

for (const eventName of eventsToTrack) {
  analytics.subscribe(eventName, (event) => {
    console.log(`[VELORA Pixel] ${eventName}`, {
      id: event.id,
      timestamp: event.timestamp,
      data: event.data,
    });
  });
}
