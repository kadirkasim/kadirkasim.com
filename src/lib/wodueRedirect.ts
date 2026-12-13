/** These same-origin aliases are used by already shipped game clients. */
export function redirectToWoDue(
  request: Request,
  target: "/wodue" | "/wodue/privacy" | "/wodue/support",
) {
  return new Response(null, {
    status: 308,
    headers: { Location: target + new URL(request.url).search },
  });
}
