export function normalizePaginated(payload) {
  // Handles: {data: [...], meta: {current_page, last_page}}
  //          {data: {data: [...], current_page, last_page}}   (Laravel ->paginate() raw)
  //          [...]                                            (plain array, no pagination)
  const body = payload?.data ?? payload ?? []

  if (Array.isArray(body)) {
    return { list: body, currentPage: 1, lastPage: 1 }
  }
  if (Array.isArray(body.data)) {
    return {
      list: body.data,
      currentPage: body.current_page ?? body.meta?.current_page ?? 1,
      lastPage: body.last_page ?? body.meta?.last_page ?? 1,
    }
  }
  if (payload?.meta) {
    return {
      list: body,
      currentPage: payload.meta.current_page ?? 1,
      lastPage: payload.meta.last_page ?? 1,
    }
  }
  return { list: Array.isArray(body) ? body : [], currentPage: 1, lastPage: 1 }
}
