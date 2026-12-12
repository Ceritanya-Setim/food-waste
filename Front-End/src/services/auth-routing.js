const CUSTOMER_DESTINATIONS = new Set([
  "/DashboardConsumer",
  "/ExploreConsumer",
  "/ImpactConsumer",
  "/CartConsumer",
  "/ProfileConsumer",
]);

export const getCustomerDestination = (from) => {
  const pathname = typeof from === "string" ? from : from?.pathname;
  if (!pathname || !CUSTOMER_DESTINATIONS.has(pathname)) {
    return { pathname: "/DashboardConsumer" };
  }

  return {
    pathname,
    search: typeof from === "object" ? from.search || "" : "",
  };
};
