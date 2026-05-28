export async function onRequest(context) {
  const url = new URL(context.request.url)

  if (url.pathname.startsWith('/api/')) {
    const workerUrl = 'https://luxe-store-worker.arunselvan21226063.workers.dev/'

    const newUrl = workerUrl + url.pathname + url.search

    return fetch(newUrl, context.request)
  }

  return context.next()
}