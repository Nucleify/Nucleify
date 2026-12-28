export function parseApiError(response: Response, errorData: unknown): Error {
  const responseData =
    errorData && typeof errorData === 'object'
      ? (errorData as { error?: string; errors?: string })
      : null
  const message =
    responseData?.error ||
    responseData?.errors ||
    response.statusText ||
    `Request failed with status ${response.status}`

  const requestError = new Error(message)
  Object.assign(requestError, {
    response: { status: response.status, data: errorData },
    data: errorData,
  })
  return requestError
}
